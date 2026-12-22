import { spawnSync } from 'node:child_process';
import { existsSync, rmSync, writeFileSync } from 'node:fs';
import { BROWSER_LABELS, readTests } from './test-results.mjs';

const curlConfigFile = 'test-results/teams-curl-config.txt';
const MAX_FAILURES_LISTED = 15;

const groupBy = (items, keyOf) => {
    const groups = new Map();
    for (const item of items) {
        const key = keyOf(item);
        groups.set(key, [...(groups.get(key) ?? []), item]);
    }
    return groups;
};

const textBlock = (text, extra = {}) => ({ type: 'TextBlock', text, wrap: true, ...extra });

const tableCell = (text, extra = {}) => ({ type: 'TableCell', items: [textBlock(text, extra)] });

// A single totals table: Env, Browser (always Chrome/Edge), and status counts across all suites.
function totalsTable({ tests, env }) {
    const passed = tests.filter((t) => t.status === 'passed').length;
    const failed = tests.filter((t) => t.status === 'failed').length;
    const skipped = tests.filter((t) => t.status === 'skipped').length;
    const flaky = tests.filter((t) => t.status === 'flaky').length;
    const headers = ['Env', 'Browser', 'Passed', 'Failed', 'Skipped', 'Flaky'];
    const values = [env || '-', 'Chrome/Edge', passed, failed, skipped, flaky].map(String);
    const right = (i) => i >= 2;
    return {
        type: 'Table',
        columns: [{ width: 2 }, { width: 3 }, { width: 1 }, { width: 1 }, { width: 1 }, { width: 1 }],
        firstRowAsHeaders: true,
        showGridLines: true,
        rows: [
            { type: 'TableRow', cells: headers.map((text, i) => tableCell(text, { weight: 'Bolder', horizontalAlignment: right(i) ? 'Right' : 'Left' })) },
            { type: 'TableRow', cells: values.map((text, i) => tableCell(text, { horizontalAlignment: right(i) ? 'Right' : 'Left', color: i === 3 && failed ? 'Attention' : 'Default' })) },
        ],
    };
}

// Builds an Adaptive Card with total suites, one totals row, then failed tests.
export function buildTeamsCard({ suiteNames, suiteNameFor, tests, env, runUrl, spaLabel }) {
    const failed = tests.filter((t) => t.status === 'failed');
    const grouped = groupBy(tests, (t) => suiteNameFor(t.suite));
    const allReported = suiteNames.every((name) => grouped.has(name));
    const allPassed = failed.length === 0 && allReported && tests.every((t) => t.status === 'passed' || t.status === 'skipped');
    const failedSuiteCount = [...grouped.values()].filter((suiteTests) => suiteTests.some((t) => t.status === 'failed')).length;
    const passedSuiteCount = grouped.size - failedSuiteCount;
    const body = [
        textBlock('OneMac-SmartApp Test Automation Results', { size: 'ExtraLarge', weight: 'Bolder', wrap: true }),
        textBlock(`${allPassed ? '✅' : '❌'} Total ${spaLabel} Suites: ${grouped.size}`, { size: 'Large', wrap: true }),
        textBlock(`PASS: ${passedSuiteCount}  FAIL: ${failedSuiteCount}`, { spacing: 'Small', wrap: true }),
        totalsTable({ tests, env }),
    ];

    if (failed.length) {
        body.push(textBlock('**Failed tests**', { separator: true }));
        const listed = failed.slice(0, MAX_FAILURES_LISTED);
        const failedBySuite = groupBy(listed, (t) => suiteNameFor(t.suite));
        for (const [suite, suiteFailures] of failedBySuite) {
            body.push(textBlock(`**${suite}**`, { spacing: 'Small' }));
            for (const test of suiteFailures) {
                body.push(textBlock(`• ${test.name} (${BROWSER_LABELS[test.browser] ?? test.browser})`, { spacing: 'Small' }));
                if (test.detail) body.push(textBlock(test.detail, { isSubtle: true, spacing: 'None' }));
            }
        }
        if (failed.length > MAX_FAILURES_LISTED) {
            body.push(textBlock(`…and ${failed.length - MAX_FAILURES_LISTED} more`, { isSubtle: true }));
        }
    }

    const actions = runUrl ? [{ type: 'Action.OpenUrl', title: 'View run', url: runUrl }] : [];
    return {
        type: 'AdaptiveCard',
        $schema: 'http://adaptivecards.io/schemas/adaptive-card.json',
        version: '1.5',
        msteams: { width: 'Full' },
        body,
        actions,
    };
}

// Posts the summary to the Teams channel webhook (a Power Automate Workflows URL, which needs an Adaptive Card).
// Runs only in CI and is skipped when TEAMS_WEBHOOK_URL is missing. Failures are logged, not thrown.
export function sendTeamsSummary({ suiteNames, jsonFile, spaLabel = 'Med SPA' }) {
    if (process.env.CI !== 'true') {
        console.warn('\nNot running in CI. Skipping the Teams summary.');
        return;
    }
    const webhookUrl = process.env.TEAMS_WEBHOOK_URL;
    if (!webhookUrl) {
        console.warn('\nTEAMS_WEBHOOK_URL is not set. Skipping the Teams summary.');
        return;
    }
    if (!existsSync(jsonFile)) {
        console.warn(`\nNo ${jsonFile} was written. Skipping the Teams summary.`);
        return;
    }
    const { tests, suiteNameFor } = readTests({ suiteNames, jsonFile });
    const { GITHUB_SERVER_URL, GITHUB_REPOSITORY, GITHUB_RUN_ID } = process.env;
    const runUrl = GITHUB_SERVER_URL && GITHUB_REPOSITORY && GITHUB_RUN_ID
        ? `${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}`
        : undefined;
    const card = buildTeamsCard({
        suiteNames,
        suiteNameFor,
        tests,
        env: process.env.TEST_ENV,
        runUrl,
        spaLabel,
    });
    const payload = {
        type: 'message',
        attachments: [{ contentType: 'application/vnd.microsoft.card.adaptive', contentUrl: null, content: card }],
    };
    try {
        writeFileSync(curlConfigFile, `url = "${webhookUrl}"\nheader = "Content-Type: application/json"\n`, { mode: 0o600 });
        const send = spawnSync(
            'curl',
            ['--silent', '--show-error', '--fail', '--config', curlConfigFile, '--data-binary', '@-'],
            { input: JSON.stringify(payload), encoding: 'utf8' },
        );
        if (send.status !== 0) {
            console.error(`\nCould not send the Teams summary. ${send.stderr}`);
        }
    } finally {
        rmSync(curlConfigFile, { force: true });
    }
}
