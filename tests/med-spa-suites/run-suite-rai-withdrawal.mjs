import { fileURLToPath } from 'node:url';
import { runSuites } from './lib/run-suite.mjs';

// Edit this list to change the run order. Steps run one at a time and the suite stops at the first failure.
// Runs every step against one SPA_STATE. Set it once, e.g. SPA_STATE=CO npm run test:rai, so the respond step finds
// the SPA that the earlier steps created and moved to Pending RAI. The OneMAC workflow steps require it (no default).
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
        name: 'SMART: SRT recommends RAI',
        config: 'playwright.config.ts',
        file: 'tests/smart/med-spa/srt/recommend-rai.spec.ts',
        args: ['--headed'],
        role: 'SRT',
    },
    {
        // Records the RAI dates in the local store, which the OneMAC status check reads.
        name: 'SMART: CPOC recommends RAI',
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
        // CPOC enables RAI response withdrawal in SMART so OneMAC can withdraw the formal RAI response.
        name: 'SMART: CPOC enables RAI withdrawal',
        config: 'playwright.config.ts',
        file: 'tests/smart/med-spa/cpoc/enable-rai-withdrawal.spec.ts',
        args: ['--headed'],
        role: 'CPOC',
    },
    {
        // OneMAC withdraws the formal RAI response. Accepts Submitted or Under Review on the dashboard.
        name: 'OneMAC: state withdraws formal RAI response',
        config: 'playwright.config.ts',
        file: 'tests/onemac/med-spa/workflow/OneMAC-withdraw-rai.spec.ts',
        args: ['--headed'],
    },
    {
        name: 'OneMAC: state responds to formal RAI again after withdrawal',
        config: 'playwright.config.ts',
        file: 'tests/onemac/med-spa/workflow/OneMAC-respond-rai.spec.ts',
        args: ['--headed'],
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
        file: 'tests/smart/med-spa/division-director/approve.spec.ts',
        args: ['--headed'],
        role: 'DIVDIR',
    },
    {
        name: 'OneMAC: final review is Approved',
        config: 'playwright.config.ts',
        file: 'tests/onemac/med-spa/status/OneMAC-final-review-approved.spec.ts',
        args: ['--headed'],
    },
];

export const suite = { name: 'Med SPA review team and CPOC recommend RAI, state responds to formal RAI, CPOC enables RAI withdrawal, state withdraws and responds again, review team and CPOC recommend approval, group director concurs, division director approves, final review approved suite', steps };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    runSuites([suite], { title: suite.name });
}
