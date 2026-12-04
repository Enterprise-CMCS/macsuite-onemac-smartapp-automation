import { errors, expect, Page, Response } from '@playwright/test';
import { ciStates, localStates } from '../config/states';
import type { SpaType } from './spa-store';

export const spaStates = [...new Set([...localStates, ...ciStates, 'FL'])] as const;
const validationTries = 3;
const validationPageLoads = 2;
export const duplicateSpaMessage = 'According to our records, this SPA ID already exists. Please check the SPA ID and try entering it again.';

export type SpaOptions = {
    state: string;
    spaType?: SpaType;
    year: string;
    startSequence: number;
    maxAttempts: number;
    validationTimeout: number;
};

export function formatSpaId(state: string, year: string, sequence: number, suffix?: string): string {
    const normalizedState = state.trim().toUpperCase();
    if (!spaStates.some((allowed) => allowed === normalizedState)) {
        throw new Error(`SPA_STATE must be one of: ${spaStates.join(', ')}`);
    }
    if (!/^\d{2}$/.test(year)) {
        throw new Error('SPA year must contain exactly two digits.');
    }
    if (!Number.isInteger(sequence) || sequence < 1 || sequence > 9999) {
        throw new Error('SPA sequence must be an integer between 1 and 9999.');
    }
    if (suffix !== undefined && !/^QA(0[1-9]|[1-9]\d)$/.test(suffix)) {
        throw new Error('SPA suffix must be QA01 through QA99.');
    }
    return `${normalizedState}-${year}-${String(sequence).padStart(4, '0')}${suffix ? `-${suffix}` : ''}`;
}

// A Split SPA appends one character to the parent ID. Only the split flow accepts this; standard SPA IDs keep formatSpaId's rules.
export const splitIdentifierPattern = /^[A-Z]$/;

export function formatSplitSpaId(parentSpaId: string, identifier: string): string {
    if (!/^[A-Z]{2}-\d{2}-\d{4}(?:-QA\d{2})?$/.test(parentSpaId)) {
        throw new Error(`Cannot split ${parentSpaId}: the parent must be a standard SPA ID.`);
    }
    if (!splitIdentifierPattern.test(identifier)) {
        throw new Error('Split identifier must be one character, A through Z.');
    }
    return `${parentSpaId}-${identifier}`;
}

// GitHub Actions sets CI=true. Each environment may only use its own states so local and CI stores never share SPA IDs.
export function assertSpaStateAllowed(state: string): void {
    const onCi = process.env.CI === 'true';
    const allowed: readonly string[] = onCi ? ciStates : localStates;
    if (!allowed.includes(state.trim().toUpperCase())) {
        throw new Error(`SPA_STATE ${state} is not allowed ${onCi ? 'on CI' : 'locally'}. Use one of: ${allowed.join(', ')}.`);
    }
}

// No default state: a missing SPA_STATE fails before any browser step.
export function spaOptionsFromEnv(): SpaOptions {
    if (!process.env.SPA_STATE?.trim()) {
        throw new Error(`Set SPA_STATE to the state for this run (one of: ${spaStates.join(', ')}), e.g. SPA_STATE=CA.`);
    }
    // GitHub Actions sets CI=true. Each environment may only use its own states so local and CI stores never share SPA IDs.
    assertSpaStateAllowed(process.env.SPA_STATE);
    const spaType = process.env.SPA_TYPE?.trim() || 'med';
    if (spaType !== 'med' && spaType !== 'chip') {
        throw new Error(`SPA_TYPE must be med or chip, not ${spaType}.`);
    }
    const options = {
        state: process.env.SPA_STATE,
        spaType: spaType as SpaType,
        year: String(new Date().getFullYear()).slice(-2),
        startSequence: Number(process.env.SPA_START_SEQUENCE ?? '1'),
        maxAttempts: Number(process.env.SPA_MAX_ATTEMPTS ?? '25'),
        validationTimeout: 30_000,
    };
    formatSpaId(options.state, options.year, options.startSequence);
    if (!Number.isInteger(options.maxAttempts) || options.maxAttempts < 1 || options.maxAttempts > 100) {
        throw new Error('SPA_MAX_ATTEMPTS must be an integer between 1 and 100.');
    }
    return options;
}

export async function chooseSpaId(page: Page, options: SpaOptions, reserve?: () => Promise<string>): Promise<string> {
    if (!Number.isInteger(options.maxAttempts) || options.maxAttempts < 1 || options.maxAttempts > 100) {
        throw new Error('SPA_MAX_ATTEMPTS must be an integer between 1 and 100.');
    }
    const input = page.getByRole('textbox', { name: 'SPA ID *', exact: true });
    const duplicate = page.getByText(duplicateSpaMessage, { exact: true });
    let lastCandidate = '';

    for (let attempt = 0; attempt < options.maxAttempts; attempt++) {
        const spaId = reserve
            ? await reserve()
            : formatSpaId(options.state, options.year, options.startSequence + attempt);
        lastCandidate = spaId;
        // The validation service can be slow. If no answer arrives, clear and retype the ID so the page asks again.
        const validationAnswer = (candidate: Response) => {
            const request = candidate.request();
            if (request.method() !== 'POST' || !new URL(candidate.url()).pathname.endsWith('/itemExists')) {
                return false;
            }
            try {
                return request.postDataJSON()?.id === spaId;
            } catch {
                return false;
            }
        };
        let response: Response | undefined;
        // A backend error can reach the browser as a CORS block with no answer. Reloading the form clears that state; the reserved ID stays the same.
        for (let pageLoad = 0; pageLoad < validationPageLoads && !response; pageLoad++) {
            if (pageLoad > 0) await page.reload();
            for (let tryNumber = 0; tryNumber < validationTries && !response; tryNumber++) {
                if (tryNumber > 0) await input.fill('');
                try {
                    [response] = await Promise.all([
                        page.waitForResponse(validationAnswer, { timeout: options.validationTimeout }),
                        input.fill(spaId),
                    ]);
                } catch (error) {
                    if (!(error instanceof errors.TimeoutError)) throw error;
                }
            }
        }
        if (!response) {
            throw new Error(`SPA ID validation for ${spaId} did not answer after ${validationPageLoads} page loads of ${validationTries} tries each (${options.validationTimeout} ms per try).`);
        }

        if (!response.ok()) {
            throw new Error(`SPA ID validation failed for ${spaId}: HTTP ${response.status()}`);
        }
        const result = await response.json();
        if (typeof result?.exists !== 'boolean') {
            throw new Error(`SPA ID validation returned an unexpected response for ${spaId}.`);
        }
        // The server's answer is authoritative. The duplicate message may not render, so do not wait for it.
        if (result.exists) continue;

        await expect(duplicate).toBeHidden({ timeout: options.validationTimeout });
        await expect(input).not.toHaveAttribute('aria-invalid', 'true', { timeout: options.validationTimeout });
        return spaId;
    }
    throw new Error(`No available SPA ID found after ${options.maxAttempts} candidates; last candidate: ${lastCandidate}`);
}