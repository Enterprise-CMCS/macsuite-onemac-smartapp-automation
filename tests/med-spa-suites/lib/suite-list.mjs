import { readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const medSpaDirectory = '../../med-spa-suites/';
export const chipSpaDirectory = '../../chip-spa-suites/';

// By default every run-suite-*.mjs file in the given folders that exports `suite` is included, in filename order within each folder.
// New suite files are picked up automatically.
export async function loadSuites(directories = [medSpaDirectory, chipSpaDirectory]) {
    const suites = [];
    for (const relative of directories) {
        const directory = new URL(relative, import.meta.url);
        const suiteFiles = readdirSync(directory)
            .filter((file) => /^run-suite-.*\.mjs$/.test(file))
            .sort();
        for (const file of suiteFiles) {
            const { suite } = await import(pathToFileURL(fileURLToPath(new URL(file, directory))).href);
            // The Slack table uses this short label (for example rai-approve) instead of the full suite name.
            if (suite) suites.push({ ...suite, label: file.replace(/^run-suite-/, '').replace(/\.mjs$/, '') });
        }
    }
    return suites;
}

// SUITE_LANE=<n>/<total> runs only every <total>th suite starting at position n, so parallel CI lanes split the suites between them.
export function selectLane(all) {
    const lane = process.env.SUITE_LANE?.trim();
    if (!lane) return { selected: all, title: 'Total: Med SPA suites' };
    const match = /^(\d+)\/(\d+)$/.exec(lane);
    const number = Number(match?.[1]);
    const total = Number(match?.[2]);
    if (!match || number < 1 || number > total) {
        console.error(`SUITE_LANE must look like 1/2 (lane/total). Got: ${lane}`);
        process.exit(2);
    }
    return { selected: all.filter((_, index) => index % total === number - 1), title: `Regression lane ${number}/${total}` };
}

