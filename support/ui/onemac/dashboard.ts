import { expect, Locator, Page, TestInfo } from '@playwright/test';

// Opens the dashboard and searches for the package. If OneMAC shows "Page not found" at any point, the whole
// open-and-search sequence starts again from Home, since the search box is gone once the route breaks.
export async function findPackageOnDashboard(page: Page, spaId: string): Promise<Locator> {
    const searchBox = page.getByRole('textbox', { name: 'Search by Package ID, CPOC Name, or Submitter Name' });
    const spaLink = page.getByTestId('os-table').getByRole('link', { name: spaId, exact: true });
    const notFound = page.getByText(/Sorry, we couldn.t find that page/);
    await expect(async () => {
        await page.getByRole('link', { name: 'Home', exact: true }).first().click();
        await page.getByTestId('Dashboard-d').click();
        await expect(searchBox).toBeVisible({ timeout: 15_000 });
        await searchBox.fill(spaId);
        // Confirm the box holds only this ID, so a stale result for an earlier search is not mistaken for this one.
        await expect(searchBox).toHaveValue(spaId);
        await searchBox.press('Enter');
        await expect(spaLink.or(notFound)).toBeVisible({ timeout: 10_000 });
        if (await notFound.isVisible()) {
            // A search on a newly created package can break the page. A refresh recovers it, as a manual refresh does.
            await page.reload();
            throw new Error('OneMAC showed "Page not found" after searching; reloaded the dashboard');
        }
    }).toPass({ timeout: 180_000, intervals: [5_000] });
    return spaLink;
}

export class OneMacDashboard {
    constructor(private readonly page: Page) {}

    // Opens the dashboard, searches for the package, checks its status in the row,
    // then opens the package details, checks the status there, and attaches a full-page screenshot.
    // Accepts one or more allowed statuses and returns the one OneMAC shows.
    async expectPackageStatus<T extends string>(spaId: string, status: T | T[], testInfo: TestInfo, authority = 'Medicaid SPA'): Promise<T> {
        const allowed = Array.isArray(status) ? status : [status];
        const spaRow = this.page.getByTestId('os-table').getByRole('row').filter({ has: this.page.getByRole('link', { name: spaId, exact: true }) });
        let spaLink: Locator | undefined;
        let observed: T | undefined;
        let lastSeen = 'no attempt completed';
        let attempts = 0;
        // Reload and search again on every retry. A row read before OneMAC finishes updating does not change on its own.
        try {
            await expect(async () => {
                attempts++;
                lastSeen = 'row not shown';
                if (attempts > 1) await this.page.reload();
                spaLink = await findPackageOnDashboard(this.page, spaId);
                await expect(spaRow.getByRole('cell').first()).toBeVisible({ timeout: 15_000 });
                if (await spaRow.count()) {
                    lastSeen = (await spaRow.first().textContent())?.replace(/\s+/g, ' ').trim() || 'row with no text';
                }
                for (const candidate of allowed) {
                    // The cell can hold a sub-status after the status, e.g. "Under Review · Withdraw Formal RAI Response - Enabled".
                    if (await spaRow.getByRole('cell', { name: new RegExp(`^${candidate}\\b`) }).isVisible()) {
                        observed = candidate;
                        break;
                    }
                }
                expect(observed).toBeDefined();
            }).toPass({ timeout: 5 * 60_000, intervals: [5_000] });
        } catch (error) {
            throw new Error(`OneMAC did not show ${allowed.join(' or ')} for ${spaId} after ${attempts} attempts. Last row text: "${lastSeen}"`, { cause: error });
        }
        const shown = observed as T;

        // The row link can ignore a click while the table is still re-rendering, so retry until the route changes.
        // "Page not found" can replace the page after a click, and the row link is gone then. Search the dashboard again before each click.
        const notFound = this.page.getByText(/Sorry, we couldn.t find that page/);
        let link = spaLink!;
        await expect(async () => {
            if (await notFound.isVisible()) {
                link = await findPackageOnDashboard(this.page, spaId);
            }
            await link.click();
            // OneMAC can add query parameters (code, os) to the details URL, so do not anchor the match at the end.
            await expect(this.page).toHaveURL(new RegExp(`/details/${encodeURIComponent(authority)}/${spaId}(?:[?#]|$)`), { timeout: 10_000 });
        }).toPass({ timeout: 180_000, intervals: [3_000] });
        await expect(this.page.locator('dt', { hasText: new RegExp(`^${shown}$`) })).toBeVisible();
        // The details page keeps loading sections after the status appears, so wait for the activity list before the screenshot.
        await expect(this.page.getByRole('heading', { name: /^Package Activity \(\d+\)/ })).toBeVisible();
        await testInfo.attach(`onemac-details-${spaId}-${shown.replace(/\s+/g, '-')}`, {
            body: await this.page.screenshot({ fullPage: true }),
            contentType: 'image/png',
        });
        return shown;
    }
}
