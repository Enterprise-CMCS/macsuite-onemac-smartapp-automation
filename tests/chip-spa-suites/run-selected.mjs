import { fileURLToPath, pathToFileURL } from 'node:url';
import { runSuites } from '../med-spa-suites/lib/run-suite.mjs';
import { selectLane } from '../med-spa-suites/lib/suite-list.mjs';

// Usage: node tests/chip-spa-suites/run-selected.mjs run-suite-chip-approval run-suite-chip-disapproval
// Runs only the named CHIP suite files. SUITE_LANE splits them across parallel lanes the same way run-selected.mjs does for med.
const directory = new URL('./', import.meta.url);
const names = process.argv.slice(2);
if (!names.length) {
    console.error('Usage: node tests/chip-spa-suites/run-selected.mjs <run-suite-name> [...]');
    process.exit(2);
}

const suites = [];
for (const name of names) {
    if (!/^run-suite-[a-z0-9-]+$/.test(name)) {
        console.error(`Unknown suite name: ${name}`);
        process.exit(2);
    }
    const { suite } = await import(pathToFileURL(fileURLToPath(new URL(`${name}.mjs`, directory))).href);
    if (!suite) {
        console.error(`${name}.mjs does not export a suite`);
        process.exit(2);
    }
    suites.push(suite);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const { selected, title } = selectLane(suites);
    runSuites(selected, { title: title.replace('Med SPA', 'CHIP SPA') });
}
