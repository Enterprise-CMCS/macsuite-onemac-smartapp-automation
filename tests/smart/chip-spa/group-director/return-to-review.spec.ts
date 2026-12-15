import { expect } from '@playwright/test';
import { test } from '../../../../support/fixtures/smart.fixture';
import { appUrls } from '../../../../support/config/urls';
import { spaOptionsFromEnv } from '../../../../support/data/spa';
import { currentSpaStore } from '../../../../support/data/spa-store';

// RETURN_SPA_ID targets a specific record. Without it, the newest CHIP SPA in Pending - Concurrence is used.
// Run with SPA_TYPE=chip. The lookup runs before login, so the test fails without opening a browser when no record is ready.
const groupDirectorName = 'Ethan DSCP Director';
let targetSpaId: string;
test.beforeAll(async () => {
    const store = await currentSpaStore(appUrls.onemac, spaOptionsFromEnv());
    const record = process.env.RETURN_SPA_ID ? await store.find(process.env.RETURN_SPA_ID) : await store.latestPendingConcurrence();
    if (record.smartStatus !== 'pending_concurrence') {
        throw new Error(`${record.spaId} is in ${record.smartStatus}, not Pending Concurrence. Refusing to return it to review.`);
    }
    targetSpaId = record.spaId;
});
test.use({ spaId: async ({ }, use) => use(targetSpaId) });
test.use({ smartRole: 'CHIPGROUP' });

test('Returns CHIP SPA to review: Group Director returns to review and the SPA moves to Pending', async ({ navigation, page, recordSearch, spaRecord, spaStore }) => {
    await navigation.openSmartHome();
    await recordSearch.openSpa(targetSpaId);
    await test.step('Open the Adjudication tab', async () => {
        await spaRecord.adjudication.open();
    });
    await test.step('Record Return to Review Team on the Concurrence row', async () => {
        await spaRecord.adjudication.recordDecision('Concurrence', 'Return to Review Team');
    });
    await test.step('Verify the Group Director is recorded as Acted By User', async () => {
        await spaRecord.adjudication.expectActedBy('Concurrence', groupDirectorName);
    });
    await spaStore.markReturnedToReview(targetSpaId);
    await test.step('Verify the SPA is Pending', async () => {
        const status = page.getByRole('option', { name: 'Pending', exact: true });
        await expect(status).toHaveCount(1);
        await expect(status).toHaveAttribute('aria-selected', 'true');
    });
});
