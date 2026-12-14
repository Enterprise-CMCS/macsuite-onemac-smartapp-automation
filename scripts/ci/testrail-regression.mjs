import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { BROWSER_LABELS, postSlackText, readTests } from '../../tests/med-spa-suites/lib/slack.mjs';

// Uploads each lane's JUnit results to TestRail as one run per browser inside a plan, then posts the plan's cumulative totals to Slack.
// Usage: node scripts/ci/testrail-regression.mjs <lanes directory>
// Only the full regression reaches this script, so single-suite runs never add to the metrics.
const RUN_PREFIX = 'Full regression';
const TESTRAIL_NAME_MAX_LENGTH = 250;
const CASE_STATUS_AUTOMATED = 7;
const CASE_DESCRIPTION = 'Automated Playwright test from the full regression CI run';
const JUNIT_LANE_FILE = /^junit-.+-\d+\.xml$/;

const lanesDirectory = process.argv[2];
if (!lanesDirectory || !existsSync(lanesDirectory)) {
    console.error('Usage: node scripts/ci/testrail-regression.mjs <lanes directory>');
    process.exit(2);
}

function requireEnv(name) {
    const value = process.env[name]?.trim();
    if (!value) {
        console.error(`${name} is not set. Add it as a repository secret or workflow variable.`);
        process.exit(1);
    }
    return value;
}

const config = {
    host: requireEnv('TESTRAIL_HOST').replace(/\/+$/, '').replace(/^(?!https?:\/\/)/, 'https://'),
    username: requireEnv('TESTRAIL_USERNAME'),
    apiKey: requireEnv('TESTRAIL_API_KEY'),
    projectName: requireEnv('TESTRAIL_PROJECT_NAME'),
    projectId: requireEnv('TESTRAIL_PROJECT_ID'),
    planId: requireEnv('TESTRAIL_PLAN_ID'),
    milestoneId: process.env.TESTRAIL_MILESTONE_ID?.trim(),
};

// trcli reads TR_CLI_* variables. The API key is passed as the password, and it is never printed.
function runTrcli(args) {
    return spawnSync('trcli', args, {
        stdio: 'inherit',
        env: {
            ...process.env,
            TR_CLI_HOST: config.host,
            TR_CLI_USERNAME: config.username,
            TR_CLI_PASSWORD: config.apiKey,
        },
    });
}

// Playwright writes one <testsuites> root per file. Lane files are merged into one root so trcli creates one run.
// trcli treats a repeated section name as a duplicate, so repeats get a numbered suffix, e.g. "spec.ts (2)".
function mergeJunitFiles(files) {
    const seen = new Map();
    const inner = files.map((file) =>
        readFileSync(file, 'utf8')
            .replace(/^[\s\S]*?<testsuites[^>]*>/, '')
            .replace(/<\/testsuites>[\s\S]*$/, '')
            .replace(/<testsuite name="([^"]*)"/g, (_, name) => {
                const count = (seen.get(name) ?? 0) + 1;
                seen.set(name, count);
                return `<testsuite name="${count === 1 ? name : `${name} (${count})`}"`;
            }),
    );
    return `<?xml version="1.0" encoding="UTF-8"?>\n<testsuites>${inner.join('\n')}\n</testsuites>\n`;
}

// Same slug as keyFor in tests/med-spa-suites/lib/run-suite.mjs, which names each suite's JUnit files.
const keyFor = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Each suite is one TestRail run per browser, so the plan shows results per suite like the Suite-Level Metrics table.
function uploadSuite(name, label, laneJunitFiles, date, ciRun) {
    const suiteFiles = laneJunitFiles.filter((file) => new RegExp(`^junit-${keyFor(name)}-\\d+\\.xml$`).test(path.basename(file)));
    if (!suiteFiles.length) {
        console.error(`No JUnit files for ${name}. Nothing was uploaded for it.`);
        return false;
    }

    mkdirSync('test-results', { recursive: true });
    const mergedFile = path.join('test-results', `testrail-${keyFor(name)}-${label.toLowerCase()}.xml`);
    writeFileSync(mergedFile, mergeJunitFiles(suiteFiles));

    // TestRail rejects run names longer than 250 characters, so only the suite name is shortened to fit.
    const titleSuffix = ` (${label}) - ${date} - CI run ${ciRun}`;
    const maxNameLength = TESTRAIL_NAME_MAX_LENGTH - `${RUN_PREFIX}: `.length - titleSuffix.length;
    const shortName = name.length > maxNameLength ? `${name.slice(0, maxNameLength - 3)}...` : name;
    if (shortName !== name) {
        console.log(`Shortened TestRail run name for ${name} to fit the 250-character limit.`);
    }
    const title = `${RUN_PREFIX}: ${shortName}${titleSuffix}`;
    const result = runTrcli([
        '--yes',
        '--project', config.projectName,
        '--project-id', config.projectId,
        'parse_junit',
        '-f', mergedFile,
        '--title', title,
        '--plan-id', config.planId,
        ...(config.milestoneId ? ['--milestone-id', config.milestoneId] : []),
        '--case-matcher', 'name',
        '--case-fields', `custom_test_case_status:${CASE_STATUS_AUTOMATED}`,
        '--case-fields', `custom_test_description:${CASE_DESCRIPTION}`,
    ]);
    if (result.error || result.status !== 0) {
        console.error(`TestRail upload failed for ${name} (${label}).`);
        return false;
    }
    return true;
}

function uploadLane(lane, laneDirectory, date, ciRun) {
    const jsonFile = path.join(laneDirectory, 'suite-results.json');
    if (!existsSync(jsonFile)) {
        console.error(`${lane} has no suite-results.json. Nothing was uploaded for it.`);
        return false;
    }

    // Top-level suite titles are "<suite name>/<spec file>", so the name is everything before the first slash.
    const report = JSON.parse(readFileSync(jsonFile, 'utf8'));
    const suiteNames = [...new Set((report.suites ?? []).map((suite) => suite.title.split('/')[0]))];
    const { tests } = readTests({ suiteNames: [], jsonFile });
    const browser = tests[0]?.browser ?? 'unknown';
    const label = BROWSER_LABELS[browser] ?? browser;

    const laneJunitFiles = readdirSync(laneDirectory)
        .filter((file) => JUNIT_LANE_FILE.test(file))
        .map((file) => path.join(laneDirectory, file));
    let ok = true;
    for (const name of suiteNames) {
        if (!uploadSuite(name, label, laneJunitFiles, date, ciRun)) ok = false;
    }
    return ok;
}

// The milestone rolls up every run CI attaches to it. Without a milestone, link to the plan instead.
const resultsUrl = config.milestoneId
    ? `${config.host}/index.php?/milestones/view/${config.milestoneId}`
    : `${config.host}/index.php?/plans/view/${config.planId}`;

const date = new Date().toISOString().slice(0, 10);
const ciRun = process.env.GITHUB_RUN_ID ?? 'local';
let failed = false;

for (const lane of readdirSync(lanesDirectory).sort()) {
    if (!uploadLane(lane, path.join(lanesDirectory, lane), date, ciRun)) failed = true;
}

const message = `*${RUN_PREFIX}: cumulative TestRail results*\n<${resultsUrl}|Open in TestRail>`;
if (process.env.SLACK_WEBHOOK_URL) {
    postSlackText(message);
} else {
    console.log(message);
}

process.exitCode = failed ? 1 : 0;
