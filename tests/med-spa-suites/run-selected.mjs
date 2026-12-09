import { fileURLToPath, pathToFileURL } from 'node:url';
import { runSuites } from './lib/run-suite.mjs';
import { medSpaDirectory, selectLane } from './lib/suite-list.mjs';

// Usage: node tests/med-spa-suites/run-selected.mjs run-suite-approval run-suite-disapproval
// Runs only the named suite files. SUITE_LANE splits them across parallel lanes the same way run-all.mjs does.
const directory = new URL(medSpaDirectory, import.meta.url);
const names = process.argv.slice(2);
if (!names.length) {
    console.error('Usage: node tests/med-spa-suites/run-selected.mjs <run-suite-name> [...]');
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
    runSuites(selected, { title });
}
