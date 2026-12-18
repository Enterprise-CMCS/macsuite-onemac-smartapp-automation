import { expect, Page } from '@playwright/test';
import { appUrls } from '../config/urls';

export type OnemacCredentials = {
    username: string;
    password: string;
};

export async function loginToOnemac(page: Page, creds: OnemacCredentials) {
    await page.goto(appUrls.onemac);
    const signIn = page.getByTestId('sign-in-button-d');
    await expect(signIn, 'OneMAC sign-in button did not render; the app may not have loaded').toBeVisible({ timeout: 60_000 });
    await signIn.click();
    await page.getByRole('textbox', { name: 'name@example.com' }).fill(creds.username);
    await page.getByRole('textbox', { name: 'Password' }).fill(creds.password);
    await page.getByRole('button', { name: 'submit' }).click();
    await expect(page.getByRole('link', { name: 'New Submission' })).toBeVisible();
}
