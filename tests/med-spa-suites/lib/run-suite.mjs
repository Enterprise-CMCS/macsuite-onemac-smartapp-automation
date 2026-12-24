import 'dotenv/config';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { sendTeamsSummary } from './teams.mjs';

const blobDir = 'blob-report';
const suiteReportDir = 'test-results/suite-reports';
const junitFile = 'test-results/junit-report.xml';
const jsonFile = 'test-results/suite-results.json';

const blobCount = () => (existsSync(blobDir) ? readdirSync(blobDir).filter((f) => f.endsWith('.zip')).length : 0);

const keyFor = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const BROWSERS = ['chromium', 'msedge', 'firefox'];

// npx is a .cmd file on Windows, which Node can only start through a shell.
const shell = process.platform === 'win32';

// BROWSER has no default. Every step runs on this one Playwright project, so the suite never runs all three browsers.
function requiredBrowser() {
    const browser = process.env.BROWSER?.trim();
    if (!browser) {
        console.error(`BROWSER is required. Set it to one of: ${BROWSERS.join(', ')}. Example: BROWSER=msedge SPA_STATE=VA npm run test:companion-letter`);
        process.exit(2);
    }
    if (!BROWSERS.includes(browser)) {
        console.error(`BROWSER must be one of: ${BROWSERS.join(', ')}. Got: ${browser}`);
        process.exit(2);
    }
    return browser;
}

// STEP_FROM and STEP_TO (1-based, inclusive) run part of each suite, for replaying up to a failure. Step numbers keep their full-suite values.
function stepRange(total) {
    const from = Number(process.env.STEP_FROM ?? 1);
    const to = Number(process.env.STEP_TO ?? total);
    if (!Number.isInteger(from) || !Number.isInteger(to) || from < 1 || to > total || from > to) {
        console.error(`STEP_FROM and STEP_TO must be whole numbers from 1 to ${total}, with STEP_FROM <= STEP_TO. Got: ${process.env.STEP_FROM ?? '1'}..${process.env.STEP_TO ?? total}`);
        process.exit(2);
    }
    return { from, to };
}

// Joins each suite's JSON report into one. Each top-level suite is prefixed with the suite name so the summary can group by it.
function combineReports(parts) {
    const combined = {
        config: {},
        suites: [],
        errors: [],
        stats: { startTime: new Date().toISOString(), duration: 0, expected: 0, unexpected: 0, flaky: 0, skipped: 0 },
    };
    for (const { name, file } of parts) {
        const report = JSON.parse(readFileSync(file, 'utf8'));
        if (!combined.config.projects) combined.config = report.config ?? {};
        for (const suite of report.suites ?? []) {
            suite.file = `${name}/${suite.file}`;
            suite.title = suite.file;
            combined.suites.push(suite);
        }
        combined.errors.push(...(report.errors ?? []));
        for (const key of ['duration', 'expected', 'unexpected', 'flaky', 'skipped']) {
            combined.stats[key] += report.stats?.[key] ?? 0;
        }
    }
    return combined;
}

