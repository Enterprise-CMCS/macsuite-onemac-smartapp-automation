# CHIP SPA Intake Test Plan (SMART)

Status: draft for review. No specs have been written.

Source: [chip-spa-requirements.md](./chip-spa-requirements.md)

## Scope

- **Role:** `SF_ROLE=INTAKE_CPOC`. This role is new and must be added to `smartRoles` in `support/config/environment.ts`.
- **Flow:** Intake of a CHIP SPA created in OneMAC, from Intake Needed to Pending.
- **Starting state:** one CHIP SPA at **Intake Needed**, created in OneMAC. The SPA ID is supplied by the user (`SPA_ID`). It must be a nonproduction record.
- **Type:** the intake run sets Type to Application/Enroll with the Continuous Eligibility subtype. Both were confirmed in the live Type editor (OMO-2333), since the requirements attachment is not in the repo.
- **Out of scope:** RAI, clock pause and resume, withdrawal, split, Concurrence, and adjudication. Each needs its own plan.

## Environment prerequisites

- `.env` needs `SF_INTAKE_CPOC_USERNAME`, `SF_INTAKE_CPOC_PASSWORD`, and `SF_INTAKE_CPOC_TOTP_SECRET`. These are the names the role helper expects. Values are never written to the repo or chat.

## Authorization

Read-only steps need no approval. Steps marked **Mutating** change the record and need task-specific approval for the named SPA ID before they run live.

| Scenario | Mutating |
|---|---|
| 1. Intake Needed record shows required CHIP data | No |
| 2. Initial Submission Date and 90th Day rules | Yes, only when a valid date is saved |
| 3. Priority Code default and rationale | Yes, only when a change is saved |
| 4. Assign CPOC, SRT, and SME | Yes |
| 5. Intake Complete blocked until CPOC and SRT are assigned | Yes, for the CPOC assignment; the blocked Intake Complete attempt is not saved |
| 6. Intake Complete moves the SPA to Pending | Yes |
| 7. Field History records intake changes | No |
| 8. Post-intake record is read-only for intake fields | No |

## Scenarios

### 1. Intake Needed record shows required CHIP data

**Depends on:** starting state above.

1. Sign in as INTAKE_CPOC and search for the SPA ID.
   - Expected: the record opens on the Details tab.
2. Read the Status, ID, State, Initial Submission Date, Authority, and Source System.
   - Expected: Status is **Intake Needed**. The ID state prefix matches the State field. Source System is not MACPro (OMO-1491).
3. Read the 90th Day and Days on Clock fields.
   - Expected: 90th Day is Initial Submission Date + 90, rolled to the next business day if it falls on a weekend or federal holiday (OMO-1533, OMO-3602).

### 2. Initial Submission Date and 90th Day rules

**Depends on:** scenario 1.

1. Enter a future date as the Initial Submission Date and save.
   - Expected: save is rejected with a validation message. The stored date is unchanged (OMO-3567, OMO-3572).
2. Enter a valid past or current date and save.
   - Expected: 90th Day recalculates to the value from the business-day rule. Use `support/data/business-days.ts` to compute the expected date.
3. Check the submission time rule for a date submitted at or after 5 PM ET.
   - Expected: the effective date is the next business day (OMO-1491, OMO-2692). OMO-2692 is marked `[confirm business rule]`, so confirm this with the user before asserting it.

Mutating: step 2 saves a date.

### 3. Priority Code default and rationale

**Depends on:** scenario 1.

1. Read Priority Code on a new Intake Needed record.
   - Expected: default is **P2** (OMO-3228 is Canceled, so confirm live).
2. Set Priority Code to None and leave the page without saving.
   - Expected: a warning appears: "CPOC must set Priority Code by Day 10."
3. Change Priority Code to P1 and save without a rationale.
   - Expected: save is blocked until a rationale is entered (OMO-2520).
4. Enter a rationale and save.
   - Expected: saved. A second change requires a new rationale.

Mutating: step 4 saves a change.

### 4. Add an SRT

**Depends on:** scenario 1. Scenario 4 adds only the SRT. The CPOC assignment (IntakeCPOCAUTO SMART) is added in scenario 5.

1. Open the Review tab, search the SRT by name or email, and select the row.
   - Expected: the row is selected and the Assign button is enabled (OMO-1492).
