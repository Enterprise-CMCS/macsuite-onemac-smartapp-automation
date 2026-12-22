import { test } from '../../../../support/fixtures/smart.fixture';
import { appUrls } from '../../../../support/config/urls';
import { spaOptionsFromEnv } from '../../../../support/data/spa';
import { createSpaRecordStore } from '../../../../support/data/spa-store';

// Runs after OneMAC answers a CHIP RAI. SMART returns the SPA to Pending, which is where the next RAI is issued.
// CHIP_SPA_ID targets a specific record. Without it, the newest SPA in Pending RAI in the store is used.
let targetSpaId: string;
test.beforeAll(async () => {
    targetSpaId = process.env.CHIP_SPA_ID?.trim() || (await createSpaRecordStore(appUrls.onemac, spaOptionsFromEnv()).latestPendingRai()).spaId;
});
test.use({ spaId: async ({ }, use) => use(targetSpaId) });
test.use({ smartRole: 'INTAKE_CPOC' });

test('SMART shows the CHIP SPA back at Pending after the OneMAC RAI response', async ({ navigation, recordSearch, spaRecord, spaStore }) => {
    await navigation.openSmartHome();
    await recordSearch.openSpa(targetSpaId);
    await test.step('Verify Status is Pending on the Details tab', async () => {
        await spaRecord.details.open();
        await spaRecord.details.expectRowValue('Status', 'Pending');
    });
    await test.step('Record the RAI response in the store', async () => {
        await spaStore.markChipRaiResponded(targetSpaId);
    });
});
