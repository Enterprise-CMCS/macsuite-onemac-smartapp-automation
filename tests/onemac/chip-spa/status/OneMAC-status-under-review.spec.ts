import { test } from '../../../../support/fixtures/onemac.fixture';
import { appUrls } from '../../../../support/config/urls';
import { spaOptionsFromEnv } from '../../../../support/data/spa';
import { createSpaRecordStore } from '../../../../support/data/spa-store';
import { OneMacDashboard } from '../../../../support/ui/onemac/dashboard';
import { eachSpa } from '../../../../support/ui/smart/each-spa';

test.describe.configure({ retries: process.env.CI ? 1 : 0 });

// Read-only: unlike the Med check, this does not upload subsequent documents.
// Checks the newest submitted parent and each split in the store that OneMAC has not yet marked Under Review, parent first.
test('OneMAC CHIP SPA is Under Review', async ({ page }, testInfo) => {
    const store = createSpaRecordStore(appUrls.onemac, spaOptionsFromEnv());
    const records = await store.latestSubmittedWorkflow();
    await eachSpa(records.map((record) => record.spaId), (spaId) => `OneMAC shows ${spaId} Under Review`, async (spaId) => {
        await new OneMacDashboard(page).expectPackageStatus(spaId, 'Under Review', testInfo, 'CHIP SPA');
        await store.markOnemacUnderReview(spaId);
    });
});
