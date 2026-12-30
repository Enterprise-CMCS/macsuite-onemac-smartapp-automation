import { expect, Locator, Page } from '@playwright/test';

export class SmartNavigation {
    readonly appLauncher: Locator;
    readonly smartApp: Locator;
    readonly spaWaiversList: Locator;

    constructor(private readonly page: Page) {
        this.appLauncher = page.getByRole('button', { name: 'App Launcher' });
        this.smartApp = page.getByRole('option', { name: 'SMART', exact: true });
        this.spaWaiversList = page.getByRole('button', { name: 'SPAs or Waivers List' });
    }

    async openSmartHome(): Promise<void> {
        // "No apps found" also appears on the MACTrack home page, so the check is scoped to the App Launcher dialog.
        const noApps = this.page.getByRole('dialog', { name: 'App Launcher' }).getByText('No apps found', { exact: true });
        const tileOrEmpty = this.smartApp.or(noApps).first();
        await this.appLauncher.click();
        await expect(tileOrEmpty).toBeVisible({ timeout: 30_000 });
        if (await noApps.isVisible()) {
            await this.page.reload();
            await this.appLauncher.click();
            await expect(tileOrEmpty).toBeVisible({ timeout: 30_000 });
        }
        const tileShown = await this.smartApp.waitFor({ state: 'visible', timeout: 15_000 }).then(() => true, () => false);
        if (!tileShown) {
            throw new Error('SMART tile not found in the App Launcher. Check SMART app access for this user in Salesforce.');
        }
        await this.smartApp.click();
        await expect(this.spaWaiversList).toBeVisible();
    }

    // SMART reopens its last tab, so leaving a record needs the Home tab rather than the app launcher.
    async openSmartHomeTab(): Promise<void> {
        await this.page.getByRole('link', { name: 'Home', exact: true }).click();
        await expect(this.spaWaiversList).toBeVisible();
    }
}