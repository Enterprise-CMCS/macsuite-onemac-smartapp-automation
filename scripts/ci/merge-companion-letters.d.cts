export type CompanionLetterFile = {
    version: 1;
    environment: string;
    records: { spaId: string; letterName: string; recordId: string; createdByRole: string; createdAt: string }[];
};

export function mergeCompanionLetters(upstream: CompanionLetterFile, ours: CompanionLetterFile): CompanionLetterFile;
