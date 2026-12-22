import path from 'node:path';
import { test } from '../../../../support/fixtures/onemac.fixture';
import { appUrls } from '../../../../support/config/urls';
import { spaOptionsFromEnv, SpaOptions } from '../../../../support/data/spa';
import { createSpaRecordStore } from '../../../../support/data/spa-store';
import { OneMacRespondToChipRai } from '../../../../support/ui/onemac/respond-to-chip-rai';
import { OneMacPackageDetails } from '../../../../support/ui/onemac/package-details';
import { OneMacDashboard } from '../../../../support/ui/onemac/dashboard';

// Submits a formal RAI response for a CHIP SPA that is in Pending RAI.
// Required: SPA_STATE. RAI_SPA_ID targets a specific CHIP SPA; without it, the newest Pending RAI SPA is used and must be CHIP.
// Uploads the required Revised Amended State Plan Language and Official RAI Response attachments.
let targetSpaId: string;
let spaOptions: SpaOptions;
test.beforeAll(async () => {
    spaOptions = spaOptionsFromEnv();
    const store = createSpaRecordStore(appUrls.onemac, spaOptions);
    targetSpaId = process.env.RAI_SPA_ID ?? (await store.latestPendingRai()).spaId;
    const record = await store.find(targetSpaId);
    if (record.spaType !== 'chip') throw new Error(`${targetSpaId} is not a CHIP SPA; use the MED respond spec or set RAI_SPA_ID.`);
});

// OneMAC shows the formal response date as "Wed, Nov 4 2026, 09:49:04 AM EST"; the store keeps the M/D/YYYY form.
function toSpaDate(displayed: string): string {
    const match = /([A-Za-z]{3} \d{1,2} \d{4})/.exec(displayed);
    if (!match) throw new Error(`Unrecognized formal RAI response date shown in OneMAC: ${displayed}`);
    return new Date(match[1]).toLocaleDateString('en-US');
}

test('OneMAC responds to a CHIP formal RAI', async ({ page }, testInfo) => {
    const spaId = targetSpaId;
    const uploadDir = path.resolve(__dirname, '../../../../support/documents/upload');
    const additionalInformation = process.env.RAI_ADDITIONAL_INFORMATION ?? 'testing additional information';

    await new OneMacRespondToChipRai(page).submit(spaId, uploadDir, additionalInformation);

    const details = new OneMacPackageDetails(page);
    await details.open(spaId, 'CHIP SPA');
    const formalResponseDate = toSpaDate(await details.readDetail('Formal RAI Response Date'));
    await createSpaRecordStore(appUrls.onemac, spaOptions).markFormalRaiResponse(spaId, formalResponseDate);

    await testInfo.attach(`onemac-chip-rai-response-${spaId}`, {
        body: await page.screenshot({ fullPage: true }),
        contentType: 'image/png',
    });
    const shown = await new OneMacDashboard(page).expectPackageStatus(spaId, ['Submitted', 'Under Review'], testInfo, 'CHIP SPA');
    await createSpaRecordStore(appUrls.onemac, spaOptions).markOnemacStatus(spaId, shown === 'Under Review' ? 'under_review' : 'submitted');
});
