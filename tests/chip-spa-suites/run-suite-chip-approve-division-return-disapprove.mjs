import { fileURLToPath } from 'node:url';
import { runSuites } from '../med-spa-suites/lib/run-suite.mjs';

// Edit this list to change the run order. Steps run one at a time and the suite stops at the first failure.
// The Division Director returns the SPA to review from Pending - Approval, then SRT and CPOC recommend disapproval, the Group Director concurs with it, and the Division Director disapproves it (OMO-3516).
const steps = [
    {
        name: 'OneMAC: create SPA',
        config: 'playwright.config.ts',
        file: 'tests/onemac/chip-spa/workflow/OneMAC-new-CHIP-SPA.spec.ts',
        args: ['--headed'],
    },
    {
        name: 'SMART: intake (CPOC)',
        config: 'playwright.config.ts',
        file: 'tests/smart/chip-spa/intake/chip-intake.spec.ts',
        args: ['--headed'],
        role: 'INTAKE_CPOC',
    },
    {
        name: 'OneMAC: status is Under Review',
        config: 'playwright.config.ts',
        file: 'tests/onemac/chip-spa/status/OneMAC-status-under-review.spec.ts',
        args: ['--headed'],
    },
    {
        name: 'SMART: SRT recommends approval',
        config: 'playwright.config.ts',
        file: 'tests/smart/chip-spa/srt/recommend-approval.spec.ts',
        args: ['--headed'],
        role: 'SRT',
    },
    {
        name: 'SMART: CPOC recommends approval',
        config: 'playwright.config.ts',
        file: 'tests/smart/chip-spa/cpoc/recommend-approval.spec.ts',
        args: ['--headed'],
        role: 'INTAKE_CPOC',
    },
    {
        name: 'SMART: group director concurs',
        config: 'playwright.config.ts',
        file: 'tests/smart/chip-spa/group-director/concur.spec.ts',
        args: ['--headed'],
        role: 'CHIPGROUP',
    },
    {
        name: 'SMART: division director returns for review',
        config: 'playwright.config.ts',
        file: 'tests/smart/chip-spa/division-director/return-to-review.spec.ts',
        args: ['--headed'],
        role: 'CHIPDIV',
    },
    {
        name: 'SMART: SRT recommends disapproval',
        config: 'playwright.config.ts',
        file: 'tests/smart/chip-spa/srt/recommend-disapproval.spec.ts',
        args: ['--headed'],
        role: 'SRT',
    },
    {
        name: 'SMART: CPOC recommends disapproval',
        config: 'playwright.config.ts',
        file: 'tests/smart/chip-spa/cpoc/recommend-disapproval.spec.ts',
        args: ['--headed'],
        role: 'INTAKE_CPOC',
    },
    {
        name: 'SMART: group director concurs with disapproval',
        config: 'playwright.config.ts',
        file: 'tests/smart/chip-spa/group-director/concur-disapproval.spec.ts',
        args: ['--headed'],
        role: 'CHIPGROUP',
    },
    {
        name: 'SMART: division director disapproves',
        config: 'playwright.config.ts',
        file: 'tests/smart/chip-spa/division-director/disapprove.spec.ts',
        args: ['--headed'],
        role: 'CHIPDIV',
    },
];

export const suite = { name: 'CHIP SPA review team approves, division director returns for review, review team, group and division director disapprove suite', spaType: 'chip', steps };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    runSuites([suite], { title: suite.name });
}
