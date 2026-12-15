import { test, expect } from '../../../../support/fixtures/smart.fixture';
import { eachSpa } from '../../../../support/ui/smart/each-spa';
import { addDays, futureDate } from '../../../../support/data/future-date';
import { isBusinessDay } from '../../../../support/data/business-days';
import { smartToday, toSmartDate } from '../../../../support/data/onemac-dates';
import { appUrls } from '../../../../support/config/urls';
import { spaOptionsFromEnv } from '../../../../support/data/spa';
import { currentSpaStore } from '../../../../support/data/spa-store';
import path from 'node:path';

// CHIP SPAs upload three files on the OneMAC form, not the Medicaid list.
const chipAttachments = [
    { testId: 'currentStatePlan', documentType: 'Current State Plan', fileName: 'SPA pages.png' },
    { testId: 'amendedLanguage', documentType: 'Amended State Plan Language', fileName: 'Existing State Plan Pages.png' },
    { testId: 'coverLetter', documentType: 'Cover Letter', fileName: 'Cover Letter.png' },
] as const;

// 90th Day is the Initial Submission Date plus 90 calendar days, rolled to the next business day when it falls on a weekend or holiday.
function expectedNinetiethDay(initialSubmissionDate: string): string {
    let day = addDays(90, new Date(initialSubmissionDate));
    while (!isBusinessDay(day)) {
        day = addDays(1, day);
    }
    return `${day.getMonth() + 1}/${day.getDate()}/${day.getFullYear()}`;
}

// The Intake Needed workflow is the newest parent plus any splits a Super User made before intake, parent first.
// SPA_ID runs only that one SPA. The lookup runs before login, so the test fails without opening a browser when nothing is waiting.
let workflowSpaIds: string[];
test.beforeAll(async () => {
    const override = process.env.SPA_ID?.trim();
    workflowSpaIds = override
        ? [override]
        : (await (await currentSpaStore(appUrls.onemac, spaOptionsFromEnv())).latestIntakeNeededWorkflow()).map((record) => record.spaId);
});
// The shared fixture would otherwise pick a single SPA. Intake reads the store's list instead.
test.use({ spaId: async ({ }, use) => use(workflowSpaIds[0]) });
test.use({ smartRole: 'INTAKE_CPOC' });

