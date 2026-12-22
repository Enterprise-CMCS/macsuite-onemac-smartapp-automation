import { expect, Page } from '@playwright/test';
import path from 'node:path';
import { OneMacPackageDetails } from './package-details';

// Files required by the CHIP formal RAI response form. Names match files in support/documents/upload.
export const chipRaiResponseFiles = {
    revisedStatePlanLanguage: 'TEST-RAI-response-letter.docx',
    officialRaiResponse: 'RAI response.png',
} as const;

// The CHIP form renders one file input per attachment type, in this order (confirmed on the live form).
const attachmentInputIndex = {
    revisedStatePlanLanguage: 0,
    officialRaiResponse: 1,
} as const;

export class OneMacRespondToChipRai {
    constructor(private readonly page: Page) { }

    // Opens the CHIP package details page, clicks "Respond to Formal RAI", uploads the required attachments,
    // and submits after the confirmation dialog. This is a live submission. Callers must have the user's explicit authorization.
    async submit(spaId: string, uploadDir: string, additionalInformation: string): Promise<void> {
        await new OneMacPackageDetails(this.page).open(spaId, 'CHIP SPA');
        await this.page.getByRole('link', { name: 'Respond to Formal RAI', exact: true }).click();
        await this.page.waitForURL(/\/actions\/respond-to-rai\//);

        const fileInputs = this.page.locator('input[type="file"]');
        for (const [key, fileName] of Object.entries(chipRaiResponseFiles)) {
            const filePath = path.join(uploadDir, fileName);
            await fileInputs.nth(attachmentInputIndex[key as keyof typeof attachmentInputIndex]).setInputFiles(filePath);
            await expect(this.page.getByText(fileName)).toBeVisible();
        }

        await this.page.getByRole('textbox', { name: 'Add anything else you would like to share with CMS.' }).fill(additionalInformation);

        await this.page.getByRole('button', { name: 'Submit', exact: true }).click();
        await expect(this.page.getByText('Do you want to submit your official formal RAI response?')).toBeVisible();
        await this.page.getByRole('button', { name: 'Yes, Submit', exact: true }).click();
        await expect(this.page.getByText('RAI response submitted', { exact: true })).toBeVisible({ timeout: 60_000 });
        await expect(this.page.getByText(`The RAI response for ${spaId} has been submitted.`)).toBeVisible();
    }
}
