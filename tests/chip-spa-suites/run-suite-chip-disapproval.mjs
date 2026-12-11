import { fileURLToPath } from 'node:url';
import { runSuites } from '../med-spa-suites/lib/run-suite.mjs';

// Edit this list to change the run order. Steps run one at a time and the suite stops at the first failure.
// CHIP disapproval routes through concurrence (OMO-3516): SRT and CPOC recommend disapproval, the Group Director
// concurs, then the Division Director disapproves on the Adjudication row.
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

export const suite = { name: 'CHIP SPA review team and CPOC recommend disapproval, group director concurs, division director disapproves suite', spaType: 'chip', steps };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    runSuites([suite], { title: suite.name });
}
