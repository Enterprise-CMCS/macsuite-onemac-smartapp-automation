// Summarizes the failed tests in a CI report bundle so a healing run can see each failure without reading the full JSON.
// Usage: node scripts/ci/triage-evidence.mjs <path/to/suite-results.json>
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

const jsonPath = process.argv[2];
if (!jsonPath || !existsSync(jsonPath)) {
    console.error('Usage: node scripts/ci/triage-evidence.mjs <path/to/suite-results.json>');
    process.exit(2);
}

const report = JSON.parse(readFileSync(jsonPath, 'utf8'));
const bundleDir = path.dirname(jsonPath);
const stripAnsi = (text) => text.replace(/\x1b\[[0-9;]*m/g, '');

// Attachment paths in the JSON are from the CI runner, so only the file name is reliable. Look for it under the bundle.
function listFiles(dir, out = new Set()) {
    for (const entry of readdirSync(dir)) {
        const full = path.join(dir, entry);
        if (statSync(full).isDirectory()) listFiles(full, out);
        else out.add(entry);
    }
    return out;
}
const bundleFiles = listFiles(bundleDir);

const failures = [];
function walk(suite, parentTitle = '') {
    for (const spec of suite.specs ?? []) {
        for (const test of spec.tests ?? []) {
            for (const result of test.results ?? []) {
                if (result.status === 'passed' || result.status === 'skipped') continue;
                failures.push({ suite: parentTitle || suite.file || suite.title, spec, result });
            }
        }
    }
    for (const child of suite.suites ?? []) walk(child, parentTitle || suite.file || suite.title);
}
for (const suite of report.suites ?? []) walk(suite);

if (!failures.length) {
    console.log(`No failed tests in ${jsonPath}. Stats: ${JSON.stringify(report.stats ?? {})}`);
    process.exit(0);
}

console.log(`${failures.length} failed test(s) in ${jsonPath}\n`);
for (const { suite, spec, result } of failures) {
    const error = result.errors?.[0]?.message ? stripAnsi(result.errors[0].message) : '(no error message)';
    const lines = error.split('\n').map((line) => line.trim()).filter(Boolean);
    const summary = lines.find((line) => !line.startsWith('Call log')) ?? lines[0];
    const location = lines.find((line) => /^at \S+/.test(line)) ?? lines.find((line) => /\.ts:\d+/.test(line));
    console.log(`- Suite: ${suite}`);
    console.log(`  Spec: ${spec.file}:${spec.line} "${spec.title}"`);
    console.log(`  Status: ${result.status}, attempt ${result.retry ?? 0}, ${result.duration} ms`);
    console.log(`  Error: ${summary}`);
    if (location) console.log(`  Location: ${location}`);
    for (const attachment of result.attachments ?? []) {
        if (!attachment.path) continue;
        const name = path.basename(attachment.path);
        const present = bundleFiles.has(name) ? 'present' : 'MISSING';
        console.log(`  Attachment: ${attachment.name} ${name} (${present})`);
    }
    console.log('');
}