// Runs each suite's steps in order. A suite stops at its first failed step, and the other suites still run.
// One Teams summary covers all suites, with a section per suite.
export function runSuites(suites, { title = 'Playwright suite' } = {}) {
    const browser = requiredBrowser();

    // Blobs from older runs are removed so they don't end up in the merged report.
    rmSync(blobDir, { recursive: true, force: true });
    rmSync(suiteReportDir, { recursive: true, force: true });
    rmSync(jsonFile, { force: true });
    mkdirSync('test-results', { recursive: true });

    const failedSuites = [];
    const junitCopies = [];
    const keys = [];
    for (const suite of suites) {
        const key = keyFor(suite.name);
        keys.push({ name: suite.name, key });
        console.log(`\n=== ${suite.name} ===`);
        const { from, to } = stepRange(suite.steps.length);
        let failedStep = null;
        const stepResults = [];
        for (const [index, step] of suite.steps.entries()) {
            if (index + 1 < from || index + 1 > to) continue;
            console.log(`\n[${index + 1}/${suite.steps.length}] ${step.name}`);
            rmSync(junitFile, { force: true });
            const blobsBefore = blobCount();
            // The browser comes only from BROWSER. Any --project in a step's args is dropped so it can't override the choice.
            // HEADLESS=1 drops the --headed that the suite definitions add, so the run stays in the background.
            const headless = process.env.HEADLESS === '1';
            const args = step.args.filter((arg) => !arg.startsWith('--project=') && !(headless && arg === '--headed'));
            const result = spawnSync(
                'npx',
                ['playwright', 'test', `--config=${step.config}`, step.file, `--project=${browser}`, ...args],
                {
                    stdio: 'inherit',
                    shell,
                    // Playwright clears the blob folder on every run unless told not to, which would drop earlier steps.
                    env: {
                        ...process.env,
                        // SMART steps pick their Salesforce user from SF_ROLE. Without it, every step falls back to INTAKE.
                        ...(step.role ? { SF_ROLE: step.role } : {}),
                        // Each suite names its SPA type. Without it, a stray SPA_TYPE in the shell would send a suite to the wrong records.
                        SPA_TYPE: suite.spaType ?? 'med',
                        // The html reporter otherwise serves its report and waits for Ctrl+C after a failure, which stops the suite before the summary.
                        PLAYWRIGHT_HTML_OPEN: 'never',
                        SUITE_BLOB: '1',
                        PWTEST_BLOB_DO_NOT_REMOVE: '1',
                        // Zero-padded so the merged report lists steps in order (step-02 sorts before step-10).
                        PLAYWRIGHT_BLOB_OUTPUT_NAME: `${key}-step-${String(index + 1).padStart(2, '0')}.zip`,
                    },
                },
            );
            // The JUnit file is overwritten by every run, so keep each step's content. Playwright clears test-results/ at the start of each run, so copies are written after the last step.
            if (existsSync(junitFile)) {
                junitCopies.push({ name: `${key}-${index + 1}`, content: readFileSync(junitFile, 'utf8') });
            }
            if (blobCount() === blobsBefore) {
                console.warn(`Warning: step ${index + 1} (${step.name}) did not write a report to ${blobDir}/. It will be missing from the merged report.`);
            }
            const passed = result.status === 0;
            stepResults.push({ step, passed });
            // Local runs only. CI logs already show each step's result.
            if (!process.env.CI) console.log(`${passed ? 'PASS' : 'FAIL'} [${index + 1}/${suite.steps.length}] ${step.name}`);
            if (!passed) {
                failedStep = step;
                break;
            }
        }
        if (!process.env.CI) {
            console.log(`\n--- ${suite.name} summary ---`);
            for (const { step, passed } of stepResults) console.log(`${passed ? 'PASS' : 'FAIL'}  ${step.name}`);
            const skipped = to - from + 1 - stepResults.length;
            if (skipped) console.log(`SKIP  ${skipped} step(s) not run after the failure`);
        }
        if (failedStep) {
            failedSuites.push(suite.name);
            console.error(`\n${suite.name} stopped at: ${failedStep.name}`);
        }
    }

    for (const { name, content } of junitCopies) {
        writeFileSync(`test-results/junit-${name}.xml`, content);
    }

    // Each suite is merged on its own, because the same spec can run in more than one suite and a single merge would mix their results.
    const parts = [];
    let mergeFailed = false;
    for (const { name, key } of keys) {
        const dir = `${suiteReportDir}/${key}`;
        mkdirSync(dir, { recursive: true });
        for (const file of readdirSync(blobDir).filter((f) => f.startsWith(`${key}-step-`) && f.endsWith('.zip'))) {
            copyFileSync(`${blobDir}/${file}`, `${dir}/${file}`);
        }
        const file = `${suiteReportDir}/${key}.json`;
        const merge = spawnSync(
            'npx',
            ['playwright', 'merge-reports', '--config=playwright.merge.config.ts', '--reporter=json', dir],
            { stdio: 'inherit', shell, env: { ...process.env, PLAYWRIGHT_JSON_OUTPUT_NAME: file } },
        );
        if (merge.status === 0 && existsSync(file)) {
            parts.push({ name, file });
        } else {
            mergeFailed = true;
            console.error(`\nCould not merge the step reports for ${name}.`);
        }
    }

    // Merge runs even after a failure so the HTML report shows every step that ran. merge-reports takes the blob directory, not individual zip paths.
    // PLAYWRIGHT_HTML_TITLE sets the report title, so the HTML report opens with the suite name.
    const htmlMerge = spawnSync(
        'npx',
        ['playwright', 'merge-reports', '--config=playwright.merge.config.ts', '--reporter=html', blobDir],
        { stdio: 'inherit', shell, env: { ...process.env, PLAYWRIGHT_HTML_TITLE: title } },
    );
    if (htmlMerge.status !== 0) {
        console.error('\nCould not merge the step reports into playwright-report/.');
    }

    if (parts.length) {
        writeFileSync(jsonFile, JSON.stringify(combineReports(parts)));
        // A copy per SPA type keeps a later CHIP run from replacing the Med results that a manual Teams post reads.
        const spaKey = suites.some((suite) => suite.spaType === 'chip') ? 'chip' : 'med';
        copyFileSync(jsonFile, `test-results/suite-results-${spaKey}.json`);
    }
    const suiteNames = keys.map((k) => k.name);
    // Lane runs leave posting to scripts/ci/post-regression-summary.mjs, which sends one message for all lanes.
    // Partial replays are debugging runs, so they don't post to Teams.
    const partialRun = Boolean(process.env.STEP_FROM || process.env.STEP_TO);
    if (!process.env.SUITE_LANE?.trim() && !partialRun) {
        const spaLabel = suites.some((suite) => suite.spaType === 'chip') ? 'CHIP SPA' : 'Med SPA';
        sendTeamsSummary({ suiteNames, jsonFile, spaLabel });
    }

    if (failedSuites.length) {
        console.error(`\nFailed suites: ${failedSuites.join(', ')}`);
        process.exit(1);
    }
    if (mergeFailed || htmlMerge.status !== 0) {
        process.exit(1);
    }

    console.log('\nAll suites passed. Report: playwright-report/index.html');
}
