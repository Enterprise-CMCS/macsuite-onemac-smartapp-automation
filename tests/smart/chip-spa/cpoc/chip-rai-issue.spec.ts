import { expect } from '@playwright/test';
import { test } from '../../../../support/fixtures/smart.fixture';
import { appUrls } from '../../../../support/config/urls';
import { spaOptionsFromEnv } from '../../../../support/data/spa';
import { createSpaRecordStore, currentSpaStore } from '../../../../support/data/spa-store';

// CPOC issues the next numbered RAI on a CHIP SPA at Pending. The number comes from the store, so the runner calls this
// file once for RAI-1 and again after the OneMAC response for RAI-2. CHIP_SPA_ID targets a specific record.
const cpocName = 'IntakeCPOCAUTO SMART';
const raiQuestionPool = [
    'What is the projected annual enrollment impact of this SPA?',
    'What data sources support the fiscal projections in this SPA?',
    'How will the state monitor outcomes for the proposed changes?',
    'Are there any changes to eligibility criteria that need clarification?',
    'What is the timeline for implementation and reporting?',
    'How does the proposed benefit design align with CHIP coverage requirements?',
    'What cost-sharing changes are proposed, and how were they estimated?',
    'Describe the outreach and enrollment strategy for the proposed changes.',
    'How will the state verify continued eligibility under the proposed policy?',
    'What stakeholder input informed the proposed changes?',
    'How will managed care plans be affected by the proposed changes?',
    'What assumptions underlie the proposed budget neutrality estimate?',
];
// Picks 5 different questions at random so each RAI on the same SPA reads differently.
const raiQuestions = [...raiQuestionPool].sort(() => Math.random() - 0.5).slice(0, 5);
const raiIssuedDate = new Date().toLocaleDateString('en-US');

let targetSpaId: string;
let raiNumber: number;
test.beforeAll(async () => {
    const options = spaOptionsFromEnv();
    targetSpaId = process.env.CHIP_SPA_ID?.trim() || (await (await currentSpaStore(appUrls.onemac, options)).latestPendingWorkflow())[0].spaId;
    raiNumber = ((await createSpaRecordStore(appUrls.onemac, options).find(targetSpaId)).rais?.length ?? 0) + 1;
});
test.use({ spaId: async ({ }, use) => use(targetSpaId) });
test.use({ smartRole: 'INTAKE_CPOC' });

test('CPOC issues the next RAI for a CHIP Pending SPA, and the SPA moves to Pending RAI', async ({ navigation, page, recordSearch, spaRecord, spaStore }) => {
    await navigation.openSmartHome();
    await recordSearch.openSpa(targetSpaId);
    await test.step('Set CPOC to Recommending RAI, RAI Needed Yes, the RAI questions, and RAI Questions Completed Yes, then save once', async () => {
        await spaRecord.review.recommendRai(cpocName, targetSpaId, raiQuestions);
    });
    await test.step('Verify CPOC is in Recommending RAI in the 90-Day Clock Review grid', async () => {
        await spaRecord.review.expectReviewTeamProgress(cpocName, 'Recommending RAI', 'first');
    });
    await test.step('Prepare RAI Questions from the Review tab', async () => {
        await spaRecord.review.prepareRaiQuestions();
    });
    let raiDates: { issuedDate: string; expiresDate: string; sfId: string } | undefined;
    await test.step(`Set RAI-${raiNumber} Issued Date on its RAI record and return to the SPA`, async () => {
        raiDates = await spaRecord.review.setRaiIssuedDate(raiIssuedDate, targetSpaId, raiNumber);
    });
    await test.step('Verify SPA status is Pending RAI', async () => {
        await expect(page.getByRole('listbox', { name: '90-Day Clock', exact: true }).getByRole('option', { name: 'Pending RAI', exact: true })).toHaveAttribute('aria-selected', 'true');
    });
    await test.step(`Record RAI-${raiNumber} in the store`, async () => {
        if (!raiDates) throw new Error('RAI dates were not read from SMART');
        await spaStore.markPendingRai(targetSpaId, raiDates, { number: raiNumber, raiId: `${targetSpaId}-RAI-${raiNumber}`, sfId: raiDates.sfId });
    });
});
