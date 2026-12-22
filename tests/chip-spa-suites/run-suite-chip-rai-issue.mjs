import { fileURLToPath } from 'node:url';
import { runSuites } from '../med-spa-suites/lib/run-suite.mjs';

// Each round: CPOC issues the next RAI in SMART, OneMAC answers it, then SMART shows the SPA back at Pending.
// The issue spec reads the RAI number from the store, so every round issues the next number.
// Change raiRounds to run more or fewer RAIs. Run with SPA_TYPE=chip. The SMART steps read the newest CHIP record in the store for SPA_STATE.
const raiRounds = 2;

const raiRound = (round) => [
    {
        name: `SMART: CPOC issues RAI (round ${round})`,
        config: 'playwright.config.ts',
        file: 'tests/smart/chip-spa/cpoc/chip-rai-issue.spec.ts',
        args: ['--headed'],
        role: 'INTAKE_CPOC',
    },
    {
        name: `OneMAC: responds to RAI (round ${round})`,
        config: 'playwright.config.ts',
        file: 'tests/onemac/chip-spa/workflow/OneMAC-respond-rai.spec.ts',
        args: ['--headed'],
    },
    {
        name: `SMART: SPA returns to Pending after response (round ${round})`,
        config: 'playwright.config.ts',
        file: 'tests/smart/chip-spa/cpoc/chip-rai-response-returns-pending.spec.ts',
        args: ['--headed'],
        role: 'INTAKE_CPOC',
    },
];

const steps = [
    {
        name: 'OneMAC: create SPA',
        config: 'playwright.config.ts',
        file: 'tests/onemac/chip-spa/workflow/OneMAC-new-CHIP-SPA.spec.ts',
        args: ['--headed'],
    },
    {
        name: 'SMART: intake (CPOC only)',
        config: 'playwright.config.ts',
        file: 'tests/smart/chip-spa/intake/rai-setup-intake.spec.ts',
        args: ['--headed'],
        role: 'INTAKE_CPOC',
    },
    {
        name: 'OneMAC: status is Under Review',
        config: 'playwright.config.ts',
        file: 'tests/onemac/chip-spa/status/OneMAC-status-under-review.spec.ts',
        args: ['--headed'],
    },
    ...Array.from({ length: raiRounds }, (_, i) => raiRound(i + 1)).flat(),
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
        name: 'SMART: division director approves',
        config: 'playwright.config.ts',
        file: 'tests/smart/chip-spa/division-director/approve.spec.ts',
        args: ['--headed'],
        role: 'CHIPDIV',
    },
    {
        name: 'OneMAC: status is Approved',
        config: 'playwright.config.ts',
        file: 'tests/onemac/chip-spa/status/OneMAC-final-review-approved.spec.ts',
        args: ['--headed'],
    },
];

export const suite = { name: `CHIP SPA - CPOC issues ${raiRounds} RAI(s), OneMAC responds to each, SPA returns to Pending after each response, then CPOC recommends approval, Group Director concurs, Division Director approves`, spaType: 'chip', steps };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    runSuites([suite], { title: suite.name });
}
