import { test as base } from '@playwright/test';
import { loginToOnemac } from '../auth/onemac-login';
import { onemacCredentials } from '../config/environment';

export const test = base.extend({
    page: async ({ page }, use) => {
        await loginToOnemac(page, onemacCredentials());
        await use(page);
    },
});
