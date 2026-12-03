const { readFileSync, writeFileSync } = require('node:fs');

// Lanes append to the same companion-letters.json, so a rebase conflicts there. Each SPA has at most one letter,
// so the two sides merge by spaId. Upstream records keep their order, and this run's new records are appended.
function mergeCompanionLetters(upstream, ours) {
    if (upstream.version !== 1 || ours.version !== 1 || upstream.environment !== ours.environment) {
        throw new Error('Companion letter files differ in version or environment.');
    }
    const records = [...upstream.records];
    for (const letter of ours.records) {
        const existing = records.find((candidate) => candidate.spaId === letter.spaId);
        if (!existing) {
            records.push(letter);
        } else if (existing.recordId !== letter.recordId) {
            throw new Error(`${letter.spaId} has companion letter ${existing.recordId} upstream and ${letter.recordId} in this run.`);
        }
    }
    return { ...upstream, records };
}

// Usage: node scripts/ci/merge-companion-letters.cjs <upstream.json> <ours.json> <output.json>
if (require.main === module) {
    const [upstreamPath, oursPath, outputPath] = process.argv.slice(2);
    if (!upstreamPath || !oursPath || !outputPath) {
        console.error('Usage: node scripts/ci/merge-companion-letters.cjs <upstream.json> <ours.json> <output.json>');
        process.exit(2);
    }
    const merged = mergeCompanionLetters(
        JSON.parse(readFileSync(upstreamPath, 'utf8')),
        JSON.parse(readFileSync(oursPath, 'utf8')),
    );
    writeFileSync(outputPath, `${JSON.stringify(merged, null, 2)}\n`);
}

module.exports = { mergeCompanionLetters };
