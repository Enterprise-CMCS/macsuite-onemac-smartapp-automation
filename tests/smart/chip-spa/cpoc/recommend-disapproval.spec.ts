import { expect } from '@playwright/test';
import { test } from '../../../../support/fixtures/smart.fixture';
import { appUrls } from '../../../../support/config/urls';
import { spaOptionsFromEnv } from '../../../../support/data/spa';
import { currentSpaStore } from '../../../../support/data/spa-store';
import { eachSpa } from '../../../../support/ui/smart/each-spa';

// For CHIP, intake acts as the CPOC, so the INTAKE_CPOC account is the CPOC reviewer.
const cpocName = 'IntakeCPOCAUTO SMART';
const priorityCode = 'P2';
const priorityRationale = 'testing rationale';

// Run with SPA_TYPE=chip. The lookup runs before login, so the test fails without opening a browser when no record is ready.
let workflowSpaIds: string[];
test.beforeAll(async () => {
    workflowSpaIds = (await (await currentSpaStore(appUrls.onemac, spaOptionsFromEnv())).latestPendingWorkflow('cpoc')).map((record) => record.spaId);
});
test.use({ spaId: async ({ }, use) => use(workflowSpaIds[0]) });
test.use({ smartRole: 'INTAKE_CPOC' });

test('CPOC recommends disapproval for each CHIP Pending SPA in the workflow, parent first, and each moves to Pending Concurrence', async ({ navigation, page, recordSearch, spaRecord, spaStore }) => {
    await navigation.openSmartHome();
    await eachSpa(workflowSpaIds, (spaId) => `CPOC recommends disapproval for CHIP ${spaId}`, async (spaId) => {
        await recordSearch.openSpa(spaId);
        await test.step('Set Priority Code and Priority Code Rationale on the Details tab', async () => {
            await spaRecord.details.updatePriority(priorityCode, priorityRationale);
        });
        await test.step('Mark Initial Submission Complete as Yes in Submission Information', async () => {
            await spaRecord.details.setInitialSubmissionComplete('Yes');
        });
        await test.step('Set CPOC Review Progress to Recommending Disapproval', async () => {
            await spaRecord.review.setReviewTeamProgress(cpocName, 'Recommending Disapproval', spaId, 'first');
        });
        await spaStore.markReviewCompleted(spaId, 'cpoc', 'disapprove');
        await test.step('Verify Review row and Pending Disapproval on the main SPA page', async () => {
            await spaRecord.review.expectReviewTeamProgress(cpocName, 'Recommending Disapproval', 'first');
            // CHIP disapproval routes through Concurrence (OMO-3516), so the status is Pending Concurrence here.
            const status = page.getByRole('option', { name: 'Pending Concurrence', exact: true });
            await expect(status).toHaveCount(1);
            await expect(status).toHaveAttribute('aria-selected', 'true');
        });
        await navigation.openSmartHomeTab();
    });
});