2. Enter an assignment note and click Assign, then Save Assignments.
   - Expected: the SRT appears in the Submission Review Team table with the note. The control reads Add/Remove SRT (OMO-3518).

Mutating: step 2 saves an assignment.

### 5. Intake Complete blocked until CPOC and SRT are assigned

**Depends on:** scenario 4 (SRT assigned). For CHIP, intake acts as CPOC, so the INTAKE_CPOC user must also be assigned as the CPOC.

1. Open the Intake Complete control before IntakeCPOCAUTO SMART is assigned as CPOC.
   - Expected: the Review tab shows "Intake Complete is required to move submission forward." Verified live on CA-26-0086-QA40 and QA39. The "Edit Intake Complete" button is present in the Intake section (it renders after the section is collapsed and reopened), so do not treat it as a gate. The warning stays after a CPOC alone and after CPOC plus SRT (verified in a run on QA41). It clears only when Intake Complete is saved. Requiring both a CPOC and an SRT before Intake Complete is a business rule, not a system-enforced one: anyone can be added as a reviewer, and the app does not reject the save. The spec checks the warning only and does not test a blocked save. OMO-1492 does not state the rule.
2. Cancel the change.
   - Expected: status stays Intake Needed.
3. Assign IntakeCPOCAUTO SMART as the CPOC, with an assignment note, and save.
   - Expected: IntakeCPOCAUTO SMART appears as the assigned CPOC, and the regular SRT from scenario 4 is still listed.
4. Open the Intake Complete control again.
   - Expected: Intake Complete can now be ticked and saved.

Mutating: step 3 saves the CPOC assignment. Steps 1–2 are not saved.

### 6. Intake Complete moves the SPA to Pending

**Depends on:** scenarios 4 and 5 complete.

1. Tick Intake Complete and save.
   - Expected: status is **Pending**, not Pending - First Clock (OMO-3549, OMO-3465).
2. Read Intake Complete Date and Intake Completed By.
   - Expected: date is today. Completed By is INTAKE_CPOC (OMO-1491).
3. Check the progress bar.
   - Expected: Intake Needed, then Pending. OMO-3763 reports the bar may not update through later transitions, so confirm the state reached here.

Mutating: step 1 saves the intake change.

### 7. Field History records intake changes

**Depends on:** scenario 6.

1. Open Field History.
   - Expected: entries exist for the Initial Submission Date, Priority Code, assignments, and Intake Complete changes, with user and time.
   - Expected for the parent only: OneMAC creation entry is present (OMO-1491).

Not mutating.

### 8. Post-intake record is read-only for intake fields

**Depends on:** scenario 6.

1. Open the Details tab and find the Intake section.
   - Expected: the Intake fields are read-only (OMO-3460).
2. Check that Status is Pending.
   - Expected: Status is Pending.

Not mutating.

## Excluded or unresolved requirements

- **OMO-2692:** the 5 PM business rule is marked `[confirm business rule]`. Deferred: it can only be checked live after 5 PM ET, so it is not asserted yet. Scenario 2 step 3 stays out of the spec until then.
- **OMO-3228, OMO-3229:** Canceled. Do not assert default Priority or Type list behavior from them without live confirmation.
- **OMO-3376, OMO-3547, OMO-3872, OMO-3889:** To Do. Do not automate yet.
- **OMO-3653, OMO-3544:** On Hold.
- **OMO-2333:** the Type/Subtype list is in an attachment not in the repo. Pick values live (decided).

## Hand-off

- Spec: [chip-intake.spec.ts](../tests/smart/chip-spa/intake/chip-intake.spec.ts) is rewritten from this plan. It uses `SF_ROLE=INTAKE_CPOC`, sets Type to Application/Enroll with Continuous Eligibility, expects status Pending, and passes `pendingStatus: 'Pending'` to Field History.
- Validated: a live run passed on CA-26-0086-QA38 (a fresh CHIP record). Run with `SPA_TYPE=chip SPA_STATE=CA SPA_ID=<id> SF_ROLE=INTAKE_CPOC`. Each run needs a fresh record at Intake Needed.
- Deferred: the 5 PM rule (scenario 2 step 3) and any check that depends on the time of day.
