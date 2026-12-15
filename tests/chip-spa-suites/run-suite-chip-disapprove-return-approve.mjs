import { fileURLToPath } from 'node:url';
import { runSuites } from '../med-spa-suites/lib/run-suite.mjs';

// Edit this list to change the run order. Steps run one at a time and the suite stops at the first failure.
// SRT and CPOC recommend disapproval, the SPA waits in Pending - Concurrence, the Group Director returns it to review (back to Pending),
// then SRT and CPOC recommend approval, the Group Director concurs, and the Division Director approves. RAI is kept out of this suite.
// Run with SPA_TYPE=chip. The SMART steps read the newest CHIP record in the store for SPA_STATE.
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
        name: 'SMART: group director returns to review',
        config: 'playwright.config.ts',
        file: 'tests/smart/chip-spa/group-director/return-to-review.spec.ts',
        args: ['--headed'],
        role: 'CHIPGROUP',
    },
    {
        name: 'SMART: SRT recommends approval after return',
        config: 'playwright.config.ts',
        file: 'tests/smart/chip-spa/srt/recommend-approval.spec.ts',
        args: ['--headed'],
        role: 'SRT',
    },
    {
        name: 'SMART: CPOC recommends approval after return',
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
        name: 'SMART: division director approves',
        config: 'playwright.config.ts',
        file: 'tests/smart/chip-spa/division-director/approve.spec.ts',
        args: ['--headed'],
        role: 'CHIPDIV',
    },
];

export const suite = { name: 'CHIP SPA - Review team recommends disapproval, Group Director returns to review, review team recommends approval, Group Director concurs, Division Director approves', spaType: 'chip', steps };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    runSuites([suite], { title: suite.name });
}
