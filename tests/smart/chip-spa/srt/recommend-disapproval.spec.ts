import { test } from '../../../../support/fixtures/smart.fixture';
import { eachSpa } from '../../../../support/ui/smart/each-spa';
import { appUrls } from '../../../../support/config/urls';
import { spaOptionsFromEnv } from '../../../../support/data/spa';
import { currentSpaStore } from '../../../../support/data/spa-store';

const srtName = 'SRTUSER PW Automation';

// Run with SPA_TYPE=chip. The lookup runs before login, so the test fails without opening a browser when no record is ready.
let workflowSpaIds: string[];
test.beforeAll(async () => {
    workflowSpaIds = (await (await currentSpaStore(appUrls.onemac, spaOptionsFromEnv())).latestPendingWorkflow('srt')).map((record) => record.spaId);
});
test.use({ spaId: async ({ }, use) => use(workflowSpaIds[0]) });
test.use({ smartRole: 'SRT' });

test('SRT recommends disapproval for each CHIP Pending SPA in the workflow, parent first', async ({ navigation, recordSearch, spaRecord, spaStore }) => {
    await navigation.openSmartHome();
    await eachSpa(workflowSpaIds, (spaId) => `SRT recommends disapproval for CHIP ${spaId}`, async (spaId) => {
        await recordSearch.openSpa(spaId);
        await spaRecord.review.setReviewTeamProgress(srtName, 'Recommending Disapproval', spaId, 'first');
        await spaStore.markReviewCompleted(spaId, 'srt', 'disapprove');
        await navigation.openSmartHomeTab();
    });
});
