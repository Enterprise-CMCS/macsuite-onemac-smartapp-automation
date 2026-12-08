import { readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Every tests/med-spa-suites/run-suite-*.mjs and tests/chip-spa-suites/run-suite-*.mjs file that exports `suite` is included, in filename order within each folder.
// New suite files are picked up automatically.
const suiteDirectories = ['../../med-spa-suites/', '../../chip-spa-suites/'];

export async function loadSuites() {
    const suites = [];
    for (const relative of suiteDirectories) {
        const directory = new URL(relative, import.meta.url);
        const suiteFiles = readdirSync(directory)
            .filter((file) => /^run-suite-.*\.mjs$/.test(file))
            .sort();
        for (const file of suiteFiles) {
            const { suite } = await import(pathToFileURL(fileURLToPath(new URL(file, directory))).href);
            if (suite) suites.push(suite);
        }
    }
    return suites;
}
