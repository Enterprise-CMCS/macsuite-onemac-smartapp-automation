import type { Locator, Page } from '@playwright/test';
import { knownValidSmartErrors } from '../../data/smart-known-errors';

export type SmartErrorToast = {
    text: string;
    errorIds: string[];
    knownValid: boolean;
};

export function smartErrorDialog(page: Page): Locator {
    return page.getByRole('dialog').filter({ hasText: 'We hit a snag.' });
}

// Reads the error dialog if SMART shows one. Messages not on the known-valid list are treated as suspected SMART bugs.
export async function readSmartErrorToast(page: Page): Promise<SmartErrorToast | undefined> {
    const dialog = smartErrorDialog(page);
    if (!(await dialog.isVisible())) return undefined;
    const text = (await dialog.innerText()).replace(/\s+/g, ' ').trim();
    return {
        text,
        errorIds: [...text.matchAll(/Error ID:\s*([\d.-]+)/g)].map((match) => match[1]),
        knownValid: knownValidSmartErrors.some((phrase) => text.includes(phrase)),
    };
}

export function formatSmartErrorToast(toast: SmartErrorToast): string {
    const label = toast.knownValid ? 'SMART validation error' : 'Unclassified SMART error (possible SMART bug)';
    const ids = toast.errorIds.length ? ` Error IDs: ${toast.errorIds.join(', ')}.` : '';
    return `${label}: ${toast.text}.${ids}`;
}
