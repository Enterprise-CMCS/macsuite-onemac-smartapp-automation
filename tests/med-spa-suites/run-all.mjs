import { fileURLToPath } from 'node:url';
import { runSuites } from './lib/run-suite.mjs';
import { loadSuites, medSpaDirectory, selectLane } from './lib/suite-list.mjs';

// Chip suites run from their own job on the SC state, so they are excluded here.
const suites = await loadSuites([medSpaDirectory]);

// Each suite runs on its own, and one Slack message covers all of them.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const { selected, title } = selectLane(suites);
    runSuites(selected, { title });
}
