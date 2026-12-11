import { randomUUID } from 'node:crypto';
import { mkdir, open, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { defaultRecordsDirectory, environmentFolder } from './spa-store';

// Roles that can create a companion letter in SMART.
export type CompanionLetterCreator = 'group_director' | 'division_director' | 'super_user';

// One saved companion letter per SPA. The CPOC reads it back to find the letter under Oversight and Monitoring.
export type CompanionLetterRecord = {
    spaId: string;
    letterName: string;
    recordId: string;
    createdByRole: CompanionLetterCreator;
    createdAt: string;
};

type CompanionLetterData = {
    version: 1;
    environment: string;
    records: CompanionLetterRecord[];
};

export function createCompanionLetterStore(environmentUrl: string, directory = defaultRecordsDirectory) {
    const environment = new URL(environmentUrl).origin;
    const folder = path.join(environmentFolder(directory, environmentUrl), 'companion-letters');

    // Letters are grouped by state and year, the same as SPA records: CA-26-0086-QA14 is saved in companion-letters/CA-26.json.
    function fileFor(spaId: string) {
        const [state, year] = spaId.split('-');
        return path.join(folder, `${state}-${year}.json`);
    }

    async function read(file: string): Promise<CompanionLetterData> {
        let text: string;
        try {
            text = await readFile(file, 'utf8');
        } catch (error) {
            if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
            return { version: 1, environment, records: [] };
        }
        const stored = JSON.parse(text) as CompanionLetterData;
        const invalidRecord = (record: CompanionLetterRecord) => !record?.spaId || !record.letterName || !record.recordId
            || !record.createdByRole || !Number.isFinite(Date.parse(record.createdAt));
        if (stored.version !== 1 || stored.environment !== environment || !Array.isArray(stored.records)
            || stored.records.some(invalidRecord)) {
            throw new Error(`Invalid companion letter store: ${file}. Refusing to reset it.`);
        }
        return stored;
    }

    async function update<Result>(file: string, change: (data: CompanionLetterData) => Result): Promise<Result> {
        const lockFile = `${file}.lock`;
        await mkdir(folder, { recursive: true, mode: 0o700 });
        let lock;
        try {
            lock = await open(lockFile, 'wx', 0o600);
        } catch (error) {
            if ((error as NodeJS.ErrnoException).code === 'EEXIST') {
                throw new Error(`Companion letter store is locked: ${lockFile}. Verify no run is active before removing a stale lock.`);
            }
            throw error;
        }
        const temporary = `${file}.${randomUUID()}.tmp`;
        try {
            const data = await read(file);
            const result = change(data);
            await writeFile(temporary, `${JSON.stringify(data, null, 2)}\n`, { flag: 'wx', mode: 0o600 });
            await rename(temporary, file);
            return result;
        } finally {
            await rm(temporary, { force: true });
            await lock.close();
            await rm(lockFile, { force: true });
        }
    }

    async function readAllRecords(): Promise<CompanionLetterRecord[]> {
        const names = await readdir(folder).catch((error) => {
            if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
            throw error;
        });
        return (await Promise.all(names.filter((name) => name.endsWith('.json'))
            .map((name) => read(path.join(folder, name))))).flatMap((data) => data.records);
    }

    return {
        folder,
        // Saving the same letter again is a no-op. A different letter for the same SPA is refused.
        // Each save is timestamped after the newest saved letter, so latest() stays correct when saves land in the same millisecond.
        record: async (letter: Omit<CompanionLetterRecord, 'createdAt'>) => {
            const newestSavedAt = Math.max(0, ...(await readAllRecords()).map((record) => Date.parse(record.createdAt)));
            return update(fileFor(letter.spaId), (data) => {
                const existing = data.records.find((candidate) => candidate.spaId === letter.spaId);
                if (existing) {
                    if (existing.recordId === letter.recordId) return existing;
                    throw new Error(`${letter.spaId} already has companion letter ${existing.letterName} (${existing.recordId}).`);
                }
                const saved: CompanionLetterRecord = { ...letter, createdAt: new Date(Math.max(Date.now(), newestSavedAt + 1)).toISOString() };
                data.records.push(saved);
                return saved;
            });
        },
        find: async (spaId: string): Promise<CompanionLetterRecord | undefined> => {
            const data = await read(fileFor(spaId));
            return data.records.find((candidate) => candidate.spaId === spaId);
        },
        // The most recently saved letter across all states, whichever SPA status the Group or Division Director step left it in.
        latest: async (): Promise<CompanionLetterRecord | undefined> => {
            const records = await readAllRecords();
            return records.reduce<CompanionLetterRecord | undefined>((newest, candidate) =>
                !newest || Date.parse(candidate.createdAt) > Date.parse(newest.createdAt) ? candidate : newest, undefined);
        },
    };
}
