import { fileURLToPath } from 'node:url';
import { runSuites } from '../med-spa-suites/lib/run-suite.mjs';
import { chipSpaDirectory, loadSuites, selectLane } from '../med-spa-suites/lib/suite-list.mjs';

const suites = await loadSuites([chipSpaDirectory]);

// Each suite runs on its own, and one Teams summary covers all of them.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const { selected, title } = selectLane(suites);
    runSuites(selected, { title: title.replace('Med SPA', 'CHIP SPA') });
}
