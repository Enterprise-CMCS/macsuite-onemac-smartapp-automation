import { fileURLToPath } from 'node:url';
import { runSuites } from './lib/run-suite.mjs';

// Edit this list to change the run order. Steps run one at a time and the suite stops at the first failure.
// Runs every step against one SPA_STATE, e.g. SPA_STATE=CO npm run ..., so each step finds the SPA the earlier steps created.
// The first seven steps match run-suite-rai-approve.mjs. The split happens after OneMAC responds, at Pending - Second Clock.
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
        // Super User splits the parent at Pending - Second Clock. The child is cloned with the parent's RAI state.
        name: 'SMART: Super User splits at Pending - Second Clock',
        config: 'playwright.config.ts',
        file: 'tests/smart/med-spa/super/split-spa-pending-second-clock.spec.ts',
        args: ['--headed'],
        role: 'SUPERUSR',
    },
    {
        // Runs for the parent and the child.
        name: 'SMART: SRT validates second clock and recommends approval',
        config: 'playwright.config.ts',
        file: 'tests/smart/med-spa/srt/recommend-rai-approval.spec.ts',
        args: ['--headed'],
        role: 'SRT',
    },
    {
        // Runs for the parent and the child.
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

export const suite = { name: 'Med SPA review team and CPOC recommend RAI, state responds to formal RAI, Super User splits at Pending - Second Clock, review team and CPOC recommend approval, group director concurs, division director approves, final review approved suite', steps };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    runSuites([suite], { title: suite.name });
}
