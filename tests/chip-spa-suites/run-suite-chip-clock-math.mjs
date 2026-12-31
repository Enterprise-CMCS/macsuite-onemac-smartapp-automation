import { fileURLToPath } from 'node:url';
import { runSuites } from '../med-spa-suites/lib/run-suite.mjs';

// Clock math for CHIP SPAs. Each spec reserves its own record, so specs in this suite don't depend on the other CHIP suites or on each other.
// Add new clock checks as steps here.
const steps = [
    {
        name: 'SMART: Super User backdates and changes Initial Submission Date',
        config: 'playwright.config.ts',
        file: 'tests/smart/chip-spa/super/initial-submission-date.spec.ts',
        args: ['--headed'],
        role: 'SUPERUSR',
    },
];

export const suite = { name: 'CHIP SPA - Clock math: Initial Submission Date, 90th Day, Days On Clock, Days Remaining', spaType: 'chip', steps };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    runSuites([suite], { title: suite.name });
}
