import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

export interface IntakeHistoryExpectations {
    subject: string;
    description: string;
    /** Formatted as "Type - Subtype1, Subtype2". */
    typeSubtype: string;
    /** Field label to expected New Value, e.g. { 'Alert 1 Day': '45' }. */
    alerts: Record<string, string>;
    /** Formatted as MM/DD/YYYY. Pass several dates when a run can cross SMART's 5pm ET rollover. */
    intakeCompleteDate: string | string[];
    /** The Status value Intake Complete sets. MED moves to "Pending - First Clock"; CHIP moves to "Pending". */
    pendingStatus?: string;
    /** False for a split SPA, whose field history starts new and does not carry the parent's OneMAC "Created." row. */
    expectOnemacCreated: boolean;
}

export class SmartFieldHistory {
    constructor(readonly page: Page) { }

    async open(): Promise<void> {
        const tab = this.page.getByRole('tab', { name: 'Field History Tracking', exact: true });
        await expect(tab).toHaveCount(1);
        await tab.click();
        await expect(tab).toHaveAttribute('aria-selected', 'true');
    }

    // Checks the newest Status change. Field History records Status only, not the Concurrence or Adjudication decision.
    async expectLatestStatusChange(from: string, to: string): Promise<void> {
        const historyGrid = this.page.getByRole('grid', { name: 'Field history', exact: true })
            .filter({ hasNotText: 'Related Record' })
            .filter({ has: this.page.getByRole('gridcell', { name: 'Status', exact: true }) });
        await expect(historyGrid).toHaveCount(1);
        const status = historyGrid.getByRole('row').filter({
            has: this.page.getByRole('gridcell', { name: 'Status', exact: true }),
        }).first();
        await expect(status.locator('[role="gridcell"][data-label="Original Value"]')).toHaveText(from);
        await expect(status.locator('[role="gridcell"][data-label="New Value"]')).toHaveText(to);
    }

    // Checks the newest change to a field on one child issue in the Issue History grid, the one with the Related Record column.
    async expectLatestIssueChange(issue: string, field: string, expected: { original?: string; newValue: string; user: RegExp }): Promise<void> {
        const historyGrid = this.page.getByRole('grid', { name: 'Field history', exact: true })
            .filter({ has: this.page.getByRole('rowheader', { name: issue, exact: true }) });
        await expect(historyGrid).toHaveCount(1);
        const row = historyGrid.getByRole('row').filter({
            has: this.page.getByRole('rowheader', { name: issue, exact: true }),
        }).filter({
            has: this.page.getByRole('gridcell', { name: field, exact: true }),
        }).first();
        if (expected.original !== undefined) {
            await expect(row.locator('[role="gridcell"][data-label="Original Value"]')).toHaveText(expected.original);
        }
        await expect(row.locator('[role="gridcell"][data-label="New Value"]')).toHaveText(expected.newValue);
        await expect(row.locator('[role="gridcell"][data-label="User"]')).toHaveText(expected.user);
    }

    async verifyIntakeChanges(expected: IntakeHistoryExpectations): Promise<void> {
        const tab = this.page.getByRole('tab', { name: 'Field History Tracking', exact: true });
        await expect(tab).toHaveCount(1);
        await tab.click();

        // The page has two grids named "Field history"; the related-records one is labeled "Related Record" in its sort controls.
        const historyGrid = this.page.getByRole('grid', { name: 'Field history', exact: true })
            .filter({ hasNotText: 'Related Record' });
        await expect(historyGrid).toHaveCount(1);
        await expect(historyGrid).toBeVisible();

        // The grid is paginated (10 rows per page), so a field's row may be on any page.
        const pager = this.page.getByText(/^\d+-\d+ of \d+ items$/).first();
        const nextButton = this.page.getByRole('button', { name: 'Next', exact: true });
        const previousButton = this.page.getByRole('button', { name: 'Previous', exact: true });

        const goToPage = async (button: typeof nextButton) => {
            const before = await pager.textContent();
            await button.click();
            await expect(pager).not.toHaveText(before ?? '');
        };

        // History is newest-first, so the first match reflects the latest change to that field.
        const rowOnCurrentPage = (field: string) => historyGrid.getByRole('row').filter({
            has: this.page.getByRole('gridcell', { name: field, exact: true }),
        }).first();

        // Each lookup starts from page 1 so it does not depend on where the previous lookup left the grid.
        const findRow = async (field: string) => {
            while (await previousButton.count() > 0 && await previousButton.isEnabled()) {
                await goToPage(previousButton);
            }
            while (true) {
                if (await rowOnCurrentPage(field).count() > 0) {
                    return rowOnCurrentPage(field);
                }
                if (await nextButton.count() === 0 || await nextButton.isDisabled()) {
                    throw new Error(`Field history row "${field}" was not found on any page`);
                }
                await goToPage(nextButton);
            }
        };
        const expectNewValue = async (field: string, value: string) => {
            const row = await findRow(field);
            await expect(row.locator('[role="gridcell"][data-label="New Value"]')).toHaveText(value);
        };

        await expectNewValue('Subject', expected.subject);
        await expectNewValue('Description', expected.description);
        await expectNewValue('Type / Subtype', expected.typeSubtype);
        for (const [field, value] of Object.entries(expected.alerts)) {
            await expectNewValue(field, value);
        }

        const status = await findRow('Status');
        await expect(status.locator('[role="gridcell"][data-label="Original Value"]')).toHaveText('Intake Needed');
        await expect(status.locator('[role="gridcell"][data-label="New Value"]')).toHaveText(expected.pendingStatus ?? 'Pending - First Clock');

        // The Intake Complete value is a checkbox icon, so only its presence is checked.
        await expect(await findRow('Intake Complete')).toBeVisible();
        const acceptedIntakeDates = [expected.intakeCompleteDate].flat();
        await expect((await findRow('Intake Complete Date')).locator('[role="gridcell"][data-label="New Value"]'))
            .toHaveText(new RegExp(`^(${acceptedIntakeDates.join('|')})$`));

        if (expected.expectOnemacCreated) {
            // "Created." is the oldest entry, so it is usually on the last page.
            const createdRow = await findRow('Created.');
            await expect(createdRow.getByRole('gridcell', { name: 'Mulesoft Integration User', exact: true })).toBeVisible();
        }
    }
}