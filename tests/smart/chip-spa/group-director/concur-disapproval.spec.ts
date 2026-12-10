import { expect } from '@playwright/test';
import { test } from '../../../../support/fixtures/smart.fixture';
import { appUrls } from '../../../../support/config/urls';
import { spaOptionsFromEnv } from '../../../../support/data/spa';
import { currentSpaStore } from '../../../../support/data/spa-store';
import { eachSpa } from '../../../../support/ui/smart/each-spa';

// Run with SPA_TYPE=chip. A CHIP SPA recommended for disapproval waits in Pending - Concurrence before the Division Director decides.
// The lookup runs before login, so the test fails without opening a browser when no record is ready.
let workflowSpaIds: string[];
test.beforeAll(async () => {
    workflowSpaIds = (await (await currentSpaStore(appUrls.onemac, spaOptionsFromEnv())).latestPendingConcurrenceWorkflow()).map((record) => record.spaId);
});
test.use({ spaId: async ({ }, use) => use(workflowSpaIds[0]) });
test.use({ smartRole: 'CHIPGROUP' });

test('Group Director concurs with each disapproved CHIP SPA in the workflow, parent first, and each moves to Pending Disapproval', async ({ navigation, page, recordSearch, spaRecord, spaStore }) => {
    await navigation.openSmartHome();
    await eachSpa(workflowSpaIds, (spaId) => `CHIP Group Director concurs with disapproval for ${spaId}`, async (spaId) => {
        await recordSearch.openSpa(spaId);
        await test.step('Open the Adjudication tab', async () => {
            await spaRecord.adjudication.open();
        });
        await test.step('Record Concur on the Concurrence row', async () => {
            await spaRecord.adjudication.recordDecisionByLabel('Concurrence', 'Concur');
        });
        await test.step('Verify the Concur decision is recorded with an Acted By User', async () => {
            await spaRecord.adjudication.expectDecisionRecorded('Concurrence', 'Concur');
        });
        await spaStore.markConcurred(spaId);
        await test.step('Verify the SPA is Pending Disapproval', async () => {
            const status = page.getByRole('option', { name: 'Pending Disapproval', exact: true });
            await expect(status).toHaveCount(1);
            await expect(status).toHaveAttribute('aria-selected', 'true');
        });
        await navigation.openSmartHomeTab();
    });
});
