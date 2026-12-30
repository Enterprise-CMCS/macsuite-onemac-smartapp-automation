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
        let attempts = 0;
        // Reload and search again on every retry. A row read before OneMAC finishes updating does not change on its own.
        try {
            await expect(async () => {
                attempts++;
                if (attempts > 1) await this.page.reload();
                spaLink = await findPackageOnDashboard(this.page, spaId);
                await expect(spaRow.getByRole('cell').first()).toBeVisible({ timeout: 15_000 });
            }).toPass({ timeout: 5 * 60_000, intervals: [5_000] });
        } catch (error) {
            throw new Error(`OneMAC did not show package ${spaId} on the dashboard after ${attempts} attempts`, { cause: error });
        }

        // The row link can ignore a click while the table is still re-rendering, so retry until the route changes.
        // "Page not found" can replace the page after a click, and the row link is gone then. Search the dashboard again before each click.
        const notFound = this.page.getByText(/Sorry, we couldn.t find that page/);
        const loading = this.page.getByRole('progressbar', { name: 'three-dots-loading' });
        let link = spaLink!;
        await expect(async () => {
            if (await notFound.isVisible()) {
                link = await findPackageOnDashboard(this.page, spaId);
            }
            // A click made while the dashboard is still loading can be ignored. Reload if the loader never clears.
            try {
                await loading.waitFor({ state: 'hidden', timeout: 30_000 });
            } catch {
                await this.page.reload();
                throw new Error(`Dashboard still loading before clicking ${spaId}; reloaded`);
            }
            await link.click();
            // Wait for the details page itself. A click that lands on Home never shows this heading, so the retry clicks again.
            await expect(this.page.getByRole('heading', { name: new RegExp(`${authority} Package Details$`) })).toBeVisible({ timeout: 10_000 });
        }).toPass({ timeout: 180_000, intervals: [3_000] });
        // The details page is the only source for the status. The dashboard row is used only to open the package.
        const statusTerm = this.page.locator('dt').filter({ hasText: new RegExp(`^(${allowed.join('|')})$`) }).first();
        // OneMAC can take longer than the default expect timeout to show the status, so reload and retry if it has not appeared.
        await expect(async () => {
            try {
                await statusTerm.waitFor({ state: 'visible', timeout: 45_000 });
            } catch {
                const shownTerms = await this.page.locator('dt').allTextContents();
                await this.page.reload();
                throw new Error(`Expected status ${allowed.join(' or ')} on ${spaId}; details page showed: ${shownTerms.map((term) => term.trim()).join(', ')}`);
            }
        }).toPass({ timeout: 4 * 60_000, intervals: [5_000] });
        const shown = ((await statusTerm.textContent()) ?? '').trim() as T;
        // The details page keeps loading sections after the status appears, so wait for the activity list before the screenshot.
        await expect(this.page.getByRole('heading', { name: /^Package Activity \(\d+\)/ })).toBeVisible();
        await testInfo.attach(`onemac-details-${spaId}-${shown.replace(/\s+/g, '-')}`, {
            body: await this.page.screenshot({ fullPage: true }),
            contentType: 'image/png',
        });
        return shown;
    }
}
