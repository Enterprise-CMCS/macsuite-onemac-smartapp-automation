import type { Locator, Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { spaOptionsFromEnv } from '../../../data/spa';
import { formatSmartErrorToast, readSmartErrorToast } from '../smart-error-toast';

export type ReviewClock = 'first' | 'second';
// CHIP SPAs show the first-clock review grid as "90-Day Clock Review"; MED keeps "Submission Review Team".
function reviewGridHeading(clock: ReviewClock): string {
    if (clock === 'second') return 'Second Clock Review';
    return spaOptionsFromEnv().spaType === 'chip' ? '90-Day Clock Review' : 'Submission Review Team';
}

function reviewGrid(page: Page, clock: ReviewClock): Locator {
    return page.locator('article').filter({ has: page.getByRole('heading', { name: reviewGridHeading(clock), exact: true }) });
}

export class SmartReview {
    constructor(readonly page: Page) { }

    // Searching by name can match several users. rowText picks the row to select, for example the user's email.
    async assignCpoc(searchText: string, notes: string, rowText: string = searchText): Promise<void> {
        await this.assignUser(searchText, notes, 'cpoc', rowText);
    }

    // Searching by name can match several users. rowText picks the row to select, for example the user's email.
    async assignSrt(searchText: string, notes: string, designation: 'none' | 'sme' = 'none', rowText: string = searchText): Promise<void> {
        await this.assignUser(searchText, notes, designation, rowText);
    }

    // SRT and CPOC review progress are both set on the Submission Review Team record, opened from the Review tab.
    // The SPA ID link on that record is the only way back to the main SPA page, so it is clicked after the save.
    // Disapproving Groups only appears once Recommending Disapproval is selected, so it is set after Review Progress.
    async setReviewTeamProgress(memberName: string, progress: string, spaId: string, clock: ReviewClock, disapprovingGroup?: string): Promise<void> {
        await this.openReviewTeamRecord(memberName, clock);
        // Review Progress is saved from its own edit control in Information; the Path bar only shows the stage.
        await this.page.getByRole('button', { name: 'Edit Review Progress', exact: true }).click();
        const progressField = this.page.getByRole('combobox', { name: 'Review Progress', exact: true });
        await this.selectComboboxOption(progressField, progress);
        if (disapprovingGroup) {
            await this.selectComboboxOption(this.page.getByRole('combobox', { name: 'Disapproving Groups', exact: true }), disapprovingGroup);
        }
        await this.saveReviewTeamRecord(progressField, spaId);
        await this.expectReviewTeamProgress(memberName, progress, clock);
    }

    // Sets Review Progress to Recommending RAI, RAI Needed = Yes, the numbered RAI questions, and RAI Questions Completed = Yes,
    // then saves once. The caller verifies the saved progress afterward on the Review tab.
    async recommendRai(memberName: string, spaId: string, questions: string[]): Promise<void> {
        await this.openReviewTeamRecord(memberName);
        await this.page.getByRole('button', { name: 'Edit Review Progress', exact: true }).click();
        await this.selectComboboxOption(this.page.getByRole('combobox', { name: 'Review Progress', exact: true }), 'Recommending RAI');
        await this.selectComboboxOption(this.page.getByRole('combobox', { name: 'RAI Needed', exact: true }), 'Yes');
        await this.typeRaiQuestions(questions);
        // Blurring the editor directly keeps the next click from being spent on the focus change.
        await this.page.getByRole('group', { name: 'RAI Questions', exact: true }).locator('.ql-editor').filter({ visible: true }).blur();
        await this.selectComboboxOption(this.page.getByRole('combobox', { name: 'RAI Questions Completed', exact: true }), 'Yes');
        await this.saveRaiSection(spaId);
        await expect(this.page.getByText('Edit RAI Questions Completed', { exact: true })).toHaveCount(1);
    }

    // The rich-text body is not in the accessibility tree, so focus it by clicking near the bottom of the group.
    // The Numbered list button is turned on before typing; typed "1." prefixes would double up with auto-numbering.
    private async typeRaiQuestions(questions: string[]): Promise<void> {
        const group = this.page.getByRole('group', { name: 'RAI Questions', exact: true });
        await expect(group).toHaveCount(1);
        const box = await group.boundingBox();
        if (!box) {
            throw new Error('RAI Questions editor has no bounding box');
        }
        await this.page.mouse.click(box.x + box.width / 2, box.y + box.height - 25);
        await this.page.keyboard.press('Meta+A');
        await this.page.keyboard.press('Backspace');
        await this.page.keyboard.press('Backspace');
        await this.page.getByRole('button', { name: 'Numbered list', exact: true }).click();
        await this.page.keyboard.type(questions.join('\n'));
    }

    // Creates the consolidated RAI from the Review tab. The dialog closes and the page returns to the SPA record.
    async prepareRaiQuestions(): Promise<void> {
        await this.openReviewTab();
        await this.page.getByRole('button', { name: 'Prepare RAI Questions', exact: true }).click();
        const dialog = this.page.getByRole('dialog').first();
        await expect(dialog.getByRole('button', { name: 'Save', exact: true })).toHaveCount(1);
        await dialog.getByRole('button', { name: 'Save', exact: true }).click();
        await expect(this.page.getByRole('dialog')).toHaveCount(0);
    }

    // Opens the RAI record from its link. No-op if already on it.
    // CHIP numbers each RAI (`{spaId}-RAI-1`, `{spaId}-RAI-2`); MED has a single `{spaId}-RAI`, so raiNumber is omitted there.
    // CHIP lists its RAIs at the bottom of the Review tab, so Review is checked first and Details stays as the fallback.
    async openRaiRecord(spaId: string, raiNumber?: number): Promise<void> {
        if (this.page.url().includes('SMART_Request_for_Additional_Information__c')) return;
        const raiName = raiNumber ? `${spaId}-RAI-${raiNumber}` : `${spaId}-RAI`;
        const raiLink = this.page.getByRole('link', { name: raiName, exact: true });
        await this.openReviewTab();
        if (await raiLink.first().waitFor({ state: 'visible', timeout: 15_000 }).then(() => true, () => false)) {
            await raiLink.first().scrollIntoViewIfNeeded();
            await raiLink.first().click();
            await this.page.waitForURL(/SMART_Request_for_Additional_Information__c/);
            return;
        }
        // The Request for Additional Information section is on the Details tab. Its label also exists hidden on other tabs, so only the visible one is used.
        const detailsTab = this.page.getByRole('tab', { name: 'Details', exact: true });
        const raiSection = this.page.getByText('Request for Additional Information', { exact: true }).filter({ visible: true }).first();
        const openDetails = async () => {
            await detailsTab.click();
            await expect(detailsTab).toHaveAttribute('aria-selected', 'true');
        };
        await openDetails();
        await raiSection.scrollIntoViewIfNeeded();
        const shown = await raiLink.waitFor({ state: 'visible', timeout: 15_000 }).then(() => true, () => false);
        if (!shown) {
            // The record page can render this section late, so reload once, reopen Details, and scroll back to it.
            await this.page.reload();
            await openDetails();
            await raiSection.scrollIntoViewIfNeeded();
        }
        await expect(raiLink).toBeVisible();
        await raiLink.scrollIntoViewIfNeeded();
        await raiLink.click();
        await this.page.waitForURL(/SMART_Request_for_Additional_Information__c/);
    }

    // Saves RAI Issued Date on the RAI record, reads RAI Request Expires, then returns to the SPA through its ID link.
    // The RAI field sits in the Request for Additional Information section on the SPA record page, which loads after Prepare RAI Questions.
    async setRaiIssuedDate(date: string, spaId: string, raiNumber?: number): Promise<{ issuedDate: string; expiresDate: string; sfId: string }> {
        await this.openRaiRecord(spaId, raiNumber);
        const sfId = this.page.url().match(/SMART_Request_for_Additional_Information__c\/([^/]+)\//)?.[1] ?? '';
        await this.page.getByRole('button', { name: 'Edit RAI Issued Date', exact: true }).click();
        const issuedDate = this.page.getByRole('textbox', { name: 'RAI Issued Date', exact: true });
        await expect(issuedDate).toHaveCount(1);
        await issuedDate.fill(date);
        await issuedDate.press('Tab');
        await this.page.getByRole('button', { name: 'Save', exact: true }).first().click();
        await expect(issuedDate).toBeHidden();
        const expires = this.page.getByRole('listitem').filter({ has: this.page.getByText('RAI Request Expires', { exact: true }) });
        await expect(expires).toHaveCount(1);
        const expiresText = (await expires.getByText(/^\d{1,2}\/\d{1,2}\/\d{4}$/).first().innerText()).trim();
        const spaLink = this.page.getByRole('link', { name: spaId, exact: true });
        await expect(spaLink).toHaveCount(1);
        await spaLink.click();
        await this.page.waitForURL(/SMART_CMCS_SPA_Waiver__c/);
        return { issuedDate: date, expiresDate: expiresText, sfId };
    }

    private async saveRaiSection(spaId: string): Promise<void> {
        const save = this.page.getByRole('button', { name: 'Save', exact: true });
        await expect(save).toHaveCount(1);
        await save.click();
        const raiNeeded = this.page.getByRole('combobox', { name: 'RAI Needed', exact: true });
        // Every edited field must leave edit mode before the SPA link is clicked, or SMART opens its unsaved-changes dialog.
        // A rejected save leaves these fields in edit mode, so SMART's error dialog is reported instead of a generic timeout.
        await expect(async () => {
            const toast = await readSmartErrorToast(this.page);
            if (toast) throw new Error(formatSmartErrorToast(toast));
            await expect(raiNeeded).toBeHidden({ timeout: 1_000 });
            await expect(this.page.getByRole('button', { name: 'Edit Review Progress', exact: true })).toBeVisible({ timeout: 1_000 });
            await expect(this.page.getByText('Edit RAI Questions Completed', { exact: true })).toHaveCount(1, { timeout: 1_000 });
        }).toPass({ timeout: 60_000 });
        const spaLink = this.page.locator('a[href*="SMART_CMCS_SPA_Waiver__c"]', { hasText: spaId }).first();
        await expect(spaLink).toHaveCount(1);
        await spaLink.click();
        await this.page.waitForURL(/SMART_CMCS_SPA_Waiver__c/);
    }

    private async openReviewTeamRecord(memberName: string, clock?: ReviewClock): Promise<void> {
        await this.openReviewTab();
        // The same member name also appears in the RAI Questions grid, so the search stays inside the review grid for its clock.
        // A split SPA also lists the second-clock member in Second Clock Intake, which is why the clock grid is always used.
        const scope: Page | Locator = reviewGrid(this.page, clock ?? 'first');
        const memberLink = scope.locator('a[href*="SMART_CMCS_Submission_Review_Team__c"]')
            .filter({ hasText: new RegExp(`^${memberName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) });
        await expect(memberLink).toHaveCount(1);
        // A click on this link can be swallowed while the Review tab is still rendering, so the click is retried until the record opens.
        await expect(async () => {
            await memberLink.click();
            await this.page.waitForURL(/SMART_CMCS_Submission_Review_Team__c/, { timeout: 10_000 });
        }).toPass({ timeout: 60_000 });
    }

    // Options from other comboboxes stay in the DOM with the same data-value, so wait for this field to expand
    // and click only the visible option.
    private async selectComboboxOption(field: Locator, value: string): Promise<void> {
        await expect(field).toHaveCount(1);
        await field.click();
        await expect(field).toHaveAttribute('aria-expanded', 'true');
        await this.page.locator(`lightning-base-combobox-item[data-value="${value}"]`)
            .filter({ visible: true })
            .click();
    }

    // Returns to the SPA through its ID link after the save, since that link is the only way back to the main SPA page.
    private async saveReviewTeamRecord(progressField: Locator, spaId: string): Promise<void> {
        const save = this.page.getByRole('button', { name: 'Save', exact: true });
        await expect(save).toHaveCount(1);
        await save.click();
        // A rejected save leaves the field in edit mode, so SMART's error dialog is reported instead of a generic timeout.
        await expect(async () => {
            const toast = await readSmartErrorToast(this.page);
            if (toast) throw new Error(formatSmartErrorToast(toast));
            await expect(progressField).toBeHidden({ timeout: 1_000 });
        }).toPass({ timeout: 60_000 });
        const spaLink = this.page.locator('a[href*="SMART_CMCS_SPA_Waiver__c"]', { hasText: spaId }).first();
        await expect(spaLink).toHaveCount(1);
        await spaLink.click();
        await this.page.waitForURL(/SMART_CMCS_SPA_Waiver__c/);
    }

    // Reads the saved value from the clock's review grid on the Review tab, not the record page, so an unsaved change fails.
    // A page reload does not refresh the grid, so its Refresh button is clicked on each poll.
    async expectReviewTeamProgress(memberName: string, progress: string, clock: ReviewClock): Promise<void> {
        const grid = reviewGrid(this.page, clock);
        const refresh = grid.getByRole('button', { name: 'Refresh', exact: true });
        await expect.poll(async () => {
            await this.openReviewTab();
            await refresh.click();
            // Match the whole row name, since "CPOC4 Automation" is also a substring of "CPOC4 AutomationCPOC".
            const row = grid.getByRole('row').filter({ has: this.page.getByRole('rowheader', { name: memberName, exact: true }) });
            return row.textContent();
        }, { timeout: 60000 }).toContain(progress);
    }

    // Each row is its name cell followed by the cell texts, so two SPAs' grids can be compared with toEqual.
    async readReviewGridRows(clock: ReviewClock = 'first'): Promise<string[][]> {
        await this.openReviewTab();
        const grid = reviewGrid(this.page, clock);
        const rows = grid.getByRole('row').filter({ has: this.page.getByRole('rowheader') });
        await expect(rows.first()).toBeVisible();
        const count = await rows.count();
        const result: string[][] = [];
        for (let i = 0; i < count; i++) {
            result.push(await rows.nth(i).locator('[role=rowheader], [role=gridcell]').allInnerTexts());
        }
        return result;
    }

    async expectFirstClockReview(): Promise<void> {
        await this.openReviewTab();
        const section = this.page.getByText('First Clock Review', { exact: true }).filter({ visible: true });
        await expect(section).toHaveCount(1);
    }

    async expectSecondClockIntake(fields: readonly string[]): Promise<void> {
        await this.openReviewTab();
        await expect(this.page.getByText('Second Clock Intake', { exact: true }).filter({ visible: true })).toHaveCount(1);
        for (const field of fields) {
            await expect(this.page.getByText(field, { exact: true }).filter({ visible: true }).first()).toBeVisible();
        }
    }

    // The checkbox is saved from the page-level Save footer, not from the Intake field itself.
    async confirmCpocSrtAssignment(): Promise<void> {
        await this.openReviewTab();
        const edit = this.page.getByRole('button', { name: 'Edit CPOC/SRT Assignment Confirmed', exact: true });
        // Once confirmed, the Edit control is gone, so a rerun on the same SPA skips the confirmation.
        if (await edit.count() === 0) {
            return;
        }
        await edit.click();
        const confirmed = this.page.getByRole('checkbox', { name: 'CPOC/SRT Assignment Confirmed', exact: true });
        await expect(confirmed).toHaveCount(1);
        await confirmed.check();
        const save = this.page.getByRole('button', { name: 'Save', exact: true });
        await expect(save).toHaveCount(1);
        await save.click();
        await expect(this.page.getByRole('button', { name: 'Cancel', exact: true })).toBeHidden();
    }

    async openReviewTab(): Promise<void> {
        const tab = this.page.getByRole('tab', { name: 'Review', exact: true });
        await expect(tab).toHaveCount(1);
        await tab.click();
    }

    private async assignUser(searchText: string, notes: string, designation: 'cpoc' | 'sme' | 'none', rowText: string = searchText): Promise<void> {
        const tab = this.page.getByRole('tab', { name: 'Review', exact: true });
        await expect(tab).toHaveCount(1);
        await tab.click();
        const search = this.page.getByRole('searchbox', { name: 'Search by Name or Email' });
        if (await search.inputValue()) {
            await this.page.getByRole('button', { name: 'Clear', exact: true }).click();
        }
        await search.fill(searchText);
        await search.press('Enter');
        // Emails are shown only as link accessible names (for example "Email name@x.com"), not as row text, so rowText can match either.
        const rows = this.page.getByRole('row');
        const resultRow = rows.filter({ hasText: rowText }).or(rows.filter({ has: this.page.getByRole('link', { name: rowText }) }));
        await expect(resultRow).toHaveCount(1);
        const selectionCell = resultRow.getByRole('gridcell', { name: /Select Item/ });
        await expect(selectionCell).toBeVisible();
        await selectionCell.click();
        await expect(resultRow).toHaveAttribute('aria-selected', 'true');
        await this.page.getByRole('button', { name: 'Assign', exact: true }).click();
        const dialog = this.page.getByRole('dialog', { name: 'Assignment Notes', exact: true });
        await expect(dialog).toBeVisible();
        await dialog.getByRole('textbox', { name: 'Assignment Notes', exact: true }).fill(notes);
        if (designation !== 'none') {
            const control = dialog.locator(`lightning-input[data-role="${designation === 'cpoc' ? 'cpoc' : 'sme'}"]`);
            await expect(control).toHaveCount(1);
            const checkbox = control.locator('input[type="checkbox"]');
            if (!await checkbox.isChecked()) {
                await control.locator('label').click();
            }
            await expect(checkbox).toBeChecked();
        }
        await dialog.getByRole('button', { name: 'Save Assignments', exact: true }).click();
        await expect(this.page.getByText('Success notification.', { exact: true }).filter({ visible: true })).toHaveCount(1);
    }
}