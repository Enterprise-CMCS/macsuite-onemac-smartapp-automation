import { spawnSync } from 'node:child_process';
import { existsSync, rmSync, writeFileSync } from 'node:fs';
import { BROWSER_LABELS, readTests } from './slack.mjs';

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

// Two columns keep the suite name on one line: the name stretches and the counts take only the space they need.
function suiteRow({ suite, suiteTests, env }) {
    if (!suiteTests.length) {
        return {
            type: 'Container',
            separator: true,
            items: [
                textBlock(`❌ **${suite}**`, { weight: 'Bolder' }),
                textBlock('No results recorded', { isSubtle: true, spacing: 'None', color: 'Attention' }),
            ],
        };
    }
    const passed = suiteTests.filter((t) => t.status === 'passed').length;
    const failed = suiteTests.filter((t) => t.status === 'failed').length;
    const skipped = suiteTests.filter((t) => t.status === 'skipped').length;
    const browserLines = [...groupBy(suiteTests, (t) => t.browser).keys()].map(
        (browser) => `${env ? `Environment: ${env}   ` : ''}Browser: ${BROWSER_LABELS[browser] ?? browser}`,
    );
    const counts = [`${passed} passed`, `${failed} failed`, skipped && `${skipped} skipped`].filter(Boolean).join(', ');
    return {
        type: 'Container',
        separator: true,
        items: [
            {
                type: 'ColumnSet',
                columns: [
                    {
                        type: 'Column',
                        width: 'stretch',
                        items: [
                            textBlock(`${failed ? '❌' : '✓'} **${suite}**`, { weight: 'Bolder' }),
                            ...browserLines.map((line) => textBlock(line, { isSubtle: true, spacing: 'None' })),
                        ],
                    },
                    {
                        type: 'Column',
                        width: 'auto',
                        items: [textBlock(counts, { horizontalAlignment: 'Right', color: failed ? 'Attention' : 'Good' })],
                    },
                ],
            },
        ],
    };
}

// Builds an Adaptive Card that matches the Slack summary: total suites, one row per suite, then failed tests.
export function buildTeamsCard({ suiteCount, suiteNames, suiteNameFor, tests, env, runUrl, spaLabel }) {
    const failed = tests.filter((t) => t.status === 'failed');
    const grouped = groupBy(tests, (t) => suiteNameFor(t.suite));
    const allReported = suiteNames.every((name) => grouped.has(name));
    const allPassed = failed.length === 0 && allReported && tests.every((t) => t.status === 'passed' || t.status === 'skipped');
    const body = [
        textBlock(
            `${allPassed ? '✅' : '❌'} Total ${spaLabel} suites ran: ${suiteCount} suite${suiteCount === 1 ? '' : 's'}`,
            { size: 'Large', weight: 'Bolder', wrap: true },
        ),
    ];

    for (const suite of new Set([...suiteNames, ...grouped.keys()])) {
        body.push(suiteRow({ suite, suiteTests: grouped.get(suite) ?? [], env }));
    }

    if (failed.length) {
        body.push(textBlock('**Failed tests**', { separator: true }));
        for (const test of failed.slice(0, MAX_FAILURES_LISTED)) {
            body.push(textBlock(`• ${test.name} (${BROWSER_LABELS[test.browser] ?? test.browser})`, { spacing: 'Small' }));
            if (test.detail) body.push(textBlock(test.detail, { isSubtle: true, spacing: 'None' }));
        }
        if (failed.length > MAX_FAILURES_LISTED) {
            body.push(textBlock(`…and ${failed.length - MAX_FAILURES_LISTED} more`, { isSubtle: true }));
        }
    }

    const actions = failed.length && runUrl ? [{ type: 'Action.OpenUrl', title: 'View failed run', url: runUrl }] : [];
    return {
        type: 'AdaptiveCard',
        $schema: 'http://adaptivecards.io/schemas/adaptive-card.json',
        version: '1.4',
        msteams: { width: 'Full' },
        body,
        actions,
    };
}

// Posts the summary to the Teams channel webhook (a Power Automate Workflows URL, which needs an Adaptive Card).
// Gated like the Slack summary: CI only, and skipped when TEAMS_WEBHOOK_URL is missing. Failures are logged, not thrown.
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
        suiteCount: suiteNames.length,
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
