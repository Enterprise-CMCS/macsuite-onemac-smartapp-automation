import 'dotenv/config';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const curlConfigFile = 'test-results/slack-curl-config.txt';
export const BROWSER_LABELS = { chromium: 'Chrome', msedge: 'Edge', firefox: 'Firefox' };
const STATUS_LABELS = { expected: 'passed', unexpected: 'failed', flaky: 'flaky', skipped: 'skipped' };
const MAX_FAILURES_LISTED = 15;
const DETAIL_MAX_LENGTH = 150;
const ANSI_PATTERN = /\u001b\[[0-9;]*m/g;

// Returns the first step (deepest first) that carries an error, so the summary names the action that failed.
function findErrorStep(steps = []) {
    for (const step of steps) {
        const nested = findErrorStep(step.steps);
        if (nested) return nested;
        if (step.error) return step;
    }
    return undefined;
}

// Returns "Step: <title> → <first line of the error>" for the last failed attempt, or undefined if there is none.
function failureDetail(test) {
    const result = [...(test.results ?? [])].reverse().find((r) => r.status !== 'passed' && r.status !== 'skipped');
    if (!result) return undefined;
    const step = findErrorStep(result.steps);
    const message = step?.error?.message ?? result.error?.message ?? '';
    const firstLine = message.replace(ANSI_PATTERN, '').split('\n').map((line) => line.trim()).find(Boolean);
    const text = [step?.title && `Step: ${step.title}`, firstLine].filter(Boolean).join(' → ');
    if (!text) return undefined;
    return text.length > DETAIL_MAX_LENGTH ? `${text.slice(0, DETAIL_MAX_LENGTH - 1)}…` : text;
}

// Collects each test's final status from a Playwright JSON suite tree, tagged with its browser project.
function collectTests(suite, tests = []) {
    for (const child of suite.suites ?? []) collectTests(child, tests);
    for (const spec of suite.specs ?? []) {
        for (const test of spec.tests ?? []) {
            tests.push({
                name: spec.title,
                browser: test.projectName ?? 'unknown',
                status: STATUS_LABELS[test.status] ?? test.status,
                detail: test.status === 'unexpected' ? failureDetail(test) : undefined,
            });
        }
    }
    return tests;
}

// Slack can collapse ordinary leading spaces, so indented lines use non-breaking spaces.
const INDENT = '\u00A0\u00A0\u00A0\u00A0';
const STATUS_ORDER = ['passed', 'failed', 'skipped', 'flaky'];

const countStatuses = (tests) => {
    const counts = Object.fromEntries(STATUS_ORDER.map((status) => [status, 0]));
    for (const test of tests) counts[test.status] = (counts[test.status] ?? 0) + 1;
    return counts;
};

const groupBy = (items, keyOf) => {
    const groups = new Map();
    for (const item of items) {
        const key = keyOf(item);
        groups.set(key, [...(groups.get(key) ?? []), item]);
    }
    return groups;
};

const LABEL_MAX_LENGTH = 60;

// Single-suite runs have no file label, so the full name is cut to a fixed length.
const labelFor = (suite, suiteLabels) =>
    suiteLabels?.[suite] ?? (suite.length > LABEL_MAX_LENGTH ? `${suite.slice(0, LABEL_MAX_LENGTH - 1)}…` : suite);

// The headline names the SPA. Two plain lines follow: the environment and browsers, then the totals across all suites.
// Failed test names and first error lines follow only when something fails.
// Sent as plain text only, so there is no bold markup: this webhook shows asterisks literally.
function buildMessage({ suiteNames, suiteNameFor, tests, env, spaLabel }) {
    const grouped = groupBy(tests, (test) => suiteNameFor(test.suite));
    const allReported = suiteNames.every((name) => grouped.has(name));
    const allPassed = allReported && tests.every((test) => test.status === 'passed' || test.status === 'skipped');
    const sections = [`${allPassed ? '✅' : '❌'} Total ${spaLabel} Suites: ${grouped.size}`];

    const counts = countStatuses(tests);
    const browsers = [...new Set(tests.map((test) => BROWSER_LABELS[test.browser] ?? test.browser))].join('/') || '-';
    sections.push(
        `Env: ${env || '-'} · Browser: ${browsers}\nPassed: ${counts.passed} · Failed: ${counts.failed} · Skipped: ${counts.skipped} · Flaky: ${counts.flaky}`,
    );

    const flaky = tests.filter((test) => test.status === 'flaky').length;
    if (flaky) sections.push(`⚠️ ${flaky} flaky test${flaky === 1 ? '' : 's'} passed on retry`);

    const failed = tests.filter((test) => test.status === 'failed');
    if (failed.length) {
        const failedLines = failed.slice(0, MAX_FAILURES_LISTED).flatMap((test) => [
            `${INDENT}• ${test.name} (${BROWSER_LABELS[test.browser] ?? test.browser})`,
            ...(test.detail ? [`${INDENT}${INDENT}${test.detail}`] : []),
        ]);
        if (failed.length > MAX_FAILURES_LISTED) {
            failedLines.push(`${INDENT}…and ${failed.length - MAX_FAILURES_LISTED} more`);
        }
        sections.push(['Failed tests', ...failedLines].join('\n'));
    }

    const { GITHUB_SERVER_URL, GITHUB_REPOSITORY, GITHUB_RUN_ID } = process.env;
    if (GITHUB_SERVER_URL && GITHUB_REPOSITORY && GITHUB_RUN_ID) {
        const runUrl = `${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}`;
        sections.push(`View Run: ${runUrl}`);
    }
    return sections.join('\n\n');
}

// Reads the Playwright JSON report into one entry per test. suiteNameFor maps each test to its suite name.
// A single CI suite covers the whole report, so its name labels every test. With several suites, each step file is
// prefixed with its suite name (see combineReports), so tests group under that suite instead of one line per step.
export function readTests({ suiteNames, jsonFile }) {
    const report = JSON.parse(readFileSync(jsonFile, 'utf8'));
    const tests = (report.suites ?? []).flatMap((suite) =>
        collectTests(suite).map((test) => ({ ...test, suite: suite.title || 'Tests' })),
    );
    const suiteNameFor = (fileTitle) =>
        suiteNames.length === 1 ? suiteNames[0] : (suiteNames.find((name) => fileTitle.startsWith(`${name}/`)) ?? fileTitle);
    return { tests, suiteNameFor };
}

// Sends one plain-text message to the Slack workflow webhook. The URL is kept in a temporary curl config and removed afterward.
export function postSlackText(text) {
    const webhookUrl = process.env.SLACK_WEBHOOK_URL;
    try {
        writeFileSync(curlConfigFile, `url = "${webhookUrl}"\nheader = "Content-Type: application/json"\n`, { mode: 0o600 });
        const send = spawnSync(
            'curl',
            ['--silent', '--show-error', '--fail', '--config', curlConfigFile, '--data-binary', '@-'],
            { input: JSON.stringify({ text }), encoding: 'utf8' },
        );
        if (send.status !== 0) {
            console.error(`\nCould not send the Slack summary. ${send.stderr}`);
        }
    } finally {
        rmSync(curlConfigFile, { force: true });
    }
}

// suiteNames lists the suites in run order. suiteLabels maps a suite name to its short table label. jsonFile is the Playwright JSON report for the run.
export function sendSlackSummary({ suiteNames, jsonFile, spaLabel = 'Med SPA', suiteLabels }) {
    // GitHub Actions sets CI=true. Local runs skip Slack even when SLACK_WEBHOOK_URL is in .env.
    if (process.env.CI !== 'true') {
        console.warn('\nNot running in CI. Skipping the Slack summary.');
        return;
    }
    const webhookUrl = process.env.SLACK_WEBHOOK_URL;
    if (!webhookUrl) {
        console.warn('\nSLACK_WEBHOOK_URL is not set. Skipping the Slack summary.');
        return;
    }
    if (!existsSync(jsonFile)) {
        console.warn(`\nNo ${jsonFile} was written. Skipping the Slack summary.`);
        return;
    }
    const { tests, suiteNameFor } = readTests({ suiteNames, jsonFile });
    const text = buildMessage({ suiteNames, suiteNameFor, tests, env: process.env.TEST_ENV, spaLabel });
    postSlackText(text);
}
