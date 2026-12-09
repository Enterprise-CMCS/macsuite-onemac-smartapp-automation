import { fileURLToPath } from 'node:url';
import { runSuites } from '../med-spa-suites/lib/run-suite.mjs';

// Edit this list to change the run order. Steps run one at a time and the suite stops at the first failure.
const steps = [
    {
        name: 'OneMAC: create CHIP SPA',
        config: 'playwright.config.ts',
        file: 'tests/onemac/chip-spa/workflow/OneMAC-new-CHIP-SPA.spec.ts',
        args: ['--headed'],
    },
    {
        name: 'SMART: CHIP SPA intake',
        config: 'playwright.config.ts',
        file: 'tests/smart/chip-spa/intake/chip-intake.spec.ts',
        args: ['--headed'],
        role: 'INTAKE_CPOC',
    },
    {
        name: 'OneMAC: CHIP SPA status is Under Review',
        config: 'playwright.config.ts',
        file: 'tests/onemac/chip-spa/status/OneMAC-status-under-review.spec.ts',
        args: ['--headed'],
    },
    {
        name: 'SMART: CHIP SPA - SRT recommends approval',
        config: 'playwright.config.ts',
        file: 'tests/smart/chip-spa/srt/recommend-approval.spec.ts',
        args: ['--headed'],
        role: 'SRT',
    },
    {
        name: 'SMART: CHIP SPA - CPOC recommends approval',
        config: 'playwright.config.ts',
        file: 'tests/smart/chip-spa/cpoc/recommend-approval.spec.ts',
        args: ['--headed'],
        role: 'INTAKE_CPOC',
    },
    {
        name: 'SMART: CHIP SPA - group director concurs',
        config: 'playwright.config.ts',
        file: 'tests/smart/chip-spa/group-director/concur.spec.ts',
        args: ['--headed'],
        role: 'CHIPGROUP',
    },
    {
        name: 'SMART: CHIP SPA - division director approves',
        config: 'playwright.config.ts',
        file: 'tests/smart/chip-spa/division-director/approve.spec.ts',
        args: ['--headed'],
        role: 'CHIPDIV',
    },
    {
        name: 'OneMAC: CHIP SPA - final review is Approved',
        config: 'playwright.config.ts',
        file: 'tests/onemac/chip-spa/status/OneMAC-final-review-approved.spec.ts',
        args: ['--headed'],
    },
];

export const suite = { name: 'CHIP SPA approval suite', spaType: 'chip', steps };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    runSuites([suite], { title: suite.name });
}
