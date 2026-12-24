---
name: ci-failure-triage
description: "Use when a CI Playwright run failed and the user wants it healed: read the report bundle (suite-results.json, traces, screenshots, error-context), map the failure to its suite step, replay earlier steps on qa_nonprod to reproduce it, and propose a fix for approval. Also use when the user drops a lane-N.zip artifact or asks what to do with CI evidence."
---

# CI Failure Triage

Goal: take a failed CI run, reproduce the failure live, and propose a fix the user approves before any edit. Nothing is committed or pushed.

## 1. Get the evidence

- The user downloads the artifact (for example `lane-1.zip`) from the Actions UI. The GitHub token cannot fetch artifacts (SAML 403/401).
- Unzip to `ci-evidence/<lane>/`. Use `~/Downloads/<lane>.zip` when the user says they saved it there.
- Run the parser:
  `node scripts/ci/triage-evidence.mjs ci-evidence/<lane>/suite-results.json`
  It lists each failed test with the suite name, spec file and line, error, location, and attachments. Attachments marked `MISSING` are not in the bundle.
- Bundles made before the `test-results/suite-reports` upload change have no traces or screenshots. Say so, and go to step 3 for a live replay.
- Each trace is a zip with `trace.trace` and `trace.network`. Find the trace for the failing test by its title and duration, not by a shared locator name. Many tests use the same locator.

## 2. Map the failure to a step

- The suite name in the JSON is the title of the suite in `tests/*-suites/`, and the spec file is the step's `file`. Find the suite file with grep on the spec path.
- Record the step number (1-based) for the failing spec. Earlier steps are the ones that set up the state the spec depends on.
- Run failures from earlier steps first. A later step can fail only because an earlier one left the wrong state.

## 3. Reproduce live

Use the approved boundary only: local states, `qa_nonprod`, headed runs, and mutations allowed for the authorized suite. Ask the user before any mutation outside that boundary.

- Replay the earlier steps with the runner's range option, then the failing step:
  `STEP_TO=<n-1> BROWSER=<browser> SPA_STATE=<state> node tests/<suite-folder>/<suite-runner>.mjs` (sets up state)
  `STEP_FROM=<n> STEP_TO=<n> ...` runs only the failing step against that state.
  Partial replays do not post to Teams.
- Use the Playwright MCP browser for read-only checks of the actual page: take a fresh snapshot, check the real labels, and check roles and accessible names. Do not click save, submit, approve, or disapprove unless the task authorizes it.
- Do not wait on `networkidle` or fixed timeouts.

## 4. Propose a fix

Write the proposal in chat, not a file. Include:

- The failing step, the spec, and the line.
- What the trace or live page shows (the real label, state, or control).
- The root cause: a locator, a timing gap, a data or state problem, or a product change.
- The exact file and edit. Shared locators go in `support/ui/...`. Workflow sequencing stays in the spec.
- The headed CLI command to verify the fix, for example `BROWSER=chromium SPA_STATE=OH SPA_TYPE=med npx playwright test --headed <file>`.

Wait for explicit approval before any edit. A CI failure is not approval.

## 5. Clean up

When healing is finished, delete `ci-evidence/<lane>/` and any copies in `~/Downloads/` that the user asked to remove. Keep `ci-evidence/` out of git (it is in `.gitignore`).

## Reference

- Runner: [run-suite.mjs](/Users/ethandobbs/Documents/macsuite-onemac-smartapp-automation/tests/med-spa-suites/lib/run-suite.mjs). `STEP_FROM` and `STEP_TO` select a range of steps.
- Parser: [triage-evidence.mjs](/Users/ethandobbs/Documents/macsuite-onemac-smartapp-automation/scripts/ci/triage-evidence.mjs).
- CI bundle: [reusable-suite.yml](/Users/ethandobbs/Documents/macsuite-onemac-smartapp-automation/.github/workflows/reusable-suite.yml) uploads `report-bundle/`.
