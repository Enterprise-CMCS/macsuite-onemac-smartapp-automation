import { expect } from '@playwright/test';
import { test } from '../../../../support/fixtures/smart.fixture';
import { addBusinessDays } from '../../../../support/data/business-days';
import { expectedNinetiethDay, daysRemaining } from '../../../../support/data/clock';
import { smartToday } from '../../../../support/data/onemac-dates';
import { appUrls } from '../../../../support/config/urls';
import { spaOptionsFromEnv } from '../../../../support/data/spa';
import { createSpaRecordStore } from '../../../../support/data/spa-store';
import { createChipSpaInSmart } from '../../../../support/ui/smart/create-spa';

const toSmart = (date: Date) => `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;
// Parses SMART's M/D/YYYY as a local calendar date so day math is not shifted by timezone.
const fromSmart = (value: string) => {
    const [month, day, year] = value.split('/').map(Number);
    return new Date(year, month - 1, day);
};
const calendarDaysBetween = (start: Date, end: Date) => Math.round((end.getTime() - start.getTime()) / 86_400_000);

// The record is created by a Super User, who can backdate the Initial Submission Date.
test.use({ smartRole: 'SUPERUSR' });

// Reserved in the store like the OneMAC create spec does. The record stays at reserved, so the CHIP intake spec never picks it up.
let reservedSpaId: string;
let initialSubmissionDate: string;
test.beforeAll(async () => {
    const spaOptions = spaOptionsFromEnv();
    if (spaOptions.spaType !== 'chip') {
        throw new Error('initial-submission-date runs CHIP only. Set SPA_TYPE=chip.');
    }
    reservedSpaId = await createSpaRecordStore(appUrls.onemac, spaOptions).reserve();
    // 9 to 15 business days back, so the clock has real elapsed time to check.
    const backdateBusinessDays = 9 + Math.floor(Math.random() * 7);
    initialSubmissionDate = toSmart(addBusinessDays(new Date(), -backdateBusinessDays));
});
test.use({ spaId: async ({ }, use) => use(reservedSpaId) });

test('Super User creates a CHIP SPA with a backdated Initial Submission Date, changes it, and the clock math follows', async ({ navigation, page, spaRecord }) => {
    await navigation.appLauncher.click();
    await navigation.smartApp.click();
    // The SPAs or Waivers tab link is the navigation target. Its chevron is a separate dropdown button.
    await page.getByRole('link', { name: 'SPAs or Waivers', exact: true }).click();
    await expect(page.getByRole('button', { name: 'New', exact: true })).toBeVisible();

    await test.step('Create the CHIP SPA in SMART with the reserved ID and a backdated Initial Submission Date', async () => {
        await createChipSpaInSmart(page, { spaId: reservedSpaId, state: spaOptionsFromEnv().state, initialSubmissionDate });
        console.log(`Created CHIP SPA in SMART: ${reservedSpaId}`);
    });

    const { details } = spaRecord;
    await details.open();

    await test.step('Verify the Initial Submission Date saved as entered', async () => {
        await details.expectInitialSubmissionDate(initialSubmissionDate);
    });

    await test.step('Verify 90th Day is 90 calendar days after the Initial Submission Date, rolled past weekends and holidays', async () => {
        await details.expectRowValue('90th Day', expectedNinetiethDay(initialSubmissionDate));
    });

    const daysOnClock = calendarDaysBetween(fromSmart(initialSubmissionDate), fromSmart(smartToday()));

    await test.step('Verify Days On Clock counts calendar days from the Initial Submission Date to today', async () => {
        // Days On Clock and Days Remaining are record highlights above the tabs, not Details rows.
        await details.expectHighlightValue('Days On Clock', String(daysOnClock));
    });

    await test.step('Verify Days Remaining is 90 minus Days On Clock', async () => {
        await details.expectHighlightValue('Days Remaining', String(daysRemaining(daysOnClock)));
    });

    // A second backdated date, a few business days back, so it stays distinct from the first one.
    const changedSubmissionDate = toSmart(addBusinessDays(new Date(), -(3 + Math.floor(Math.random() * 4))));

    await test.step('Super User changes the Initial Submission Date and the saved value updates', async () => {
        await details.setInitialSubmissionDate(changedSubmissionDate);
    });

    await test.step('Verify 90th Day follows the changed Initial Submission Date', async () => {
        await details.expectRowValue('90th Day', expectedNinetiethDay(changedSubmissionDate));
    });

    const changedDaysOnClock = calendarDaysBetween(fromSmart(changedSubmissionDate), fromSmart(smartToday()));

    await test.step('Verify Days On Clock and Days Remaining follow the changed Initial Submission Date', async () => {
        await details.expectHighlightValue('Days On Clock', String(changedDaysOnClock));
        await details.expectHighlightValue('Days Remaining', String(daysRemaining(changedDaysOnClock)));
    });
});
