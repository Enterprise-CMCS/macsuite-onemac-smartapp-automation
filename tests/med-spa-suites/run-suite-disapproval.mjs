import { fileURLToPath } from 'node:url';
import { runSuites } from './lib/run-suite.mjs';

// Edit this list to change the run order. Steps run one at a time and the suite stops at the first failure.
// Runs every step against one SPA_STATE, like the other suites. Disapproval skips concurrence, so the Group Director
// decides on the Adjudication row after SRT and CPOC both recommend disapproval.
const steps = [
    {
        name: 'OneMAC: create SPA',
        config: 'playwright.config.ts',
        file: 'tests/onemac/med-spa/workflow/OneMAC-new-SPA.spec.ts',
        args: ['--headed'],
    },
    {
        name: 'SMART: intake',
        config: 'playwright.config.ts',
        file: 'tests/smart/med-spa/intake/intake.spec.ts',
        args: ['--headed'],
        role: 'INTAKE',
    },
    {
        name: 'OneMAC: status is Under Review',
        config: 'playwright.config.ts',
        file: 'tests/onemac/med-spa/status/OneMAC-status-under-review.spec.ts',
        args: ['--headed'],
    },
    {
        name: 'SMART: SRT recommends disapproval',
        config: 'playwright.config.ts',
        file: 'tests/smart/med-spa/srt/recommend-disapproval.spec.ts',
        args: ['--headed'],
        role: 'SRT',
    },
    {
        name: 'SMART: CPOC recommends disapproval',
        config: 'playwright.config.ts',
        file: 'tests/smart/med-spa/cpoc/recommend-disapproval.spec.ts',
        args: ['--headed'],
        role: 'CPOC',
    },
    {
        name: 'SMART: group director disapproves',
        config: 'playwright.config.ts',
        file: 'tests/smart/med-spa/group-director/disapprove.spec.ts',
        args: ['--headed'],
        role: 'GROUPDIR',
    },
];

export const suite = { name: 'Med SPA review team and CPOC recommend disapproval, group director disapproves suite', steps };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    runSuites([suite], { title: suite.name });
}
