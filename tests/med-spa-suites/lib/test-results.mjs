import { readFileSync } from 'node:fs';

export const BROWSER_LABELS = { chromium: 'Chrome', msedge: 'Edge', firefox: 'Firefox' };
const STATUS_LABELS = { expected: 'passed', unexpected: 'failed', flaky: 'flaky', skipped: 'skipped' };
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
