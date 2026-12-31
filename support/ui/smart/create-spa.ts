import { expect, Page } from '@playwright/test';

// SMART's State picklist shows full names, while the store and SPA IDs use two-letter codes.
const smartStateNames: Record<string, string> = {
    AL: 'Alabama', CA: 'California', CO: 'Colorado', GA: 'Georgia', GU: 'Guam',
    MD: 'Maryland', OH: 'Ohio', PR: 'Puerto Rico', SC: 'South Carolina', VA: 'Virginia',
};

export function smartStateName(code: string): string {
    const name = smartStateNames[code.trim().toUpperCase()];
    if (!name) {
        throw new Error(`No SMART State name for ${code}. Add it to smartStateNames.`);
    }
    return name;
}

// Creates a CHIP SPA from the SMART Records list. The ID comes from the caller (the store reserves it), and the record opens after Save.
export async function createChipSpaInSmart(page: Page, input: { spaId: string; state: string; initialSubmissionDate: string }): Promise<void> {
    await page.getByRole('button', { name: 'New', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByText('CHIP SPA', { exact: true }).click();
    await dialog.getByRole('button', { name: 'Next', exact: true }).click();
    await page.locator('input[name="Name"]').fill(input.spaId);
    await page.getByRole('combobox', { name: 'State' }).click();
    await page.getByRole('option', { name: smartStateName(input.state), exact: true }).click();
    // SMART requires a CHIP SPA Type to save. This matches the type OneMAC uses when it creates a CHIP SPA.
    await page.getByRole('combobox', { name: 'CHIP SPA Type', exact: true }).click();
    await page.getByRole('option', { name: 'All Other CHIP SPAs', exact: true }).click();
    await page.locator('input[name="SMART_CMCS_Initial_Submission_Date__c"]').fill(input.initialSubmissionDate);

    await page.getByRole('button', { name: 'Save', exact: true }).click();
    // The record page shows its Details tab once it opens after Save.
    await expect(page.getByRole('tab', { name: 'Details', exact: true })).toBeVisible();
}
