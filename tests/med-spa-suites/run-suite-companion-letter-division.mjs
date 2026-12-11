import { fileURLToPath } from 'node:url';
import { runSuites } from './lib/run-suite.mjs';

// Same flow as run-suite-companion-letter.mjs, but the companion letter is created by the Division Director in Pending - Approval, after Group Director concurrence.
// A re-run needs a fresh SPA, so it should start from OneMAC creation.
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
        name: 'SMART: SRT validates subsequent documents',
        config: 'playwright.config.ts',
        file: 'tests/smart/med-spa/srt/subsequent-documents.spec.ts',
        args: ['--headed'],
        role: 'SRT',
    },
    {
        name: 'SMART: SRT recommends approval',
        config: 'playwright.config.ts',
        file: 'tests/smart/med-spa/srt/recommend-approval.spec.ts',
        args: ['--headed'],
        role: 'SRT',
    },
    {
        name: 'SMART: CPOC recommends approval',
        config: 'playwright.config.ts',
        file: 'tests/smart/med-spa/cpoc/recommend-approval.spec.ts',
        args: ['--headed'],
        role: 'CPOC',
    },
    {
        name: 'SMART: group director concurs',
        config: 'playwright.config.ts',
        file: 'tests/smart/med-spa/group-director/concur.spec.ts',
        args: ['--headed'],
        role: 'GROUPDIR',
    },
    {
        name: 'SMART: division director creates companion letter',
        config: 'playwright.config.ts',
        file: 'tests/smart/med-spa/division-director/create-companion-letter.spec.ts',
        args: ['--headed'],
        role: 'DIVDIR',
    },
    {
        name: 'SMART: CPOC works companion letter',
        config: 'playwright.config.ts',
        file: 'tests/smart/med-spa/cpoc/companion-letter-lifecycle.spec.ts',
        args: ['--headed'],
        role: 'CPOC',
    },
    {
        name: 'SMART: division director approves',
        config: 'playwright.config.ts',
        file: 'tests/smart/med-spa/division-director/approve.spec.ts',
        args: ['--headed'],
        role: 'DIVDIR',
    },
    {
        name: 'OneMAC: status is Approved',
        config: 'playwright.config.ts',
        file: 'tests/onemac/med-spa/status/OneMAC-final-review-approved.spec.ts',
        args: ['--headed'],
    },
];

export const suite = { name: 'Med SPA review team and CPOC recommend approval, division director creates companion letter, CPOC works it, group director concurs, division director approves suite', steps };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    runSuites([suite], { title: suite.name });
}
