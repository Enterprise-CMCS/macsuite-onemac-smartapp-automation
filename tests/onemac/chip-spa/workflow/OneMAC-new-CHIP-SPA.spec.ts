import { expect } from '@playwright/test';
import path from 'node:path';
import { pickDate } from '../../../../support/data/future-date';
import { addBusinessDays } from '../../../../support/data/business-days';
import { test } from '../../../../support/fixtures/onemac.fixture';
import { chooseSpaId, spaOptionsFromEnv } from '../../../../support/data/spa';
import { createSpaRecordStore } from '../../../../support/data/spa-store';
import { appUrls } from '../../../../support/config/urls';
import { onemacDisplayDate, toSmartDate } from '../../../../support/data/onemac-dates';
import { findPackageOnDashboard } from '../../../../support/ui/onemac/dashboard';

const uploadFile = (name: string) => path.resolve(__dirname, '../../../../support/documents/upload', name);
const additionalInformationText = 'this is a test';
// The CHIP form's required attachments. Other attachment types on the form are optional and skipped.
const onemacAttachments = [
    { testId: 'currentStatePlan', documentType: 'Current State Plan', fileName: 'SPA pages.png' },
    { testId: 'amendedLanguage', documentType: 'Amended State Plan Language', fileName: 'Existing State Plan Pages.png' },
    { testId: 'coverLetter', documentType: 'Cover Letter', fileName: 'Cover Letter.png' },
] as const;

// Run with SPA_TYPE=chip so the next ID is reserved and stored under the CHIP type in the shared state-year store.
test('OneMAC creates a new CHIP SPA', async ({ page }, testInfo) => {
    const testStartedAt = new Date();
    const spaOptions = spaOptionsFromEnv();
    const records = createSpaRecordStore(appUrls.onemac, spaOptions);
    await page.getByRole('link', { name: 'New Submission' }).click();
    await page.getByRole('link', { name: 'State Plan Amendment (SPA)' }).click();
    await page.getByRole('link', { name: 'CHIP SPA' }).click();
    await page.getByRole('link', { name: 'All Other CHIP SPA' }).click();
    await expect(page.getByRole('heading', { name: 'CHIP SPA Details', exact: true })).toBeVisible();
    const spaId = await chooseSpaId(page, spaOptions, records.reserve);
    console.log(`Using CHIP SPA ID: ${spaId}`);
    await page.getByTestId('proposedEffectiveDate-datepicker').click();
    // A past effective date, 9–15 business days back, so the clock has real elapsed time to check.
    const backdateBusinessDays = 9 + Math.floor(Math.random() * 7);
    await pickDate(page, addBusinessDays(new Date(), -backdateBusinessDays));

    for (const { testId, fileName } of onemacAttachments) {
        await page.getByTestId(`${testId}-upload`).setInputFiles(uploadFile(fileName));
        // The file name shows only after its upload finishes. Large files can take minutes, so allow time per file.
        await expect(page.getByText(fileName, { exact: true })).toBeVisible({ timeout: 180_000 });
        await expect(page.getByTestId('three-dots-loading')).toHaveCount(0, { timeout: 180_000 });
    }
    await page.getByRole('textbox', { name: 'Add anything else you would' }).click();
    await page.getByRole('textbox', { name: 'Add anything else you would' }).fill(additionalInformationText);
    await expect(page.getByTestId('submit-action-form')).toBeEnabled({ timeout: 60_000 });
    await page.getByTestId('submit-action-form').click();
    await expect(page.getByTestId('banner-header')).toBeVisible();
    await expect(page.getByText('Package submitted')).toBeVisible();
    await records.markSubmitted(spaId);

    // Each attempt searches again from Home, so a broken route does not leave the retry clicking a missing link.
    await expect(async () => {
        const spaLink = await findPackageOnDashboard(page, spaId);
        await spaLink.click();
        await expect(page).toHaveURL(new RegExp(`/details/[^/]+/${spaId}$`), { timeout: 10_000 });
        await expect(page.getByText(/Sorry, we couldn.t find that page/)).toHaveCount(0);
    }).toPass({ timeout: 240_000, intervals: [5_000] });

    const packageDetails = page.locator('#package_details');
    const detailValue = (label: string) => packageDetails
        .locator('dl', { has: page.getByText(label, { exact: true }) })
        .locator('dd');
    await expect(detailValue('Submission ID')).toHaveText(spaId);
    await expect(page.locator('dt', { hasText: /^Submitted$/ })).toBeVisible();
    const initialSubmissionDateValue = detailValue('Initial Submission Date');
    await expect(initialSubmissionDateValue).toContainText(onemacDisplayDate(testStartedAt));
    const initialSubmissionDate = toSmartDate(await initialSubmissionDateValue.innerText());
    const stateValue = detailValue('State');
    await expect(stateValue).not.toBeEmpty();
    const state = (await stateValue.innerText()).trim();

    const proposedEffectiveDateValue = detailValue('Proposed Effective Date');
    await expect(proposedEffectiveDateValue).toHaveText(/^[A-Z][a-z]+ \d{1,2}, \d{4}$/);
    const proposedEffectiveDate = (await proposedEffectiveDateValue.innerText()).trim();

    const packageActivity = page.locator('#package_activity');
    const attachmentRows = packageActivity.getByRole('table').locator('tbody tr');
    await expect(attachmentRows).toHaveCount(onemacAttachments.length);
    await expect(page.getByTestId('three-dots-loading')).toHaveCount(0, { timeout: 60_000 });
    await testInfo.attach(`onemac-details-${spaId}-Submitted`, {
        body: await page.screenshot({ fullPage: true }),
        contentType: 'image/png',
    });
    for (const { documentType, fileName } of onemacAttachments) {
        const row = attachmentRows.filter({ has: page.getByRole('cell', { name: documentType, exact: true }) });
        await expect(row).toHaveCount(1);
        await expect(row.getByRole('button', { name: fileName, exact: true })).toBeVisible();
    }

    const additionalInformation = packageActivity
        .getByRole('heading', { name: 'Additional Information', exact: true })
        .first()
        .locator('xpath=following-sibling::p');
    await expect(additionalInformation).toHaveText(additionalInformationText);

    await records.saveDetails(spaId, {
        state, initialSubmissionDate, proposedEffectiveDate, additionalInformation: additionalInformationText,
    });
    console.log(`Saved CHIP SPA ${spaId} details for SMART: ${state}, submitted ${initialSubmissionDate}, proposed effective ${proposedEffectiveDate}`);
    console.log(`Confirmed CHIP SPA ${spaId}; record saved in ${records.file}`);
});