test('Intake completes each OneMAC CHIP SPA in the workflow and moves it to Pending', async ({ navigation, onemacSubmission, page, recordSearch, spaRecord, spaStore }) => {
    // SMART stamps the intake date when it is saved, which can be before a 5pm ET rollover; the check runs later.
    const runStartedDate = smartToday();
    const subject = 'testing';
    const description = 'testing description';
    const typeName = 'Application/Enroll';
    const subtypes = ['Continuous Eligibility'];
    const alerts = { 'Alert 1 Day': '45', 'Alert 2 Day': '60', 'Alert 3 Day': '75' };
    const targetDate = futureDate(3);
    const approvedEffectiveDate = `${targetDate.getMonth() + 1}/${targetDate.getDate()}/${targetDate.getFullYear()}`;

    await navigation.openSmartHome();
    await eachSpa(workflowSpaIds, (spaId) => `Intake completes ${spaId}`, async (spaId) => {
        await recordSearch.openSpa(spaId);
        await test.step('Verify OneMAC submission details on the Details tab', async () => {
            const { details } = spaRecord;
            await details.open();
            await details.expectRowValue('Proposed Effective Date', toSmartDate(onemacSubmission.proposedEffectiveDate));
            // Intake only starts on an SPA that is still at Intake Needed, parent or split.
            await details.expectRowValue('Status', 'Intake Needed');
        });

        await test.step('Verify CHIP Intake Needed record basics', async () => {
            const { details } = spaRecord;
            await details.expectHighlightValue('Source System', 'OneMAC');
            const state = spaOptionsFromEnv().state;
            expect(spaId.startsWith(`${state}-`), `SPA ID ${spaId} should start with state ${state}`).toBe(true);
            const initialSubmissionDate = await details.readRowValue('Initial Submission Date');
            const ninetiethDay = await details.readRowValue('90th Day');
            expect(ninetiethDay).toBe(expectedNinetiethDay(initialSubmissionDate));
        });

        await test.step('Verify OneMAC attachments and Additional Information on the Attachments tab', async () => {
            await spaRecord.attachments.verifyOnemacSubmission(chipAttachments, onemacSubmission.additionalInformation);
        });

        await test.step('Save Subject, Description, and a future Approved Effective Date', async () => {
            await spaRecord.details.updateSubmissionSummary(subject, description, approvedEffectiveDate);
        });

        await test.step('Upload intake attachment in Files Uploaded in SMART', async () => {
            await spaRecord.attachments.upload(path.resolve(__dirname, '../../../../support/documents/intake-attachment.png'));
            const files = spaRecord.attachments.uploadedFiles.getByRole('grid', { name: 'Files Uploaded in SMART', exact: true });
            await expect(files.getByRole('link', { name: 'intake-attachment.png', exact: true }).first()).toBeVisible();
        });

        await test.step('Select Application/Enroll type with Continuous Eligibility and save', async () => {
            await spaRecord.details.selectTypeSubtypes(typeName, subtypes);
        });

        await test.step('Set Milestones alert days to 45, 60, and 75', async () => {
            await spaRecord.details.updateMilestoneAlerts(alerts);
        });

        await test.step('Priority Code defaults to P2, and a rationale is entered without changing the code', async () => {
            await spaRecord.details.expectRowValue('Priority Code', 'P2 - Customary/Routine Review');
            await spaRecord.details.enterPriorityRationale('testing priority rationale');
            await spaRecord.details.expectRowValue('Priority Code', 'P2 - Customary/Routine Review');
        });

        const intakeBlockedWarning = page.getByText('Intake Complete is required to move submission forward.', { exact: true });
        await test.step('Warning blocks submission until Intake Complete is set, before any CPOC is assigned', async () => {
            await page.getByRole('tab', { name: 'Review', exact: true }).click();
            await expect(intakeBlockedWarning).toBeVisible();
        });

        // Searching "CPOC4 Automation" also matches "CPOC4 AutomationCPOC", so select the row by its email.
        // CHIP intake acts as CPOC, so the INTAKE_CPOC user's CPOC identity (IntakeCPOCAUTO SMART) is assigned, plus the regular SRT.
        await spaRecord.review.assignCpoc('IntakeCPOCAUTO SMART', 'testing', 'IntakeCPOCAUTO SMART');
        await test.step('Warning stays with a CPOC alone, since an SRT is also required', async () => {
            await expect(intakeBlockedWarning).toBeVisible();
        });
        await spaRecord.review.assignSrt('SRTUSER PW', 'assign SRT user');
        await spaRecord.notes.addNote('testing new notes');
        await spaRecord.details.markIntakeComplete();
        await test.step('Verify Pending is the selected status after Intake Complete', async () => {
            const status = page.getByRole('option', { name: 'Pending', exact: true });
            await expect(status).toHaveCount(1);
            await expect(status).toBeVisible();
            await expect(status).toHaveAttribute('aria-selected', 'true');
        });

        await test.step('Record the SPA as Pending in the local SPA store', async () => {
            await spaStore.markPending(spaId);
        });

        await test.step('Verify intake changes and OneMAC creation in Field History Tracking', async () => {
            const intakeCompleteDate = [runStartedDate, smartToday()];
            await spaRecord.fieldHistory.verifyIntakeChanges({
                subject,
                description,
                typeSubtype: `${typeName} - ${subtypes.join(', ')}`,
                alerts,
                intakeCompleteDate,
                pendingStatus: 'Pending',
                // A split's field history starts new, so only the parent keeps the OneMAC "Created." row.
                expectOnemacCreated: !/-[A-Z]$/.test(spaId),
            });
        });

        await test.step('Post-intake record shows Pending', async () => {
            await spaRecord.details.open();
            await spaRecord.details.expectRowValue('Status', 'Pending');
        });
        await navigation.openSmartHomeTab();
    });
});
