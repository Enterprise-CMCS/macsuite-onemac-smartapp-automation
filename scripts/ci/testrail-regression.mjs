import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { BROWSER_LABELS, postSlackText, readTests } from '../../tests/med-spa-suites/lib/slack.mjs';

// Uploads each lane's JUnit results to TestRail as one run per browser inside a plan, then posts the plan's cumulative totals to Slack.
// Usage: node scripts/ci/testrail-regression.mjs <lanes directory>
// Only the full regression reaches this script, so single-suite runs never add to the metrics.
const RUN_PREFIX = 'Full regression';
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
function mergeJunitFiles(files) {
    const inner = files.map((file) =>
        readFileSync(file, 'utf8')
            .replace(/^[\s\S]*?<testsuites[^>]*>/, '')
            .replace(/<\/testsuites>[\s\S]*$/, ''),
    );
    return `<?xml version="1.0" encoding="UTF-8"?>\n<testsuites>${inner.join('\n')}\n</testsuites>\n`;
}

function uploadLane(lane, laneDirectory, date, ciRun) {
    const junitFiles = readdirSync(laneDirectory)
        .filter((file) => JUNIT_LANE_FILE.test(file))
        .map((file) => path.join(laneDirectory, file));
    const jsonFile = path.join(laneDirectory, 'suite-results.json');
    if (!junitFiles.length || !existsSync(jsonFile)) {
        console.error(`${lane} has no JUnit files or suite-results.json. Nothing was uploaded for it.`);
        return false;
    }

    const { tests } = readTests({ suiteNames: [], jsonFile });
    const browser = tests[0]?.browser ?? 'unknown';
    const label = BROWSER_LABELS[browser] ?? browser;

    mkdirSync('test-results', { recursive: true });
    const mergedFile = path.join('test-results', `testrail-${lane}.xml`);
    writeFileSync(mergedFile, mergeJunitFiles(junitFiles));

    const title = `${RUN_PREFIX} (${label}) - ${date} - CI run ${ciRun}`;
    const result = runTrcli([
        '--yes',
        '--project', config.projectName,
        '--project-id', config.projectId,
        'parse_junit',
        '-f', mergedFile,
        '--title', title,
        '--plan-id', config.planId,
        '--case-matcher', 'name',
        '--case-fields', `custom_test_case_status:${CASE_STATUS_AUTOMATED}`,
        '--case-fields', `custom_test_description:${CASE_DESCRIPTION}`,
    ]);
    if (result.error || result.status !== 0) {
        console.error(`TestRail upload failed for ${lane} (${label}).`);
        return false;
    }
    return true;
}

const passRate = (row) => {
    const decided = row.passed + row.failed;
    return decided ? `${((row.passed / decided) * 100).toFixed(1)}%` : '-';
};

function formatTable(header, rows) {
    const widths = header.map((title, index) => Math.max(title.length, ...rows.map((row) => String(row[index]).length)));
    const line = (cells) => cells.map((cell, index) => String(cell).padEnd(widths[index])).join('  ').trimEnd();
    return [line(header), ...rows.map(line)].join('\n');
}

async function fetchPlan() {
    const token = Buffer.from(`${config.username}:${config.apiKey}`).toString('base64');
    const response = await fetch(`${config.host}/index.php?/api/v2/get_plan/${config.planId}`, {
        headers: { Authorization: `Basic ${token}`, 'Content-Type': 'application/json' },
    });
    if (!response.ok) {
        throw new Error(`TestRail get_plan returned ${response.status}`);
    }
    return response.json();
}

// Totals every full regression run in the plan, grouped by browser label parsed from the run title.
async function buildMetricsMessage() {
    const plan = await fetchPlan();
    const pattern = new RegExp(`^${RUN_PREFIX} \\((\\w+)\\)`);
    const totals = new Map();
    for (const entry of plan.entries ?? []) {
        for (const run of entry.runs ?? []) {
            const match = pattern.exec(run.name ?? '');
            if (!match) continue;
            const row = totals.get(match[1]) ?? { runs: 0, passed: 0, failed: 0, skipped: 0 };
            row.runs += 1;
            row.passed += run.passed_count ?? 0;
            row.failed += run.failed_count ?? 0;
            row.skipped += run.skipped_count ?? 0;
            totals.set(match[1], row);
        }
    }

    const planUrl = `${config.host}/index.php?/plans/view/${config.planId}`;
    if (!totals.size) {
        return `*${RUN_PREFIX}: cumulative TestRail results*\nNo full regression runs in the plan yet.\n<${planUrl}|Open plan>`;
    }

    const header = ['Browser', 'Runs', 'Passed', 'Failed', 'Skipped', 'Pass Rate'];
    const rows = [...totals.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([label, row]) => [label, row.runs, row.passed, row.failed, row.skipped, passRate(row)]);
    const sum = (key) => [...totals.values()].reduce((total, row) => total + row[key], 0);
    const overall = { runs: sum('runs'), passed: sum('passed'), failed: sum('failed'), skipped: sum('skipped') };
    rows.push(['Total', overall.runs, overall.passed, overall.failed, overall.skipped, passRate(overall)]);

    return [
        `*${RUN_PREFIX}: cumulative TestRail results*`,
        '```',
        formatTable(header, rows),
        '```',
        `<${planUrl}|Open plan in TestRail>`,
    ].join('\n');
}

const date = new Date().toISOString().slice(0, 10);
const ciRun = process.env.GITHUB_RUN_ID ?? 'local';
let failed = false;

for (const lane of readdirSync(lanesDirectory).sort()) {
    if (!uploadLane(lane, path.join(lanesDirectory, lane), date, ciRun)) failed = true;
}

try {
    const message = await buildMetricsMessage();
    if (process.env.SLACK_WEBHOOK_URL) {
        postSlackText(message);
    } else {
        console.log(message);
    }
} catch (error) {
    console.error(`Could not build the TestRail metrics. ${error.message}`);
    failed = true;
}

process.exitCode = failed ? 1 : 0;
