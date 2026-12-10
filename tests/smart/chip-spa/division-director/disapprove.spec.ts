import { expect } from '@playwright/test';
import { test } from '../../../../support/fixtures/smart.fixture';
import { appUrls } from '../../../../support/config/urls';
import { spaOptionsFromEnv } from '../../../../support/data/spa';
import { currentSpaStore } from '../../../../support/data/spa-store';
import { eachSpa } from '../../../../support/ui/smart/each-spa';

const divisionDirectorName = 'Ethan DSCPL Director';

// Run with SPA_TYPE=chip. The lookup runs before login, so the test fails without opening a browser when no record is ready.
let workflowSpaIds: string[];
test.beforeAll(async () => {
    workflowSpaIds = [(await (await currentSpaStore(appUrls.onemac, spaOptionsFromEnv())).latestPendingDisapproval()).spaId];
});
test.use({ spaId: async ({ }, use) => use(workflowSpaIds[0]) });
test.use({ smartRole: 'CHIPDIV' });

test('Disapproves CHIP SPA: Division Director disapproves each SPA, and each moves to Disapproved', async ({ navigation, page, recordSearch, spaRecord, spaStore }) => {
    await navigation.openSmartHome();
    await eachSpa(workflowSpaIds, (spaId) => `CHIP Division Director disapproves ${spaId}`, async (spaId) => {
        await recordSearch.openSpa(spaId);
        await test.step('Open the Adjudication tab', async () => {
            await spaRecord.adjudication.open();
        });
        await test.step('Record Disapprove on the Adjudication row', async () => {
            await spaRecord.adjudication.recordDecisionByLabel('Adjudication', 'Disapprove', { blankStatus: true });
        });
        await test.step('Verify the Division Director is recorded as Acted By User', async () => {
            await spaRecord.adjudication.expectActedBy('Adjudication', divisionDirectorName);
        });
        await spaStore.markDisapproved(spaId);
        await test.step('Verify the SPA is Disapproved', async () => {
            const status = page.getByRole('option', { name: 'Disapproved', exact: true });
            await expect(status).toHaveCount(1);
            await expect(status).toHaveAttribute('aria-selected', 'true');
        });
        await navigation.openSmartHomeTab();
    });
});
