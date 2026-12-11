import { fileURLToPath } from 'node:url';
import { runSuites } from './lib/run-suite.mjs';

// Full Med SPA flow from creation through final approval, with the companion letter inserted while the SPA is in Pending - Concurrence.
// Run with BROWSER and SPA_STATE set, e.g. BROWSER=chromium SPA_STATE=CA npm run test:companion-letter. Every step uses the same SPA. The companion letter
// steps need a fresh SPA, so a re-run should start from new OneMAC creation.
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
        name: 'SMART: group director creates companion letter',
        config: 'playwright.config.ts',
        file: 'tests/smart/med-spa/group-director/create-companion-letter.spec.ts',
        args: ['--headed'],
        role: 'GROUPDIR',
    },
    {
        name: 'SMART: CPOC works companion letter',
        config: 'playwright.config.ts',
        file: 'tests/smart/med-spa/cpoc/companion-letter-lifecycle.spec.ts',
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

export const suite = { name: 'Med SPA review team and CPOC recommend approval, group director creates companion letter, CPOC works it, group director concurs, division director approves suite', steps };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    runSuites([suite], { title: suite.name });
}
