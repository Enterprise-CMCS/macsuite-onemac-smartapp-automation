import { fileURLToPath } from 'node:url';
import { runSuites } from './lib/run-suite.mjs';

// Edit this list to change the run order. Steps run one at a time and the suite stops at the first failure.
// Runs every step against one SPA_STATE, like the other suites. SRT and CPOC recommend disapproval first, the Group Director
// returns the SPA to review from Pending - Disapproval, then SRT and CPOC recommend RAI, OneMAC responds to the formal RAI,
// SRT and CPOC recommend approval for the RAI response, and the chain runs through the Division Director.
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
        name: 'SMART: group director returns to review',
        config: 'playwright.config.ts',
        file: 'tests/smart/med-spa/group-director/return-to-review.spec.ts',
        args: ['--headed'],
        role: 'GROUPDIR',
    },
    {
        name: 'SMART: SRT recommends RAI after return',
        config: 'playwright.config.ts',
        file: 'tests/smart/med-spa/srt/recommend-rai.spec.ts',
        args: ['--headed'],
        role: 'SRT',
    },
    {
        // Records the RAI dates in the local store, which the OneMAC status check reads.
        name: 'SMART: CPOC recommends RAI after return',
        config: 'playwright.config.ts',
        file: 'tests/smart/med-spa/cpoc/recommend-rai.spec.ts',
        args: ['--headed'],
        role: 'CPOC',
    },
    {
        name: 'OneMAC: status is RAI Issued',
        config: 'playwright.config.ts',
        file: 'tests/onemac/med-spa/status/OneMAC-status-rai-issued.spec.ts',
        args: ['--headed'],
    },
    {
        name: 'OneMAC: state responds to formal RAI',
        config: 'playwright.config.ts',
        file: 'tests/onemac/med-spa/workflow/OneMAC-respond-rai.spec.ts',
        args: ['--headed'],
    },

    {
        // Adds the SRT (SME) to the Review Team with Designate as Consulting SME after the RAI response.
        name: 'SMART: intake assigns SRT (SME)',
        config: 'playwright.config.ts',
        file: 'tests/smart/med-spa/intake/assign-sme.spec.ts',
        args: ['--headed'],
        role: 'INTAKE',
    },
    {
        // Verifies the RAI response in SMART, then SRT records the second clock review.
        name: 'SMART: SRT validates second clock and recommends approval',
        config: 'playwright.config.ts',
        file: 'tests/smart/med-spa/srt/recommend-rai-approval.spec.ts',
        args: ['--headed'],
        role: 'SRT',
    },
    {
        name: 'SMART: SRT (SME) recommends approval',
        config: 'playwright.config.ts',
        file: 'tests/smart/med-spa/srt/sme-recommend-approval.spec.ts',
        args: ['--headed'],
        role: 'SRT_SME',
    },
    {
        name: 'SMART: CPOC recommends approval for RAI response',
        config: 'playwright.config.ts',
        file: 'tests/smart/med-spa/cpoc/recommend-rai-approval.spec.ts',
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
        file: 'tests/smart/med-spa/division-director/approve-after-return.spec.ts',
        args: ['--headed'],
        role: 'DIVDIR',
    },
];

export const suite = { name: 'Med SPA review team and CPOC recommend disapproval, group director returns to review, review team and CPOC recommend RAI, SME and CPOC recommend approval, group director concurs, division director approves suite', steps };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    runSuites([suite], { title: suite.name });
}
