# CHIP SPA Jira requirements (OMO)

## OMO-1491: CHIP | Intake | 1.1 Create new submission (Implementing)

### OMO-1396: Reuse Medicaid SPA Framework as Baseline for CHIP SPA Creation (Test Passed)

**Acceptance criteria:**

* System enables creation of a CHIP SPA by cloning the Medicaid SPA form structure
 * All existing Medicaid SPA fields, sections, and layouts are copied as the baseline
 * Medicaid SPA workflows (e.g., submission, review, clock behavior) are duplicated for CHIP SPA
 * Cloned CHIP SPA allows configuration updates without impacting Medicaid SPA logic
 * CHIP-specific fields, labels, and rules can be modified post-copy
 * Default values and validations from Medicaid SPA are retained

**Description:**

As a user,
I want to create CHIP SPA records by copying the existing Medicaid SPA form, workflows, and configurations,
so that I can use it as a starting point and avoid building CHIP functionality from scratch.

### OMO-1478: QA only: Verify CHIP SPA format ID Validation, Display, Search, Edit Permissions in SMART (Test Passed)

**Acceptance criteria:**

*Given* as a user ({-}Intake{-}/SRT/CPOC/Super user) is creating or editing a CHIP SPA record,
*When* a Submission ID is entered and the record is saved/submitted,
*Then* the system validates the ID's format and state code as follows:

*Format Validation*
 * Existing Medicaid SPA format validation logic is reused for CHIP SPA 
 * The system enforces the required CHIP SPA ID format: SS-YY-##{*}##{*}  with an optional ‑XXXX ** suffix for amendments.
 * SS must be a 2-alpha state abbreviation.
 * YY must be 2 numeric digits (year).
 * #### must be exactly 4 numeric digits (0–9)
 * If provided, XXXX must be 1 to 4 alphanumeric characters (A–Z, 0–9).

*Required vs. Optional Elements*
 * The amendment suffix (-XXXX) is optional.
 * The CHIP SPA ID is considered valid with or without the suffix, provided all required components meet their constraints.

*State Validation*
 * The 2-alpha state abbreviation (SS) in the SPA ID must match the state value entered by the user on the submission record.
 * If the state abbreviation in the SPA ID does not match the selected state, the system prevents save/submit.

*Edit Permissions*
 * The SPA ID is read-only for CPOCs, SRT members, and the Deputy Director {*}except Super User{*}.
 * Super users can edit the SPA ID consistent with existing Medicaid SPA permissions.
 * No new permission configuration is required 

*Error Handling*
 * If the submission record does not meet the specified format, the system prevents save/submit.
 * If the state abbreviation in the SPA ID does not match the state entered by the user, the system prevents save/submit.
 * A clear validation error message is displayed based on the failure condition.

*Format Error Message* (confirm existing Medicaid SPA message, no new message required): _Submission ID does not meet the required format. Use SS‑YY‑#### with an optional ‑XXXX suffix (e.g., TX‑25‑0001 or TX‑25‑0001‑AB12)._

*State Mismatch Error Message* (confirm existing Medicaid SPA message applies): _Submission ID state code does not match the selected state. Update the Submission ID or the state value so they match._

 

*Open questions:*
 * Confirm both error messages exactly match the existing Medicaid SPA messages (noted as "confirm existing," not new).
 * Confirm no new permission configuration is genuinely needed, or whether CHIP-specific roles need explicit mapping to the existing Medicaid SPA permission set.

**Description:**

*As a* user,
*I want* the system to validate the CHIP SPA record identifier against a standardized format and confirm the state code matches the state entered by the user,
*so that* CHIP SPA records are consistently structured and support traceability, auditability, and reporting across systems.

### OMO-1517: CHIP SPA | Intake | Clock Management for CHIP SPA Submissions (Canceled)

**Acceptance criteria:**

*Given* a CHIP SPA submission has been received,
*When* the system determines and manages the federal review clock,
*Then* the system maintains a single federal review clock per submission and applies the following rules:

*Federal Review Clock*
 * The system maintains a single federal review clock for each CHIP SPA submission.

*Clock Start Date Rules*
 * The clock start date is determined based on the submission receipt date and time.

 * If a submission is received after {*}5:00 PM Eastern Time{*}, the clock start date is set to the next business day.

 * If a submission is received on a weekend, the clock start date is set to the next business day.

 * If a submission is received on a federal holiday, the clock start date is set to the next business day.

 * A Super User can make an exception to the calculated clock start date on a case-by-case basis. (Ex:{color:#0747a6} {color}{color:#0747a6}It's supposed to be if the submission comes after 5 PM ET, the submission date starts on the next business day but sometimes if they submit at 5:05 PM, they will go in and allow the state to have the same day initial submission date{color})
 * If the 90th day falls on a weekend, the clock stop date moves to the next business day.
 * If the 90th day falls on a federal holiday, the clock stop date moves to the next business day.
 * The date is automatically moved to the next business day
 ** Federal holidays are:
 ** New Year's Day (January 1)
 ** Martin Luther King Jr. Day (3rd Monday in January)
 ** Presidents' Day/Washington's Birthday (3rd Monday in February)
 ** Memorial Day (Last Monday in May)
 ** Juneteenth National Independence Day (June 19)
 ** Independence Day (July 4)
 ** Labor Day (1st Monday in September)
 ** Columbus Day/Indigenous Peoples' Day (2nd Monday in October)
 ** Veterans Day (November 11)
 ** Thanksgiving Day (4th Thursday in November)
 ** Christmas Day (December 25)

-*Clock Stop Date Rules*-
 * -The clock stop date is set to the end of the 90th day from the clock start date.-

-*Withdrawn Submission Impact*-
 * -When a CHIP SPA submission is marked as {*}Withdrawn{*}, there is no active federal review clock on the submission.-

 * -The clock stops accruing days immediately upon withdrawal.-

**Description:**

As a user,
I want the system to manage the federal review clock for CHIP SPA submissions based on CMS business rules,
so that clock start and stop dates accurately reflect the submission status and applicable business-day rules.

### OMO-2692: CHIP SPA | Intake | Initial Submission Date and Initial 90-Day (Test Passed)

**Acceptance criteria:**

*Given* a CHIP SPA submission is logged, or a date field (Initial Submission Date, RAI Issue Date, RAI Response Received Date, RAI Withdrawal Date) is entered or recorded,
*When* the applicable date and business-day rules are applied,
*Then* the system calculates and displays the correct dates and review clock information as follows:

*Initial Submission Date*
 * A CHIP SPA submitted before 5:00 p.m. ET on a business day receives that same day as its Initial Submission Date.

 * A CHIP SPA submitted on or after 5:00 p.m. ET receives the next business day as its Initial Submission Date. [System applies same-day / next-day — confirm business rule]

 * If a submission is received on a weekend or federal holiday, the Initial Submission Date is set to the next business day.
 * The date is automatically moved to the next business day. Federal holidays for 2026 are:
 ** New Year's Day (January 1)
 ** Martin Luther King Jr. Day (3rd Monday in January)
 ** Presidents' Day/Washington's Birthday (3rd Monday in February)
 ** Memorial Day (Last Monday in May)
 ** Juneteenth National Independence Day (June 19)
 ** Independence Day (July 4) - *{color:#0747a6}Observed on July 03, 2026{color}*
 ** Labor Day (1st Monday in September)
 ** Columbus Day/Indigenous Peoples' Day (2nd Monday in October)
 ** Veterans Day (November 11)
 ** Thanksgiving Day (4th Thursday in November)
 ** Christmas Day (December 25)
 * Federal Holidays for 2027
 ** *New Year's Day:* Friday, January 1, 2027
 ** *Birthday of Martin Luther King, Jr Day.:* Monday, January 18, 2027
 ** *Washington's Birthday (Presidents' Day):* Monday, February 15, 2027
 ** *Memorial Day:* Monday, May 31, 2027
 ** *Juneteenth National Independence Day:* Friday, June 18, 2027 _(observed, since June 19 falls on a Saturday)_
 ** *Independence Day:* Monday, July 5, 2027 _(observed, since July 4 falls on a Sunday)_
 ** *Labor Day:* Monday, September 6, 2027
 ** *Columbus Day:* Monday, October 11, 2027
 ** *Veterans Day:* Thursday, November 11, 2027
 ** *Thanksgiving Day:* Thursday, November 25, 2027
 ** *Christmas Day:* Friday, December 24, 2027 _(observed, since December 25 falls on a Saturday)_
 ** *New Year's Day (2028 observance):* Friday, December 31, 2027 _(observed, since January 1, 2028 falls on a Saturday)_ [[1|https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/], [2|https://www.moveplusmobility.com/news-articles/us-holidays/], [3|https://qz.com/federal-holidays-2027-long-weekends]]

*90th Day* 
 * The system calculates the *90th Day* based on the Initial Submission Date.

 * If the *90th Day* falls on a weekend or federal holiday, the system moves the Due Date to the next available business day.

 * -A CPOC or Super User can update the Initial Submission Date.-
 * -When the Initial Submission Date is updated, the system automatically recalculates the *90th Day* based on the updated date.- _*(To be covered under OMO-3567)*_

_*See OMO-3567 for additional logic for restricting CPOC or Super User from manually updating the Initial Submission Date to a future date. Only system logic can update this date to a future date based on business rules.*_

**Description:**

As a system,
I want date fields to be populated by system processes that account for weekends and federal holidays, including the Initial Submission Date, {*}90th Day{*}, and elapsed review days based on when the submission was received,
so that CMS review deadlines and the current review clock status are calculated correctly, even around weekends and holidays.

Note: For fields: ( RAI Issue Date, RAI Response Received Date, RAI Withdrawal Date), IF date entered falls on a weekend or holiday, the date should be updated to the next calendar date that is not a weekend or holiday

### OMO-2693: CHIP SPA | Intake | Priority Code Defaulting to P2 for CHIP SPA (Test Passed)

**Acceptance criteria:**

*Dipika (10/27/2026) - Adding clarification for this ticket*

 * *P2 is the default code for CHIP SPA records.* Setting P2 as the default is the *only development logic change* required for this ticket.
 * The message *"CPOC must set Priority Code by Day 10"* should display only if the value is changed to *“None”* after record creation and remains {*}“None” on Day 10{*}. This should be existing logic, so {*}no development change is expected{*}, but please verify it works as intended.
*~~~~~~~*

*Given* a new CHIP SPA submission is being created or an existing submission is being updated,
*When* the submission is saved or the Priority Code is changed by an user,
*Then* the system applies and displays the appropriate Priority Code and warning based on the following criteria:

*New Submission Default Priority*
 * {color:#0747a6}A new CHIP SPA submission is automatically assigned a *Priority Code* of *P2* when it is saved.{color}

*Changing the Priority Code*
 * An user can change the Priority Code from the default P2 to another available Priority Code.

 * The updated Priority Code is saved to and displayed on the submission.

*P2 Priority Warning*
 * When a submission has a Priority Code of P2, the system does not display the *"CPOC must set Priority Code by Day 10"* warning message.

*Priority Code Set to None*
 * When the Priority Code is set to {*}None{*}, the system displays a warning indicating that the Priority Code needs to be set.

**Description:**

As a CMS user,
I want new CHIP SPA submissions to automatically start with a P2 Priority Code, with the ability to change it when needed,
so that submissions are appropriately triaged without extra manual steps at intake.

### OMO-2723: Corresponding Page Review Field Defaults to "Not Applicable" for CHIP SPA (Test Passed)

**Acceptance criteria:**

*Given* a new CHIP SPA record is created and the user has access to the Details tab,
*When* the user views or updates the Corresponding Page Review Complete field,
*Then* the system applies the following default and update behavior:

*Default Value*
 * For a new CHIP SPA record, the{color:#0747a6} *Corresponding Page Review Complete* field defaults to {*}Not Applicable{*}.{color}

 * The field is displayed under the *Submission Information* section of the Details tab.

*Update Field Value*
 * The Corresponding Page Review Complete field remains editable for users with appropriate edit access.

 * User can update the field from *Not Applicable* to another available value.

 * The updated value is saved to the CHIP SPA record.

**Description:**

As a user,
I want the Corresponding Page Review Complete field to default to {*}Not Applicable{*}, with the ability to update it,
so that the field reflects the appropriate review status without requiring unnecessary manual entry when the review does not apply.

### OMO-2724: SPIKE: CHIP SPA 90 day clock weekend/federal holiday logic (Test Passed)

**Description:**

* CHIP SPA 90 day clock weekend/federal holiday portion of the logic
 * Initial submission and 90-day clock
 * Pause and resume clock based on RAI issue/response received and Withdrawn

[https://jiraent.cms.gov/browse/OMO-2692]

https://jiraent.cms.gov/browse/OMO-2752

https://jiraent.cms.gov/browse/OMO-2755

Link to the Federal Holiday's the CMS team follows. - https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/#url=2026

### OMO-2727: CHIP | Concurrence/Adjudication | QA Only: Validate CHIP SPA Detail Page Tab (Test Passed)

**Acceptance criteria:**

*{color:#de350b}Dev change needed{color} - MacPro is Out of Scope for CHIP SPAs so this value needs to be excluded from the Source System drop down when creating a new CHIP SPA.*

*~~~~~~~~*

*Given* as user (Intake/SRT/CPOC/Super user), I can navigate to the Details tab of a CHIP SPA record,
*When* the tab loads,
*Then* existing submission information displays correctly in each field, and I can access and update the following:

-CHIP SPA Creation - Click on SPAs or Waivers Tab and click on "New" button - Select CHIPS SPA record type and enter details.-

-{*}Identifying Information{*}:-
 * -ID (CHIP SPA ID format: SS-YY-####{*}){*} {color:#de350b}(Required field){color}-
 * -State (ID state and state should match) {color:#de350b}(R{color}{color:#de350b}equired field){color}-
 * -Initial Submission Date{color:#de350b} (Required field{color}{color:#de350b}){color}-
 * -Authority (System display default value)-

*Click on 'Next' button to see the CHIP SPA detail page*

{*}Submission Summary{*}:
 * Subject
 * Description
 * Initial Submission Date
 * 90th Day
 * Proposed Effective Date
 * Approved Effective Date

{*}Type/Subtype{*}: will be implemented with this ticket OMO-3229
 * Type
 * Subtype (Dependency based on Type field selction).

{*}Priority Information{*}: 
 * Priority Code (Default P2) - will be implemented with this ticket OMO-3228
 * Priority Code Rationale

 *Submission Review Team (90day Clock Review)*

Columns details: SRT, CPOC, Group, Division
{*}Submission Information{*}:
 * Initial Submission Complete
 * Missing Information
 * Submission Verified Complete
 * Corresponding Page Review Complete
 * Blocked by Pending Submission
 * Concurrent Submission
 * Outstanding Issues
 * Early Engagement Call Held
 * Early Engagement Call Date (new field)
 * Reason for No Early Engagement Call Held

*Intake*
 * Intake Complete Date
 * Intake Completed By

{*}Milestones{*}:
 * 15th Day (system will update)
 * 76th Day (system will update)
 * Alert 1 Day
 * Date 1 (system will update)
 * Alert 2 Day
 * Date 2 (system will update)
 * Alert 3 Day
 * Date 3 (system will update)

{*}Identifying Information{*}: (System displays already entered details while creating a new CHIP SPA)
 * ID (CHIP SPA ID for{color:#172b4d}mat: SS-YY-####{*}){*} (Required field){color}
 * {color:#172b4d}State (ID state and state should match) (Required field){color}
 * {color:#172b4d}Initial Submission Date (Required field){color}
 * {color:#172b4d}Authority (system display default value){color}
 * {color:#172b4d}Source System (Required field){color}

{*}System Information{*}: (System auto populates after saving the record)
 *      Created By
 *      Last Modified By

 

{*}Related List{*}: (On the right side of the detail page)

{*}Completion status{*}:
 *   Status ({color:#0747a6}Intake Needed/Pending/Pending RAI/Pending Concurrence /Pending Approval/Pending Disapproval/Approved/Disapproved/Withdrawn{color})
 *   Status Date

*Notes:*
 *   Add Note

*Files:*
 *   File Upload

*Activity:*
 *   Email

 

*Upcoming & Overdue: (System displays activities):*   

-------------------------------------------------------------

*CHIP SPA Detail Page Tabs-* Details/Attachments/Review/Financial Information/Notes/Adjudication/Field History Tracking

   *--------------------------------------------------------------*  Note: Dev Team please attach the list of CHIP SPA page layout and its fields includes mandatory and optional fields (Similar to Med SPA) [https://confluenceent.cms.gov/pages/viewpage.action?pageId=1384883762&spaceKey=CMCSMAC&title=Copy+of+Medicaid+SPA]
 * Initial Submission date (Only CPOC/Super User have ability to edit. Ex: Any error needs to corrected etc)
 * HCD Team Please attach the designs

**Description:**

*As a* user,
*I want to* enter, update, and save data in the editable fields on the Details tab, and see my saved changes reflected on the record,
*so that* the submission record stays current, accurate, and confirmed to reflect what I entered.

### OMO-2850: QA Validation: CHIP | Intake | 1.1 Create New Submission (Test Passed)

**Acceptance criteria:**

# User can initiate creation of a new CHIP SPA submission record. 
 # User can select the appropriate CHIP SPA type and subtype. 
 # System creates the submission and assigns a unique Submission ID when the CHIP SPA is submitted. 
 # A CHIP SPA submitted before 5:00 p.m. ET receives the current business day as its Initial Submission Date. A submission received after 5:00 p.m. ET receives the next business day as its Initial Submission Date. 
 # If the 90th day falls on a weekend or holiday, the system moves the due date to the next business day. 
 # CPOC and Super Users can update the Initial Submission Date. 
 # System defaults the "Priority Code" to P2, and the Priority Code can be updated. No Day 10 Intake needed warning is displayed. 
 # System defaults the "Corresponding Page Review Complete" to Not Applicable"
 # CHIP SPA early engagement fields remain available. 
 # User can update the Subject and Description after the submission is created. 
 # Subject and Description updates are saved and displayed in the submission record. 
 # System retains a history of changes to the Subject and Description.

### OMO-3228: CHIP SPA - Priority code is not defaulted to P2 for a new SPA (Canceled)

**Description:**

CHIP SPA - Priority code is not defaulted to P2 for a new SPA

Priority code field is blank and not defaulted to P2.

### OMO-3229: CHIP SPA - Type list is empty, no options are loaded (Canceled)

**Description:**

CHIP SPA - Type list is empty, no options are loaded

The list for *Type* is empty, there are no options displayed.

### OMO-3230: CHIP SPA - Intake user is able to edit "Status" field (Test Passed)

**Description:**

CHIP SPA - Intake user is able to edit "Status" field

Intake user is able to edit Status field and save the changes.

### OMO-3238: CHIP SPA | Intake | Clone functionality from MED SPA for CHIP SPA Workflow Foundation (Test Passed)

**Acceptance criteria:**

*Given* CHIP SPA functionality is being implemented in SMART and the MED SPA Intake, Review, and Concurrence/Adjudication workflows are being used as the baseline, *When* the workflow foundation for CHIP is created, 
{*}Then{*}:
 * The existing MED SPA Intake, Review and Concurrence/Adjudication functionality is cloned
 ** +*Details Tab*+ - Submission Summary, Type/Subtype, Priority Information, Submission Information, Milestones, Identifying Information (Super User Only), System Information
 ** +*Attachments Tab*+ - OneMAC Attachments, Files Uploaded in SMART
 ** +*Review Tab*+ - Submission Review Team, Inactive Submission Review Team, Assign Submission Review Team, Intake, (Intake Complete, Date and User), RAI Information, RAI Details
 ** +*Financial Information Tab*+ - Budget Information fields
 ** +*Notes Tab*+ as well as Notes functionality on the Side Navigation
 ** +*Adjudication Tab*+ - Concurrence, Adjudication, Withdrawn, Companion Letter, Documents Posted
 ** +*Field History Tracking*+ - SPA or Waiver History, Submission Review Team History, RAI History, Concurrence/Adjudication History
 ** +*Functionality for Splitting a SPA*+
 * The existing fields, user interface components, validations, workflow actions, status progression, permissions, notifications, and supporting business processes, except the ones outlined below, are replicated from MED SPA for CHIP SPA. 
 * The system maintains a separate configuration and extensibility to support updates specific to CHIP SPA - workflow changes, routing rules and business rules.
 * This cloned functionality serves as the foundational framework to allow specific updates for CHIP-specific enhancements.

 

There are no CHIP Records in MACPro, so specific logic related to MACPro is out of scope for CHIP.

**Description:**

As a SMART user,
I want SMART to clone the existing MED SPA Intake, Review, and Concurrence/Adjudication functionality for CHIP SPA,
so that CHIP SPA can leverage the existing MED SPA workflow framework as a baseline, enabling faster delivery while allowing subsequent enhancements and business rule updates to meet the specific requirements for CHIP SPA

### OMO-3293: CHIP SPA | Intake | Error When Intake Complete Checked (Test Passed)

**Description:**

Issue #1: Error when Intake Complete check box is clicked by Intake user. Attached the screenshot of error for reference. *(This ticket)*

-Issue #2: Adjudication record is not getting created when CPOC updates review progress to "Recommend Disapproval".   SPAID: DE-26-1026-KP04- (OMO-3346)

-Issue #3: First Clock Review is displayed for CHIP SPA which is not expected, attached the screenshot for reference.- (OMO-3465)

-Issue #4: 90 Day Clock Review Table is missing from Details tab.- (OMO-3393)

-Issue #5: Field History Tracking table for Adjudication/Concurrence records is not getting created for CHIP SPA's, attached the MedSPA screenshot for ref.- (OMO-3447) 

-Issue #6: {*}NOTE{*}: Since the OneMAC to SMART integration has not been implemented, we are unable to test the CHIP RAI Response Received Date and RAI Response Withdrawn functionality at this time.  - *Fixed and working as expected.*- 

-Issue #7: MACPro is Out of Scope for CHIP, needs to disable this option for CHIP. (check with Dipika) - *Fixed and working as expected*-

### OMO-3325: Dev only Placeholder ticket - Clone MED SPA End-to-End Workflow for CHIP SPA (Canceled)

**Acceptance criteria:**

{color:#de350b}*Placeholder ticket for now - not pointed yet*{color}

 

*Given* the existing MED SPA end-to-end workflow exists,
*When* the CHIP SPA functionality is implemented,
*Then:*
 * The end to end workflow is cloned from MED SPA, so a similar workflow can be applied for CHIP SPA records, as a baseline.
 * Apply the same baseline *statuses, status transitions, and workflow progression* used for MED SPA - *{color:#403294}this is for the initial state only. Separate tickets have been created for CHIP SPA to make specific updates needed.{color}*
 * Clone the applicable MED SPA functionality across the full lifecycle, including {*}Intake, Review, RAI/clock management, Concurrence, Adjudication, and completion/final disposition{*}.
 * Apply the same MED SPA *role-based routing, assignments, validations, and workflow rules* to CHIP SPA
 * Preserve the existing MED SPA functionality without impacting MED SPA processing, when any updates, specific to CHIP SPA, are made.
 * Use the cloned MED SPA functionality as the {*}baseline for CHIP SPA{*}, with CHIP-specific differences or exceptions addressed through separate stories.

**Description:**

*As a* developer
*I want* to clone the existing MED SPA end-to-end status, workflow, and process functionality for CHIP SPA records,
*So that* CHIP SPA records follow the same baseline lifecycle and processing behavior as MED SPA records.

### OMO-3346: CHIP SPA | Intake | Error displayed when marking Intake Complete (Test Passed)

**Description:**

Issue #1: Error when Intake Complete check box is clicked by Intake user. Attached the screenshot of error for reference.

-Issue #2: Adjudication record is not getting created when CPOC updates review progress to "Recommend Disapproval".   SPAID: DE-26-1026-KP04- - {color:#00875a}addressed under separate ticket {color}

Issue #3: First Clock Review is displayed for CHIP SPA which is not expected, attached the screenshot for reference. 

Issue #4: 90 Day Clock Review Table is missing from Details tab. 

-Issue #5: {*}NOTE{*}: Since the OneMAC to SMART integration has not been implemented, we are unable to test the CHIP RAI Response Received Date and RAI Response Withdrawn functionality at this time.- - {color:#00875a}addressed under separate tickets{color}

-Issue #6: MACPro is Out of Scope for CHIP, needs to disable this option for CHIP. (check with Dipika)- -{color:#00875a} fixed{color}

### OMO-3358: CHIP SPA - When Priority code is set to None, warning message is not seen (Test Passed)

**Description:**

CHIP SPA - When Priority code is set to None, warning message is not seen.

Expected - When priority code is set to None, the following message should be displayed:

"CPOC must set Priority Code by Day 10"

### OMO-3447: CHIP SPA - Field History Tracking table for Adjudication/Concurrence (Test Passed)

**Description:**

Field History Tracking table for Adjudication/Concurrence records is not getting created for CHIP SPA's, attached the MedSPA screenshot for ref.

### OMO-3467: Tool tip or informational message is missing for Alert Day fields when Issue Date is blank (Test Passed)

**Description:**

Issue: Tool tip or informational message is missing for Alert Day fields for CHIP and MED SPA when Issue Date is blank. As per the AC from task OMO-3451 the following should be displayed if Issue Date is blank, attached the screenshot from SMART.

!image-2026-11-03-14-22-21-036.png|width=540,height=422!

### OMO-3468: Issue encountered while performing Concur as Group Director for SPA (Test Passed)

**Description:**

Issue Description: While testing OMO-2770, an issue was encountered while performing the Concur action as the Group Director for SPA ID MD-26-1105-CH01.

Steps:
. Log in as the Group Director.
. Open SPA MD-26-1105-CH01.
. Navigate to the Concur step.
. Perform the Concur action.
. Observe the issue. Attached the screenshot of issue for reference.

Expected Result: The Group Director should be able to complete the Concur action successfully without any errors/issues.

Actual Result: An issue occurs while performing the Concur action

### OMO-3497: CPOC and SRT Contacts of testing accounts are not displaying (Test Passed)

**Description:**

h3. Issue Description:

The system is not pulling up any SRT contacts for any of the testers. When attempting to search/select an SRT contact, the highlighted error/message is displayed. This issue is currently blocking testing.
h3. Steps to Reproduce
 # Log in to system
 # Navigate to the section where SRT contacts are selected.
 # Attempt to search for a CPOC and SRT contact.
 # Observe that no SRT contacts are displayed and the highlighted message appears.

h3. Actual Result

CPOC and SRT contacts are not being pulled up for any testers, preventing further testing.
h3. Expected Result

CPOC and SRT contacts should be displayed

### OMO-3516: CHIP Disapproval Adjudication is not assigning OGD and is bypassing Concurrence (Test Passed)

**Description:**

Issue Description: During the CHIP Disapproval workflow, the Adjudication process is not working as expected. The system is not assigning the OGD, and the Concurrence process is being skipped.

Actual Result: 1. OGD is not assigned during CHIP Disapproval Adjudication.
                      2. The disapproval workflow bypasses Concurrence.
Expected Result:
The appropriate OGD should be assigned during CHIP Disapproval Adjudication.
The Disapproval workflow should proceed through the required Concurrence process instead of bypassing it.

### OMO-3518: Add/Remove SRT Member options are not visible for CHIP SPA in 90 Day Clock Review table (Test Passed)

**Description:**

Bug Title:
Add/Remove SRT Member options are not visible for CHIP SPA

Description:
The Add SRT Member and Remove SRT Member options are not visible in the 90 Day Clock Review table for CHIP SPA.

Expected Result:
The Add/Remove SRT Member options should be available for CHIP SPA as expected.

### OMO-3532: Duplicate CPOC/SRT User Records Displayed in SRT Search Results in QA (Test Passed)

**Description:**

*Issue Description:* Duplicate user records are displayed in the SRT search results for the same user/email. Only a unique CPOC/SRT user record should be displayed.

*Steps to Reproduce:*
Open a SPA record.
Navigate to the Review tab.
Go to Assign Submission Review Team.
Search for a CPOC/SRT user by name or email.
Observe the search results.

{*}Actual Result{*}: Multiple records are displayed for the same user.

*Expected Result:* Only one unique CPOC/SRT user record should be displayed for the same user/email.

### OMO-3557: In QA, CPOC and SRT Contacts of testing accounts are not displaying (Test Passed)

**Description:**

h3. Issue Description:

The system is not pulling up any SRT contacts for any of the testers. When attempting to search/select an SRT contact, the highlighted error/message is displayed. This issue is currently blocking testing.
h3. Steps to Reproduce
 # Log in to system
 # Navigate to the section where SRT contacts are selected.
 # Attempt to search for a CPOC and SRT contact.
 # Observe that no SRT contacts are displayed and the highlighted message appears.

h3. Actual Result

CPOC and SRT contacts are not being pulled up for any testers, preventing further testing.
h3. Expected Result

CPOC and SRT contacts should be displayed

### OMO-3567: CHIP SPA - Initial Submission Date update considerations (Test Passed)

**Description:**

*{color:#de350b}Decision{color}* - Do not allow a user to manually update the Initial Submission Date to a future date. The system can push this date out to a future dates based on business rules. This logic is already working as expected


 * Assigned CPOC, Super User, System Admin, OneMac Integration User and System can update the Initial Submission Date to an earlier date. At which point the 
 * OneMac Integration User and the System can update the Initial Submission Date to a future date. (i.e. 5pm, weekend and holiday calculation)
 * Waiting for Anthony to let me know if there are any restrictions on status.

### OMO-3569: CPOC or CPOCIntake user is unable to see "Prepare RAI Questions" button for CHIP SPA (Test Passed)

**Description:**

*Description:*
The “Prepare RAI Questions” button is not visible for CPOC or CPOC Intake users on a CHIP SPA.

*Steps:*
 # Log in as a CPOC or CPOC Intake user.
 # Open a CHIP SPA eligible for RAI preparation.
 # Navigate to the applicable RAI/Review section.
 # Verify the “Prepare RAI Questions” button.

*Actual Result:*
The “Prepare RAI Questions” button is not displayed.

*Expected Result:*
The “Prepare RAI Questions” button should be visible and available for CPOC and CPOC Intake users.

### OMO-3572: Initial Submission Date Allows Future Date which is not expected (Test Passed)

**Description:**

*Description:*
The system allows a CPOC/Super User to update the Initial Submission Date to a future date.  SPAID: MD-26-1118-CH03

*Steps to Reproduce:*
 # Open a CHIP SPA.
 # Enter the e Initial Submission Date as future date. 
 # Save the record.

*Actual Result:*
The system accepts and saves the future Initial Submission Date. Attached the screenshots of CHIP SPA and MedSPA where for Med its working as expected, for CHIP SPA its an issue. 

*Expected Result:*
The system should not allow a future date for the Initial Submission Date and should display an appropriate validation message.

### OMO-3573: Initial Submission Date Incorrect When User Time Zone Is Set to Central or Mountain or anything other than ET (Canceled)

**Description:**

Description:
When testing the 5:00 PM ET cutoff with the user time zone changed to Central or Mountain, the system assigns the same day (11/13/2026) as the Initial Submission Date.

Test Examples:
 * Central: Screenshot shows 4:48 PM CT, equivalent to 5:48 PM ET
 * Mountain: Screenshot shows 3:56 PM MT, equivalent to 5:56 PM ET

Actual Result:
Initial Submission Date = 11/13/2026 and 90-Day Due Date = 02/11/2027.

Expected Result:
Since both submissions are after 5:00 PM ET, the Initial Submission Date should move to the next business day, 11/16/2026, regardless of the user's time-zone setting.

Note: Screenshots from Central, Mountain, and Eastern time-zone testing are attached for reference.

### OMO-3575: Federal holiday business-day adjustments are not applied correctly to CHIP SPA Initial Submission Date and 90-Day Due Date (Test Passed)

**Description:**

*Description:*
CHIP SPA Initial Submission Date is not moving to the next business day when the selected date is a future Federal or observed Federal Holiday.

*Expected:* Date moves to the next business day.
*Actual:* Holiday date is retained. please refer to attached screenshots.

### OMO-3576: Super user / CPOC still see the Disapproving Groups drop down (Test Passed)

**Description:**

h3. Description

The *Disapproving Groups* dropdown is still visible to Super User and CPOC users when it should not be available for these roles.
h3. Steps to Reproduce
 # Log in as a *Super User* or {*}CPOC{*}.
 # Open the applicable CHIP SPA.
 # Navigate to the section containing {*}Disapproving Groups{*}.
 # Observe the dropdown.

h3. Actual Result

The *Disapproving Groups* dropdown is visible to Super User and CPOC.
h3. Expected Result

The *Disapproving Groups* dropdown should *not be visible* to Super User or CPOC users.

### OMO-3585: Issues related to Concurrence Record for CHIP SPA (Test Passed)

**Description:**

h3. Bug Title

*Duplicate Concurrence records are created and Primary Assignee/Queue is incorrect*
h3. Description

When the CHIP SPA moves to {*}Pending Concurrence{*}, duplicate Concurrence records are being created. The screenshot shows two CAHPG/DSCP Concurrence records created only a few minutes apart.

Additionally, per {*}OMO-2771{*}, the Concurrence should be assigned to the *DSCPL Director* as the Primary Assignee and routed to the {*}CAHPG Concurrence queue{*}.
h3. Actual Result
 * Two Concurrence records are created for the same CHIP SPA.
 * Concurrence assignment/routing does not match the expected behavior defined in OMO-2771.

h3. Expected Result
 * Only *one Concurrence record* should be created.
 * *Primary Assignee:* DSCPL Director
 * *Queue:* CAHPG Concurrence queue

### OMO-3602: CHIP SPA - Field for 90th Day is incorrectly labeled as "90-Day Due Date" (Test Passed)

**Description:**

CHIP SPA - Field for 90th Day is incorrectly labeled as "90-Day Due Date" 

+Steps to reproduce:+
 # Login as intake user and navigate to any CHIP SPA
 # Verify the label for 90th Day under Submission Summary section

{+}Actual Result{+}:

90th Day is labeled as "90-Day Due Date" 

{+}Expected Result{+}:

Label should be "90th Day"

### OMO-3624: OMO-3567 Deploy CHIP Flexipage (Done)

**Description:**

h3. Description

CPOC and Super User are unable to edit the Initial Submission Date from the Submission Summary section. However, the Super User is able to edit the same field from the Identifying Information section.
h3. Expected Result

CPOC and Super User should be able to update the Initial Submission Date from the Submission Summary section. Once updated, the system should automatically recalculate the 90-Day Due Date.
h3. Actual Result

The Initial Submission Date cannot be edited from the Submission Summary section, although the Super User can edit the field from the Identifying Information section

### OMO-3628: Second Clock Date is displayed on Submission Summary section which is not expected (Test Passed)

**Description:**

h3. Description

The *Second Clock Date* is being displayed in the Submission Information section, although there is no requirement for this field to be displayed. This is occurring {*}when an RAI is issued and the RAI Response Received Date is entered{*}.
h3. Actual Result

Second Clock Date is displayed after {*}RAI Issue and RAI Response Received{*}.
h3. Expected Result

The *Second Clock Date should not be displayed* in the Submission Information section unless explicitly required.

### OMO-3635: Initial Submission Date Not Moving to Next Business Day for Manual Submission After 5:00 PM ET from SMART (Test Passed)

**Description:**

*CHIP SPA – Initial Submission Date Not Moving to Next Business Day for Manual Submission After 5:00 PM ET for the SPA which is manually created from SMART*

*Description:*
When a CHIP SPA is manually created in SMART with the current date as the Initial Submission Date {*}after 5:00 PM ET{*}, the system is keeping the same date instead of moving it to the next business day.

*Expected Result:*
For submissions after 5:00 PM ET, the Initial Submission Date should be set to the {*}next business day{*}.

*Actual Result:*
The system is retaining the {*}same-day Initial Submission Date{*}.

### OMO-3645: Deployment story CHIP page - Second Clock Date is displayed on Submission Summary (Done)

**Description:**

h3. Description

The *Second Clock Date* is being displayed in the Submission Information section, although there is no requirement for this field to be displayed. This is occurring {*}when an RAI is issued and the RAI Response Received Date is entered{*}.
h3. Actual Result

Second Clock Date is displayed after {*}RAI Issue and RAI Response Received{*}.
h3. Expected Result

The *Second Clock Date should not be displayed* in the Submission Information section unless explicitly required.

### OMO-3650: DSCP or Deputy Dir unable to take Concur or Return to review decisions (Test Passed)

**Description:**

*Description:*
DSCP or Deputy Director is unable to do *Concur* or *Return to Review* decisions during the Concurrence process. Attached the screenshots for reference. 

*Actual Result:*
DSCP/Deputy Director is unable to complete either decision for concurrence.

*Expected Result:*
DSCP/Deputy Director should be able to select and successfully complete *Concur* or *Return to Review* decisions.

### OMO-3655: Second Concurrence record created after Return to Review (Test Passed)

**Description:**

h3. Description

When a Concurrer selects *Return to Review Team* and the submission returns to {*}Pending Concurrence{*}, the system creates a new Concurrence record instead of resetting the existing record.
h3. Steps to Reproduce
 # Move a CHIP SPA to {*}Pending Concurrence{*}.
 # Record a Concurrence decision.
 # Select {*}Return to Review Team{*}.
 # Complete the review and return the SPA to {*}Pending Concurrence{*}.
 # Check the Concurrence records.

h3. Actual Result

A {*}second Concurrence record is created{*}, while the previous record remains.
h3. Expected Result

The system should {*}not create a second Concurrence record{*}. The existing Concurrence record should remain, with the {*}Decision and Decision Date cleared{*}, so the Concurrer can re-enter the decision.

### OMO-3673: Multiple CHIP SPA fields/status values are not functioning as expected (Test Passed)

**Description:**

h3. Description

Multiple CHIP SPA functionalities that were working correctly yesterday are no longer working as expected today.
h3. Actual Result
 * *First/Second Clock* is showing in the Status.
 * *Source System* for CHIP is showing both {*}OneMAC and MACPro{*}.
 * *Status and Status Date* are not updating correctly for {*}OneMAC and manually created SPAs{*}.

h3. Expected Result
 * First/Second Clock should not incorrectly display in the Status.
 * CHIP Source System should display the correct applicable source system.
 * Status and Status Date should update correctly for both OneMAC and manually created SPAs.

### OMO-3676: OMO-2692 Redeploy CHIP Intake (Test Passed)

**Acceptance criteria:**

*Given* a CHIP SPA submission is logged, or a date field (Initial Submission Date, RAI Issue Date, RAI Response Received Date, RAI Withdrawal Date) is entered or recorded,
*When* the applicable date and business-day rules are applied,
*Then* the system calculates and displays the correct dates and review clock information as follows:

*Initial Submission Date*
 * A CHIP SPA submitted before 5:00 p.m. ET on a business day receives that same day as its Initial Submission Date.

 * A CHIP SPA submitted on or after 5:00 p.m. ET receives the next business day as its Initial Submission Date. [System applies same-day / next-day — confirm business rule]

 * If a submission is received on a weekend or federal holiday, the Initial Submission Date is set to the next business day.
 * The date is automatically moved to the next business day. Federal holidays for 2026 are:
 ** New Year's Day (January 1)
 ** Martin Luther King Jr. Day (3rd Monday in January)
 ** Presidents' Day/Washington's Birthday (3rd Monday in February)
 ** Memorial Day (Last Monday in May)
 ** Juneteenth National Independence Day (June 19)
 ** Independence Day (July 4) - *{color:#0747a6}Observed on July 03, 2026{color}*
 ** Labor Day (1st Monday in September)
 ** Columbus Day/Indigenous Peoples' Day (2nd Monday in October)
 ** Veterans Day (November 11)
 ** Thanksgiving Day (4th Thursday in November)
 ** Christmas Day (December 25)
 * Federal Holidays for 2027
 ** *New Year's Day:* Friday, January 1, 2027
 ** *Birthday of Martin Luther King, Jr Day.:* Monday, January 18, 2027
 ** *Washington's Birthday (Presidents' Day):* Monday, February 15, 2027
 ** *Memorial Day:* Monday, May 31, 2027
 ** *Juneteenth National Independence Day:* Friday, June 18, 2027 _(observed, since June 19 falls on a Saturday)_
 ** *Independence Day:* Monday, July 5, 2027 _(observed, since July 4 falls on a Sunday)_
 ** *Labor Day:* Monday, September 6, 2027
 ** *Columbus Day:* Monday, October 11, 2027
 ** *Veterans Day:* Thursday, November 11, 2027
 ** *Thanksgiving Day:* Thursday, November 25, 2027
 ** *Christmas Day:* Friday, December 24, 2027 _(observed, since December 25 falls on a Saturday)_
 ** *New Year's Day (2028 observance):* Friday, December 31, 2027 _(observed, since January 1, 2028 falls on a Saturday)_ [[1|https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/], [2|https://www.moveplusmobility.com/news-articles/us-holidays/], [3|https://qz.com/federal-holidays-2027-long-weekends]]

*90th Day* 
 * The system calculates the *90th Day* based on the Initial Submission Date.

 * If the *90th Day* falls on a weekend or federal holiday, the system moves the Due Date to the next available business day.

 * -A CPOC or Super User can update the Initial Submission Date.-
 * -When the Initial Submission Date is updated, the system automatically recalculates the *90th Day* based on the updated date.- _*(To be covered under OMO-3567)*_

_*See OMO-3567 for additional logic for restricting CPOC or Super User from manually updating the Initial Submission Date to a future date. Only system logic can update this date to a future date based on business rules.*_

**Description:**

As a system,
I want date fields to be populated by system processes that account for weekends and federal holidays, including the Initial Submission Date, {*}90th Day{*}, and elapsed review days based on when the submission was received,
so that CMS review deadlines and the current review clock status are calculated correctly, even around weekends and holidays.

Note: For fields: ( RAI Issue Date, RAI Response Received Date, RAI Withdrawal Date), IF date entered falls on a weekend or holiday, the date should be updated to the next calendar date that is not a weekend or holiday


## OMO-1492: CHIP | Intake | 1.2 Assignment (Implementing)

### OMO-1332: Make Assignment Notes Optional (Test Passed)

**Acceptance criteria:**

* System does not require a value in the Assignment Notes field to complete assignment actions.
 * Users can save or update the record without entering Assignment Notes.
 * Field remains available for entry but is not enforced by validation rules.

**Description:**

As a user,
I want the Assignment Notes field, when assigning SRT members, to be optional
so that I can proceed with assignment actions without being required to enter additional notes.

### OMO-1501: QA only - Assign Submission Review Team (SRT) to a CHIP SPA - Validate (Test Passed)

**Acceptance criteria:**

*Given* I am viewing a CHIP SPA record and have access to the Review tab,
*When* I assign, update, or deactivate SRT members for the submission,
*Then* the system allows me to manage the SRT assignment and displays the assigned members on the CHIP SPA record as follows:

*Access SRT Assignment*
 * User can access the *Review* tab and the *Assign Submission Review Team* section from the CHIP SPA record.

*Search and Select SRT Members*
 * User can search for SRT members by name, group, and/or division.

 * User can select one or more SRT members for assignment.

*Assign Multiple SRT Members*
 * System allows multiple SRT members to be assigned to a CHIP SPA.

 * SRT members may include CPOCs, Analysts, and Consulting SMEs, as applicable.

*Assignment Notes*
 * User can optionally enter assignment notes for each SRT member.

*Save SRT Assignments*
 * System saves the assigned SRT members to the CHIP SPA record.

 * Assigned SRT members are displayed in the *SRT Details* section of the Review tab.

*Update or Deactivate Assignments*
 * User can update SRT assignments prior to review completion.
 * -User can make an assigned SRT member inactive prior to review completion.- - SRT members cannot remove other SRTs --

**Description:**

As a user,
I want to assign SRT members, including CPOCs, Analysts, and potentially Consulting SMEs, to a CHIP SPA,
so that the appropriate reviewers are identified for evaluating the submission.

### OMO-2698: QA: Assign Review Team Roles (CPOC, SRT, Consulting SME) (Test Passed)

**Acceptance criteria:**

*Given* I am assigning the review team for a CHIP SPA and have the appropriate permissions,
*When* I assign users to CPOC, SRT member, or Consulting SME roles,
*Then* the system saves and displays the assigned users with the selected roles according to the following criteria:

*Assigning a CPOC (PO)*
 * User can assign a user as CPOC (PO).

 * The assigned user is saved to the record with the CPOC role.

*Assigning SRT Members*
 * User can assign one or more users as SRT members.

 * Assigned users are saved to the record with the SRT role.

*Assigning a Consulting SME (TD)*
 * User can assign a user as a Consulting SME (TD).

 * The assigned user is saved to the record with the Consulting SME role.

*Assigning an SME/TD as an SRT Member*
 * An SME/TD-designated user can be assigned as an SRT member for the CHIP SPA.

 * When assigned as an SRT member, the user is saved with the SRT role and is not assigned the Consulting SME role for that submission.

*Assigning an SME/TD as a Consulting SME*
 * An SME/TD-designated user can be assigned as a Consulting SME for the CHIP SPA.

 * When assigned as a Consulting SME, the user is saved with the Consulting SME role and is not assigned the SRT role for that submission.

*Role Assignment Permissions*
 * Users without permission to assign review team roles cannot assign a CPOC, SRT member, or Consulting SME.

 * The system displays a message indicating that the user does not have permission to perform the action.

*Multiple Roles for the Same User*
 * The system behavior for assigning the same user to more than one role on the same CHIP SPA must follow the approved business rule.

 * If multiple roles are allowed, the system saves each selected role for the user.

 * If multiple roles are not allowed, the system prevents the duplicate role assignment and displays an appropriate validation message.

**Description:**

As a CPOC or authorized user,
I want to assign the CPOC (PO), SRT members, and Consulting SMEs (TD) to the review team, with SME/TDs flexibly assigned as either role,
so that the right people are assigned the right responsibilities for this CHIP SPA review.

### OMO-2699: QA:Assignment Notes, Save & Display in SRT Details (Test Passed)

**Acceptance criteria:**

*Given* I am assigning review team members to a CHIP SPA,
*When* I enter assignment notes, save the review team, or view the saved team on the Review tab,
*Then* the system saves and displays the assigned team and associated notes according to the following criteria:

*Adding Assignment Notes*
 * User can enter optional notes for each review team member. (Notes Character limit?)

 * Assignment notes are saved along with the associated team member assignment.

*Leaving Notes Blank*
 * User can leave the assignment notes blank.

 * The review team member assignment is saved successfully without notes.

*Saving the Assigned Review Team*
 * When the user saves the assignment, the system saves all selected review team members and their assigned roles to the CHIP SPA record.

*Viewing Assigned Team in SRT Details*
 * All assigned review team members are displayed in the *SRT Details* section of the Review tab.

 * Each assigned member's role is displayed.

 * Assignment notes are displayed for members when notes have been entered.

*Save Failure*
 * If the save action fails due to a system or network error, the system displays an appropriate error message.

 * No partial or incomplete review team assignment is saved to the record.

**Description:**

As a CPOC user,
I want to optionally add notes for each review team member and have the full assigned team saved and visible in the SRT Details section,
so that anyone viewing the record has full context on who is assigned and why.

### OMO-2701: CHIP SPA | Intake | Completion for CHIP SPA (Test Passed)

**Acceptance criteria:**

*Dipika (10/27/2026)* - In Order to test this, we need a new user account created and this user needs to have Intake permissions along with CPOC permissions.

*~~~~~~~~~~*

*Given* a CHIP SPA submission is in the Intake stage,
*When* the assigned CPOC/Super User updates the intake completion status,
*Then* the system saves and displays the appropriate intake status based on the user's permissions and the following criteria:

*CPOC Marks Intake Complete*
 * The assigned CPOC can mark Intake as complete.

 * When Intake is marked complete, the submission's Intake status is updated to {*}Complete{*}. 

*Super User Updates Intake Completion Fields*
 * A Super User can update the Intake completion fields on a CHIP SPA submission.
 * Intake Complete

Intake Complete Date

Intake Completed By
 * Changes made by the Super User are saved to the record.

*Non-CPOC, Non-Super User Access*
 * A user who is neither the assigned CPOC nor a Super User cannot modify the Intake completion field.

 * The Intake completion field is displayed as read-only for the other users.

 

{*}Note{*}: Dev team needs to create CHIP Users making sure to provide CHIP  CPOC user with intake permission sets

**Description:**

As a CPOC user,
I want to indicate that Intake is complete, with Super Users able to update intake completion fields when needed,
so that the submission can move forward to the next stage of review with an accurate record of intake status.

### OMO-2851: QA Validation: CHIP | Intake |1.2 Assignment (To Do)

**Acceptance criteria:**

# User can access the Review tab and the Assign Submission Review Team section from the CHIP SPA record. 
 # User can search for and select one or more Submission Review Team (SRT) members by name, group, and/or division. 
 # System allows multiple SRT members to be assigned to a CHIP SPA. 
 # User can assign the CPOC (PO), SRT members, and Consulting SMEs (TD) to the CHIP SPA review team. 
 # An SME/TD can be assigned as either an SRT member or a Consulting SME, depending on the selected role. 
 # User can optionally enter assignment notes for each review team member. 
 # System saves the assigned review team members to the CHIP SPA record. 
 # Assigned review team members are displayed in the SRT Details section of the Review tab. 
 # User can update assignments and/or make review team members inactive before review completion. 
 # The CPOC can indicate that Intake is complete. 
 # Super Users can update the Intake completion fields. 
 # System retains a history of SRT assignment changes.

### OMO-3393: CHIP SPA - SRT Table on Details Tab displays additional Columns - Review Assignment and Review Progress (Test Passed)

**Description:**

Issue: SRT Table on Details Tab displays additional columns - Review Progress and Review Assignment

Expected: SRT Table should display only following columns in order:

SRT, CPOC, Consulting SME, Group, Division

 

Note: 

Tables on Detail Tab show less columns than table on Review page

Detail Page - SRT, CPOC, Consulting SME, Group, Division OMO-2727

Review Tab - SRT, CPOC, Consulting SME, Group, Division, Review Assignment, Review Progress - OMO-777

### OMO-3470: Medicaid SPA - SRT Table on Details Tab displays additional Columns - Review Assignment and Review Progress (Canceled)

**Description:**

Issue: SRT Table on Details Tab displays additional columns - Review Progress and Review Assignment

Expected: SRT Table should display only following columns in order:

SRT, CPOC, Consulting SME, Group, Division

 

Note: 

Tables on Detail Tab show less columns than table on Review page

Detail Page - SRT, CPOC, Consulting SME, Group, Division OMO-2727

Review Tab - SRT, CPOC, Consulting SME, Group, Division, Review Assignment, Review Progress - OMO-777

### OMO-3471: OMO-3393 Deploy CHIP Flexipage (Test Passed)

**Description:**

Issue: SRT Table on Details Tab displays additional columns - Review Progress and Review Assignment

Expected: SRT Table should display only following columns in order:

SRT, CPOC, Consulting SME, Group, Division

 

Note: 

Tables on Detail Tab show less columns than table on Review page

Detail Page - SRT, CPOC, Consulting SME, Group, Division OMO-2727

Review Tab - SRT, CPOC, Consulting SME, Group, Division, Review Assignment, Review Progress - OMO-777

### OMO-3472: OMO-3470 Deploy Medicaid Flexipage (To Do)

**Description:**

Issue: SRT Table on Details Tab displays additional columns - Review Progress and Review Assignment

Expected: SRT Table should display only following columns in order:

SRT, CPOC, Consulting SME, Group, Division

 

Note: 

Tables on Detail Tab show less columns than table on Review page

Detail Page - SRT, CPOC, Consulting SME, Group, Division OMO-2727

Review Tab - SRT, CPOC, Consulting SME, Group, Division, Review Assignment, Review Progress - OMO-777


## OMO-1505: CHIP | Intake | 1.4 Withdraw a Submission (Implementing)

### OMO-1336: Cannot Reuse of CHIP SPA Number for Withdrawn CHIP SPA Submissions (Canceled)

**Acceptance criteria:**

*As a* user,
*Given* a CHIP SPA submission was withdrawn because it was un-processable,
*When* a state resubmits the CHIP SPA,
*Then* the system creates a *new SPA ID* for the resubmitted submission.
h3. SPA ID Behavior
 * The system must *not reuse* the SPA ID of the withdrawn CHIP SPA submission.
 * The resubmitted CHIP SPA must be assigned a {*}new, unique SPA ID{*}.
 * The withdrawn submission and the new resubmission must remain as *separate submissions/records* in the system.
 * The original withdrawn submission's SPA ID remains associated with the original submission and cannot be reused for the new submission.

h3. Clock Behavior
 * The *90-day clock stops* when the original CHIP SPA submission is withdrawn.
 * The original submission's clock does *not carry over* to the new resubmission.
 * The new CHIP SPA submission starts a *new 90-day clock* based on the new submission date.

[https://app.box.com/file/2456699643606?s=k3n6wrfoixqq5ihitetmpk23bok02p1s]

**Description:**

As a user,
I need the system to allow reuse of a CHIP SPA number
so that states can submit a corrected submission when the original submission could not be processed and was withdrawn.

### OMO-2711: CHIP SPA | Intake | Allow Withdrawal Action for Non-Adjudicated Submissions (Test Passed)

**Acceptance criteria:**

{color:#403294}*For CHIP SPAs, all records will either be integrated from OneMac or created manually.*{color}

{color:#403294}*MACPro is Out of Scope for CHIP SPAs*{color}

~~~~~

*Given* a CHIP SPA submission has or has not been adjudicated,
*When* a Super User views the submission or attempts to initiate a withdrawal,
*Then* the system makes the withdrawal action available only for eligible, non-adjudicated submissions as follows:

*Withdrawal Action Available for Non-Adjudicated Submissions*
 * For a CHIP SPA submission that is not in Approved, Disapproved or Withdrawn status, the *Submission Withdraw* checkbox should be editable by the Super User.

 * Only the Super User can check the Submission Withdraw checkbox and proceed with the withdrawal process.

*Withdrawal Action Hidden for Adjudicated Submissions*
 * For a CHIP SPA submission that is in Approved, Disapproved or Withdrawn status, the *Submission Withdraw* checkbox should be read only for all users.

 * The Super User cannot check the Submission Withdraw checkbox and proceed with the withdrawal process.

*Prevent Withdrawal Outside the UI*
 * If a withdrawal is attempted through a direct action, integration, or API for an adjudicated submission, the system blocks the withdrawal.

 * The system displays a message indicating that the submission cannot be withdrawn after adjudication.{*}{color:#00875a}- This requirement does not apply for the UI side. Only super users are allowed to withdraw a SPA, prior to adjudication. All other users do not see the edit icon to withdraw a SPA. Also, State Users cannot take any actions in OneMac on an Approved or Disapproved SPA so they wouldn't be able to withdraw it either.{color}{*}
 ** {color:#172b4d}If a withdrawal action is attempted directly via the API, the system blocks the action and the following message applies "Withdrawal not allowed after Adjudication"{color}

*Audit History*
 * The withdrawal action is captured in the audit trail.

 * The audit history includes the user or Integration, date/time, action details, and -withdrawal reason/notes- when provided.

**Description:**

As a Super User,
I want the withdrawal action to be available only for CHIP SPA submissions that have not been adjudicated,
so that submissions already finalized by CMS cannot be incorrectly withdrawn.

### OMO-2712: QA only: CHIP | Intake | Withdraw Submission (Test Passed)

**Acceptance criteria:**

*Given* I am a Super User or the Integration is processing an eligible CHIP SPA submission,
*When* the withdrawal action is initiated and confirmed,
*Then* the submission is updated to Withdrawn and is no longer considered an active submission for review, subject to the following criteria:

*Initiate and Confirm Withdrawal*
 * Only a *Super User* or *Integration* can initiate the Withdraw Submission action.

 * -The user can provide a withdrawal reason in the notes.-

 * -The system requires confirmation before completing the withdrawal.-

 * -Upon confirmation,- the submission status is updated to {*}Withdrawn{*}.

-*Cancel Withdrawal*-
 * -If the Super User cancels the withdrawal confirmation, the submission status remains unchanged.-

 * -No withdrawal action is recorded when the confirmation is canceled.-

*Impact of Withdrawal*
 * The review clock stops immediately upon withdrawal. _(Clock management is covered in the Clock Management epic.)_

 * A withdrawn submission is no longer eligible for adjudication or approval/disapproval.

 * A withdrawn submission is excluded from active workload queues.

 * The submission is clearly identified as *Withdrawn* and {*}no longer under review{*}.

-*Withdrawal Validation*-
 * -The system prevents withdrawal of an ineligible submission, such as a submission that is already withdrawn or finalized/adjudicated.-

 * -When a user attempts to withdraw an ineligible submission, the system displays an appropriate error message, such as: *"This submission cannot be withdrawn because it is already withdrawn or adjudicated."*-

-*Audit History*-
 * -The withdrawal action is captured in the audit trail.-

 * -The audit history includes the user or Integration, date/time, action details, and withdrawal reason/notes when provided.-

*Viewing Withdrawn Submissions*
 * Withdrawn submissions remain viewable to authorized users.

 * Withdrawn submissions are displayed in a read-only state.

 * Users cannot perform active review or adjudication actions on a withdrawn submission.

**Description:**

As a Super User or Integration,
I want to withdraw an eligible CHIP SPA submission, with the submission status and related review activities updated accordingly,
so that the record accurately reflects that the submission is no longer being pursued or considered for approval/disapproval.

### OMO-2714: QA only: CHIP | Intake | Prevent Further Review Activity/Edits, Allow Notes (Test Passed)

**Acceptance criteria:**

*Given* a CHIP SPA submission has been withdrawn,
*When* a user attempts to edit the submission, perform a review activity, or add a note,
*Then* the system prevents substantive changes and review activities while allowing notes to be added according to the following criteria:

*Editing Is Blocked on a Withdrawn Submission*
 * Users cannot edit submission fields on a withdrawn submission, including fields such as Subject, Description, or assignments.

 * -The system displays a message indicating that the submission is withdrawn and locked from edits.-

*Review Activities Are Blocked on a Withdrawn Submission*
 * Users cannot perform review activities on a withdrawn submission, including assigning SRT members, issuing an RAI, or performing adjudication activities.

 * -The system displays a message indicating that review activities cannot be performed on a withdrawn submission.-

*Adding Notes Is Allowed on a Withdrawn Submission*
 * Users can add notes to a withdrawn submission.

 * Notes are saved successfully to the record.

 * Adding a note does not change the withdrawn status or reactivate the submission.

**Description:**

As a system,
I want to prevent further review activities and substantive edits on a withdrawn CHIP SPA submission while still allowing users to add notes,
so that the record remains protected from substantive changes while still supporting

### OMO-2853: QA Validation - CHIP | Intake | 1.4 Withdraw a Submission (To Do)

**Acceptance criteria:**

# System displays the withdrawal action only for submissions that have not been adjudicated. 
 # System updates the submission status to Withdrawn after the withdrawal is confirmed. 
 # System stops the clock when the submission is withdrawn. 
 # System prevents further review activities and edits on a withdrawn submission. User can continue to add notes. 
 # Super User can reverse the withdrawal. 
 # The withdrawn submission remains available in SMART for historical reference and reporting. 
 # System retains the submission data and history after the submission is withdrawn

### OMO-3319: CLONE - MED SPA + CHIP SPA - Automatically Update SPA Status to Withdrawn Based on OneMAC Withdrawal Event (Canceled)

**Acceptance criteria:**

*Given* a One-Mac integrated MED SPA or CHIP SPA record exists in SMART 
*And* a OneMAC event with the event type *"withdraw-package"* is received
*When* SMART processes the withdrawal event
*Then* the system sets the *Submission Withdrawn* checkbox to {*}True{*}, and populates the *Submission Withdrawn Date* field with the withdrawal timestamp received from OneMAC, and updates the SPA status to *Withdrawn.*
*And* the system records the changes in field history tracking for the SPA record.

**Description:**

As a SMART user, 
I want SMART to automatically update a SPA record to *Withdrawn* when a withdrawal Inbound event is received from OneMAC, 
So that the SPA status and withdrawal information remain synchronized between OneMAC and SMART without requiring manual intervention.

### OMO-3351: CHIP SPA - "Submission Withdrawn" checkbox is editable for adjudicated SPA for super user (Test Passed)

**Description:**

"Submission Withdrawn" checkbox is editable for adjudicated SPAs for super user:
 # For Withdrawn SPA - "Submission Withdrawn" checkbox is editable. When navigated to a withdrawn SPA, the checkbox for withdraw submission is editable. User is able to uncheck it and save the change. *Expected* - Per AC - "For a CHIP SPA submission that is in Approved, Disapproved or Withdrawn status, the *Submission Withdraw* checkbox should be read only for all users."
 # For Approved and Disapproved SPAs - "Submission Withdrawn" checkbox is editable. *Expected* - Per AC - "For a CHIP SPA submission that is in Approved, Disapproved or Withdrawn status, the *Submission Withdraw* checkbox should be read only for all users."

### OMO-3359: CHIP SPA | Intake | Flexipage submission withdrawn field readonly (Test Passed)

### OMO-3380: CHIP SPA - "Submission Withdrawn" Issues (Test Passed)

**Description:**

'-Issue1: As per user story OMO-2712 The Super User has no Conformation message displayed when selected to Withdraw the SPA. Similarly there is no cancel in conformation- {color:#de350b}This is not an issue {color}

-Issue2: When status changed from Withdrawn to Disapproved, two editable "Submission Withdrawn" fields are displayed. Also Withdrawn Date is still displayed when the SPA is in Disapproved Status or any other status- {color:#de350b}This is not an issue {color}

-Issue3: The error message in the User Story is *"This submission cannot be withdrawn because it is already withdrawn or adjudicated."* and on the application it is displayed as **- 
-*"Review the errors on this page.*-
-Withdrawal not allowed after Adjudication"- - {color:#de350b}This is not an issue, the message currently displayed is accurate.{color}

Issue4: Users can take action on the SPA and able to edit and review all the sections in the SPA - {color:#00875a}Only super users should be able to edit the SPA record after adjudication. Only notes should be editable by other users, after adjudication {color}

Issue5: SRT Review section is editable – {color:#00875a}Only super users should be able to edit the SPA record after adjudication. Only notes should be editable by other users, after adjudication {color}

### OMO-3544: UAT: Unable to Withdraw a CHIP SPA and Medicaid SPA in UAT from Adjudication tab (On Hold)

**Description:**

Issue Description: In UAT, users are unable to withdraw a CHIP SPA from the Adjudication tab. CHIP SPAID in UAT: [DE-26-1111-KP18 |https://cmsapps5--cmcsmcuat.sandbox.lightning.force.com/lightning/r/a0uSL000002RdP7YAK/view]and Med SPAID: DE-26-1111-KP19     

Steps to Reproduce:
. Open a CHIP SPA in UAT, also Medicaid SPA in UAT
. Navigate to the Adjudication tab.
. Attempt to withdraw the SPA.
. Observe that the withdrawal cannot be completed.

Actual Result: CHIP SPA cannot be withdrawn from the Adjudication tab.

Expected Result: User should be able to successfully withdraw the CHIP SPA from the Adjudication tab.


## OMO-1507: CHIP | Review | 2.1 Enter Data on Details Tab (Implementing)

### OMO-1333: Add Early Engagement Call Date Field to CHIP SPA Record (Test Passed)

**Acceptance criteria:**

* System displays a field labeled “Early Engagement Call Date” on the CHIP SPA record.
 * Field is editable by General CMS User
 * Field UI supports calendar picker
 * Field is optional
 * Field is between
 ** Early Engagement Call Held
 ** Reason for No Early Engagement Call Held
 * Applies to only CHIP SPA
 * General User Read Only
 * General User
 * Superuser

**Description:**

As a user,
I need the ability to capture the Early Engagement Call Date on a CHIP SPA record
so that communication milestones with the state are accurately recorded and tracked.

### OMO-2333: Update Types and Subtypes in OneMAC SMART – CHIP SPA (Test Passed)

**Acceptance criteria:**

*As a* Dev team,
*Given* the {color:#0747a6}*attached file lists the Types and Subtypes*{color} that need to be added,
*When* I update the list,
*Then* all Types and Subtypes match the attached list exactly.

 

Note: Please find the attachment

**Description:**

*As a* Dev,
*I want to* update/add the following Types and Subtypes for CHIP SPAs,
*so that* CHIP SPA submissions can be correctly categorized using the full, current set of values

### OMO-2520: CHIP SPA | Review | Require New Priority Code Rationale for Every Priority Code Change for CHIP SPA (Test Passed)

**Acceptance criteria:**

*Given* a CHIP SPA record is created or the Priority Code is updated,
*When* the Priority Code is created, changed, or saved,
*Then* the system applies the appropriate defaulting, rationale, validation, and history-tracking rules as follows:

*Autopopulation*
 * When a CHIP SPA record is created, the *Priority Code* automatically defaults to *P2* and remains editable.

 * When a CHIP SPA record is created, the *Corresponding Page Review Complete* field automatically defaults to *Not Applicable* and remains editable.

 * The Day 10 blocking message for Priority Code does not display while the Priority Code remains at its system-autopopulated value of P2.

*Priority Code Rationale*
 * When the Priority Code has not been changed, the Priority Code Rationale is not required and may remain blank or be updated.
 * After the Priority Code has been changed, a new rationale is required for each subsequent Priority Code change.

 * If the Priority Code is changed again and the Priority Code Rationale has not been updated, the system displays the error: *"Priority Code Rationale must be updated when the Priority Code is changed."*

 * The submission cannot be saved until the required new rationale is provided.

*Field History Tracking*
 * Each Priority Code change is recorded and retained through Field History Tracking.

 * Each corresponding Priority Code Rationale change is also recorded and retained.

 * Multiple Priority Code changes over the life of the submission are recorded as separate history entries so that the history provides a traceable record of each update and its corresponding rationale.

 

{*}Note{*}: Priority Code business rules (defaulting, rationale requirements, and history tracking) mirror those used for Medicaid SPA to ensure consistency across programs.

**Description:**

As a user,
I want the system to require a new rationale each time the Priority Code is changed after the initial change,
so that there is a clear audit trail documenting the reason for each Priority Code update.

### OMO-2728: QA Validation: Field Validation & Error Messaging for CHIP SPA Review (Test Passed)

**Acceptance criteria:**

*Given* a user is entering or updating data in a field on the Details tab with a configured business rule,
*When* the data is entered and the record is saved,
*Then* the system validates the entry as follows:
 * Data that meets the field's configured validation criteria is accepted without error.
 * Data that does not meet the field's configured validation criteria triggers an error message, and the invalid entry is not saved.
 * When an invalid entry is corrected to meet the validation criteria, the error message clears and the corrected data is accepted.

 

Note:

Please refer to confluence page link - https://confluenceent.cms.gov/spaces/CMCSMAC/pages/1503989634/Error+Validation+for+SPA+and+Waivers+in+SMART

**Description:**

*As a* system,
*I want to* validate data entered into Details tab fields according to configured business rules and show an error when data is invalid,
*so that* the submission record only contains accurate, correctly formatted data.

### OMO-2730: CHIP SPA | Review | QA: Notes Section Tab CHIP SPA Detail Page (Test Passed)

**Acceptance criteria:**

*Given* I am viewing a CHIP SPA record and have access to the Notes tab on the Details page,
*When* I enter, save, view, or edit a note,
*Then* the system manages the notes according to the following criteria:
h3. Notes Entry and Display
 * The *Details* page includes a *Notes* tab for the CHIP SPA submission.

 * All users can add notes relevant to the submission's review. Except read only user

 * When a user saves a note, the note is saved and associated with the CHIP SPA record.

 * Previously saved notes are displayed in the Notes tab when the user views the record.

 * Saved notes remain associated with the CHIP SPA submission for future reference.

h3. Notes Edit Access
 * Only a *Super User* can *edit/delete* a previously saved note.

 * A Super User can update an existing note when needed (Ex: Any error they want to correct).

 * The system saves and displays the updated note after the Super User makes an edit.

 * Editing a note does not remove or change the CHIP SPA submission's other information.

**Description:**

As a user,
I want to enter notes in the Notes tab of the Details page for a CHIP SPA submission,
so that I can capture context or comments relevant to the submission's review, while ensuring saved notes can only be edited by a Super User.

### OMO-2731: CHIP SPA |Review | QA: Audit History - CHIP SPA History (SRT Assignment,Type/Subtype,Financial and Con/Adj) (Canceled)

**Acceptance criteria:**

*Given* changes are made to a CHIP SPA submission — SRT Assignment, Type/Subtype selection, Financial Tab fields, and Concurrence and Adjudication activities,
*When* I access the audit history view for that record,
*Then* I can see a clear, traceable, chronological log of what changed, who changed it, and when, covering the following areas:

-*SRT Assignment Changes*-
 * -Each SRT assignment update is logged with user, date/time, original value, and updated value.-

 * -Multiple changes to the SRT assignment are each logged separately, in chronological order.-

-*Type/Subtype Selection Changes*-
 * -Each Type/Subtype field update is logged with user, date/time, original value, and updated value.-

 * -Multiple changes to the same field are each logged separately, in chronological order.-

-*Financial Tab Field Changes*-
 * -Each Financial Tab field update is logged with user, date/time, original value, and updated value.-

 * -Multiple changes to the same field are each logged separately, in chronological order.-

*Concurrence & Adjudication Activities*
 * Concurrence assignment or decision creation/updates are logged with user, date/time, original value, and updated value.

 * Adjudication assignment or decision creation/updates are logged with user, date/time, original value, and updated value.

*Viewing*
 * All logged changes are viewable in a single audit history view for the record, presented in chronological order.

**Description:**

As a user,
I want to see an audit history of changes made to a CHIP SPA/Waiver submission, including SRT Assignment, Type/Subtype selection, Financial Tab fields, and Concurrence and Adjudication activities,
so that there's a clear, traceable record of what changed, who changed it, and when..

### OMO-2759: CHIP SPA | Review | Audit History for all CHIP SPA functionality (Test Passed)

**Acceptance criteria:**

{color:#de350b}*Per Pre-refinement on 10/19/2026, merging overall FHT func into this story for all sub tables -* {color}

*Given* changes are made to a CHIP SPA record,
*When* I access the audit history view for that record,
*Then* I can see a clear, traceable, chronological log of what changed, who changed it, and when, covering the following areas:
 * Long text area and rich text field changes are tracked using custom child objects.
 * A new audit record is created each time a long text or rich text field is updated.
 * Each audit record captures:
 ** Date and time of change
 ** User name
 ** Field name
 ** Original value
 ** New value
 * Audit records are read-only and cannot be edited or deleted.
 * Audit records are associated to the parent SMART record 
 * Existing long text content is preserved when new updates are added.
 * The field history tracking tab on the SPA record displays the history for the Details section, the SRT Details section as well as the RAI Details section
 ** Each of these sections also display their specific field history tracking for the specific records
 *** 1. SPA or Waiver History
 *** 2. Submission Review Team History 
 *** 3. Request For Additional Information History.  
 * Add the new field by name "Related Record", as the first field, to the two new tables for Field History Tracking
 ** 2. Submission Review Team History
 ** 3. Request For Additional Information History

 
|Details|Subject|Field Length|
|Details|Description|131072|
|Details|Priority Code Rationale|131072|
|Details|Missing Information|131072|
|Details|SPA Blocked by Pending Submission|131072|
|Details|Concurrent Submission|32768|
|Details|Outstanding Issues|131072|
|SRT Details|RAI Questions|32768|
|RAI Details|Consolidated RAI Questions|131072|

*{color:#de350b}Per Pre-refinement on 10/19/2026, adding functionality to add/remove SRT members from OMO-2700 to this story{color}* 
*Updating an Existing Assignment*
 * The terminology for SRT assignment actions is updated to "{*}Add{*}" or "{*}Remove{*}", instead of "Activate" or "Deactivate"
 * Update permissions for SRT Assignments
 ** Only active SRT members assigned to the specific SPA can re-add SRT members - Add a new validation Rule

 * User can update an assigned review team member's role or assignment notes before review completion.

 * The updated role or notes are saved to the CHIP SPA record.

*Making a Review Team Member Inactive*
 * User can mark an active review team member as inactive before review completion.

 * The member's status is updated to inactive.

 * The inactive member no longer appears as an active reviewer for the CHIP SPA.

*Attempting to Deactivate a Member After Adjudication*
 * Once the CHIP SPA has been adjudicated, the system prevents users from making review team members inactive.

 * -The system displays a message indicating that review team assignments cannot be modified after review completion.-

**Description:**

*As a* user,
*I want* to see an audit history of changes made to SRT and CPOC review progress on a CHIP SPA, including RAI question status and review recommendations,
*so that* there's a clear, traceable record of what changed, who changed it, and when.

### OMO-2855: QA Validation - CHIP | Review | 2.1 Enter Data on Details Tab (Test Passed)

**Acceptance criteria:**

# User can access the Details tab from a CHIP SPA record. 
 # User can enter data into editable fields on the Details tab. 
 # System displays existing submission information on the Details tab. 
 # User can update editable fields on the Details tab. 
 # System saves updates made to Details tab fields. 
 # Saved values are displayed on the CHIP SPA record after save. 
 # System-calculated and read-only fields cannot be edited by the user. 
 # System validates data entered into fields according to configured business rules. 
 # System displays an error message when invalid data is entered. 
 # System displays the Blocked by Pending Submission and Concurrent Submissions fields in the Submission Information section. 
 # System defaults the Corresponding Page Review field to Not Applicable, and the field can be updated. 
 # User can enter notes in the Notes section. 
 # System retains entered and updated values after the record is saved. 
 # System maintains an audit history of changes, including user, date/time, original value, and updated value

### OMO-3085: CHIP SPA | Review | QA Validate: Financial Information Tab, Budget Information Section fields (Test Passed)

**Acceptance criteria:**

*As a* user,
*Given* I’m viewing a CHIP SPA record,
*When* I open the Financial Information tab,
*Then* the Budget Information section is displayed and its fields behave as follows:

*_Tab and Section_*
 * The Financial Information tab is available on the CHIP SPA record.
 * The Budget Information section is displayed on the tab and can be expanded and collapsed.

*_Budget Information Section_*
 * The following fields are displayed:
 ** Impact Year 1 (Picklist)
 ** Impact Year 1 Value
 ** Impact Year 2 (Picklist)
 ** Impact Year 2 Value
 * The following *checkbox fields* are displayed:
 ** Appropriations
 ** CPE
 ** IGT
 ** Provider Tax
 ** Other

**Description:**

*As a* user,
*I want to* validate the Financial Information tab and its Budget Information section on the CHIP SPA detail page,
*so that* all budget fields are present, labeled correctly, and working as expected.

### OMO-3332: CHIP SPA - Priority Code Rationale is expected when code is changed to None (Canceled)

**Description:**

CHIP SPA - Priority Code Rationale is expected when code is changed to None.

When Priority code is changed to None, the following error is shown upon Save:

"Priority Code Rationale must be updated when the Priority Code is changed."

### OMO-3394: CHIP SPA - Missing field under Details tab (Test Passed)

**Description:**

CHIP SPA - Missing field under Details tab

The following field is missing under Details tab for a new SPA (per the AC mentioned in OMO-2727)

Submission Information:
Early Engagement Call Date (new field)

### OMO-3460: Intake section is missing on CHIP SPA - Details Page (Test Passed)

**Description:**

CPOC/Super User marks Intake Complete under Review Tab.

Expected: Conditional Visibility - Read-only Intake section should display under details tab after Intake is marked complete under Review Tab

Actual: Intake section is missing on Details tab

 

Screenshot attached: CHIP SPA vs Med SPA

### OMO-3630: Med & CHIP SPA - Milestones field for 15th day is missing for Adjudicated SPAs for all users except for Super User (To Do)

**Description:**

Med & CHIP SPA - Milestones field for 15th day is missing for Adjudicated SPAs for all users except for Super User

+Steps to reproduce:+
 # Login as any user (except for Super user).
 # Navigate to an adjudicated SPA - Eg: MD-26-1113-VK01 (CHIP), AL-26-1028-VKM1 (Medicaid)
 # Verify the field for 15th Day under Milestones section.

{+}Actual Result{+}:

Milestones field for 15th day is missing.

{+}Expected Result{+}:

Milestones field for 15th day should be displayed.

### OMO-777: CHIP SPA | Review | Update SRT/CPOC Review Page for CHIP SPA (Test Passed)

**Acceptance criteria:**

*Given* I am viewing a CHIP SPA record and navigate to the Review tab,
*When* I access the SRT Review page,
*Then* the page displays the appropriate CHIP-specific review information and functionality in the following sections:
h3. SRT Information
 * The Review tab includes an *SRT Information* section.

 * The section displays the applicable SRT/CPOC information associated with the CHIP SPA submission.

h3.  *Submission Review Team -(90-Day Clock)-  - {color:#de350b}label update is covered under a separate ticket --{color}* 
 * Columns details: SRT, CPOC, Consulting SME, Group, Division, Review Assignment,Review Progress

*Intake*
 * Intake Complete (Checkbox)
 * Intake Complete Date
 * Intake Completed By

h3. Assign Submission Review Team ?
 * The Review tab includes an *Assign Submission Review Team* section.

 * User can search for SRT/CPOC users by name or email.

 * User can select a *Group* from a dropdown list.

 * The *Division* dropdown displays divisions applicable to the selected Group.

 * User can select a Division from the dropdown.

 * User can use the selected search criteria to find applicable SRT/CPOC users.

 * User can select and assign SRT/CPOC users to the CHIP SPA submission.

 * Assigned SRT/CPOC users are reflected in the *SRT Information* section.

h3. RAI Information 
 * -The Review tab includes an *RAI Information* section under that RAI questions (For CHIPS SPA this RAI Questions is removed) and RAI details sections displays.- 

 * -SRT/CPOC users can enter RAI questions based on their review of the CHIP SPA submission.-

 * -The CPOC can review and consolidate questions submitted by SRT/CPOC users.-

 * -The CPOC can submit the consolidated RAI questions to the state.-

 * -The page displays the applicable {color:#172b4d}*RAI questions and RAI response details*{color} associated with the submission under review tab in SMART.-

h3. Notes
 * The Review tab includes a *Notes* section.

 * User can enter notes relevant to the CHIP SPA submission's review.

 * Saved notes remain associated with the CHIP SPA record.
 * Previously entered notes are displayed in the Notes section when the user views the Review tab.
 * SRT/CPOC can only enter the Notes but cannot edit only super user can edit Notes if needed.

h3. Review Information Display
 * CHIP-specific SRT review information is displayed in a clear and organized layout.

 * The Review tab allows users to view the current SRT/CPOC assignments, RAI questions, RAI response details, and review notes from a single page.

 

Note: {color:#de350b}RAI Questions sections will be removed  for CHIP SPA{color} - [https://jiraent.cms.gov/browse/OMO-2929]

Dev: *Submission Review Team (90-Day Clock)*

**Description:**

As a user,
I want the CHIP SPA SRT Review Detail page to display CHIP-specific review information, including SRT/CPOC assignments, RAI information, and a Notes section,
so that I can efficiently review, manage, and track CHIP SPA submissions without confusion or missing information.


## OMO-1533: CHIP | Review | 2.3 Clock Management (Implementing)

### OMO-2857: QA Validation - CHIP | Review | 2.3 Clock Management (To Do)

**Acceptance criteria:**

# System displays the 90-day CHIP SPA review clock and elapsed review days. 
 # System pauses the 90-day clock when an RAI is issued. 
 # System retains the elapsed days accrued when the clock is paused. 
 # System resumes the 90-day clock when an RAI Response Received Date is recorded. 
 # The 90-day clock resumes from the day on which it was paused. 
 # System calculates and displays elapsed days for the 90-day clock. 
 # System displays the RAI Issue Date and RAI Response Received Date. 
 # System pauses the 90-day clock when an RAI response is withdrawn. 
 # When a state withdraws an RAI response, the clock will reset back to its original time when the RAI was issued 
 # CHIP SPA can have multiple RAIs within the one 90-day clock 
 # System stops the 90-day clock when the submission is adjudicated. 
 # System stops the 90-day clock when the submission is withdrawn. 
 # System retains historical data for all clock and RAI activities after adjudication or withdrawal. 
 # System maintains an audit history of changes, including user, date/time, original value, and updated value

### OMO-3028: CHIP SPA | Review | Update "Submission Review Team" section need to be labeled as “90-Day Clock Review" (Test Passed)

**Acceptance criteria:**

*There is not First and Second clock for CHIP so this section needs to say 90-Day Clock Review*

 
 * *Given* I am viewing a CHIP SPA record and navigate to the *Review* tab,

 * *When* the Submission Review Team section is displayed,

 * *Then* the system shall display the section with the label *“90-Day Clock Review”*

 * The *90-Day Clock Review* section shall display the applicable Submission Review Team information for the CHIP SPA submission.

 * The existing Submission Review Team functionality and information shall remain unchanged; only the section label need to be updated to *“90-Day Clock Review”*

**Description:**

*As a* user reviewing a CHIP SPA submission,
*I want* the Submission Review Team section to be relabeled as *“90-Day Clock,”*
*so that* the section accurately reflects the CHIP SPA review process.

### OMO-3246: CHIP SPA | Review | The SRT Review table name should be "90 Day Clock Review" (Test Passed)

**Description:**

Issue #1: The SRT Review table name should be "90 Day Clock Review".

Issue #2: Detail tab of CHIP SPA is missing "90 Day Clock Review" table.

### OMO-3308: MED SPA - Withdraw Checkbox and Status Not Getting Updated in SMART (Test Passed)

**Description:**

Issue #1: MEDSPA withdrawal event is not updated from OneMAC to SMART. After Withdraw SPA is performed in OneMAC, the Withdraw checkbox and status are not updated in SMART. Attached screenshots for reference. SPAID: MD-26-1026-KP13
-Issue #2: For CHIPSPA, not seeing the Withdraw SPA option in OneMAC. Attached screenshots for reference. SPA ID: MD-26-1026-KP14, MD-26-1026-KP15-

### OMO-3327: CHIP SPA | Review | Redeploy CHIP SPA Lightning page (Test Passed)

**Description:**

Issue #1: The SRT Review table name should be "90 Day Clock Review"

### OMO-3410: CHIP SPA | Review | Create Split SPA for CHIP SPA - With Updated Statuses (Test Passed)

**Acceptance criteria:**

*As a* CMS Super User,
*Given* I'm viewing a CHIP SPA record in SMART,
*When* the SPA is in an eligible workflow status,
*Then* the Split SPA action is available, according to the following rules:

*_Split Action Availability_*
 * Split SPA action is available for: Intake Needed, Pending, Pending RAI.
 * Split SPA action is *not* available when the SPA is in any of the following statuses: Pending Concurrence, Pending Approval, Pending Disapproval, Approved, Disapproved, Withdrawn.

**Description:**

As a SMART Super User, I want to initiate a Split SPA (CHIP) from an existing SPA record in SMART, so that SMART creates a new Split SPA -and initiates creation of the corresponding SPA record in OneMAC-


### OMO-2707: CHIP SPA | Review | 90-Day Clock Pause & Resume (Canceled)

**Acceptance criteria:**

*Given* a CHIP SPA review clock is active, paused, or resumed,
*When* a business day passes,
*Then* the system updates the elapsed review days based on the current clock status as follows:

*Clock Accrues Days While Active*
 * When the review clock is active and not paused, the elapsed days count increases by one for each applicable business day.

*Clock Stops Accruing While Paused*
 * When the review clock is paused, the elapsed days count does not increase while the clock remains paused.
 * The following fields are cleared out when the clock for CHIP SPA pauses, while an RAI has been issued:
   * The Days on Clock and Days Remaining fields are cleared out
   * The 90th Day is cleared out
   * The Milestone Date fields are cleared out
   * The Alert Date 1, Alert Date 2 and Alert Date 3 fields are cleared out
 * The fields above need to be re-calculated to resume the accrual based on how long the record was on RAI.

*Clock Resumes After Pause*
 * When a paused review clock is resumed, the elapsed days count resumes increasing from where it left off for each applicable business day.
 * Days that occurred while the clock was paused are not added to the elapsed days count.

**Description:**

As a system, I want to continue accruing days on the review clock unless it is explicitly paused, so that the elapsed time accurately reflects ongoing active review periods.

### OMO-2708: CHIP SPA | Review | Adjudication 90-Day Clock Impacts (Canceled)

**Acceptance criteria:**

*Given* a CHIP SPA review clock is active and a qualifying trigger event occurs,
*When* an RAI is issued, an RAI response is received, the submission is adjudicated or withdrawn, or a Super User updates the status of a deemed approval submission,
*Then* the system pauses, resumes, or stops the review clock as applicable and records the clock activity as follows:

*Clock Pauses When an RAI Is Issued*
 * When an RAI is issued on a CHIP SPA with an active review clock, the system pauses the clock.
 * The RAI-related clock pause is logged with the date/time and reason or triggering event.

*Clock Resumes After RAI Response*
 * When the state's RAI response is received and recorded, the system resumes the review clock.
 * The clock resumes accruing days from the point at which it was paused.

*Clock Stops When CHIP SPA Is Adjudicated*
 * When a CHIP SPA is adjudicated, the system stops the review clock.
 * The clock activity is logged in Field History Tracking.

*Clock Stops When CHIP SPA Is Withdrawn*
 * When a CHIP SPA is withdrawn, the system stops the review clock.
 * The clock activity is logged in Field History Tracking.

*Clock Stops for Deemed Approval Submission*
 * When a CHIP SPA has exceeded 90 days and is considered a deemed approval, a Super User can update the submission status.
 * When the Super User updates the status, the system stops the review clock.
 * The clock activity is logged in Field History Tracking.

**Description:**

As a system, I want to pause or stop the review clock when specific trigger events occur, including an RAI being issued, adjudication, withdrawal, or a Super User updating the status of a deemed approval submission, so that the clock accurately reflects only active CMS review time.

### OMO-2752: CHIP SPA | Review | RAI Issued / RAI Response Received 90-Day Clock Impacts (Canceled)

**Acceptance criteria:**

*Given* a CHIP SPA submission has an active or paused 90-day review clock,
*When* I view the submission record, or an RAI is issued or responded to,
*Then* the system displays and manages the 90-day clock as follows:

*RAI Dates*
 * If the RAI Issue Date, RAI Response Received Date, or RAI Withdrawal Date falls on a weekend or federal holiday, the system recalculates it to the next business day.

*Pause 90-Day Clock When RAI Is Issued*
 * When the RAI Issue Date is recorded, the 90-day clock pauses.
 * Days on Clock and Days Remaining accrued up to the pause are retained and displayed unchanged.
 * The RAI Issue Date is displayed on the submission record.
 * The SPA status changes to Pending RAI.
 * Example: Clock Start Date is Monday, Jan 1, and the RAI Issue Date is Tuesday, Jan 30. The clock is paused with Days on Clock = 29 and Days Remaining = 61, and both values stay the same while paused.

*Resume 90-Day Clock on RAI Response Received*
 * When the RAI Response Received Date is recorded, the 90-day clock resumes.
 * The 90-day clock resumes from the Days on Clock value it had at the point of pause, not from zero.
 * A response received on a weekend or federal holiday resumes the clock on the next business day.
 * The RAI Response Received Date is displayed on the submission record.

**Description:**

As a user, I want to see the 90-day review clock and elapsed days, with the 90-day clock pausing when an RAI is issued and resuming when a response is recorded, so that the single 90-day clock accurately reflects active review time throughout the RAI process.

### OMO-2755: CHIP SPA | Review | RAI Withdrawal 90-Day Clock Impacts (Canceled)

**Acceptance criteria:**

*Given* a CHIP SPA's review clock had resumed after an RAI response was recorded,
*When* the state withdraws that RAI response,
*Then* the system applies the following rules:

*Clock Pause on RAI Response Withdrawal*
 * When the state withdraws an RAI response, the clock pauses.
 * The state withdraws the response on a weekend: the RAI Withdrawal Date is recorded as the next business day. The clock pauses and the status returns to Pending RAI. No days accrue until a new response is received.

*Clock Reset to Original RAI Issue Point*
 * When the clock pauses due to a withdrawn RAI response, the elapsed days reset back to the value they were at when the most recent RAI was originally issued.
 * Example: The RAI was issued at 20 Days on Clock / 70 Days Remaining. The response resumes the clock from 20. Ten days later the clock shows 30 / 60. When the state withdraws the response, the clock resets to 20 / 70 and is paused.

**Description:**

As a user, I want the 90-day clock to pause and reset when a state withdraws an RAI response, so that the clock accurately reflects an RAI that is open again.

### OMO-2852: QA Validation - CHIP | Intake | 1.3 Clock Management (To Do)

**Acceptance criteria:**

 # System starts the 90-day CHIP SPA review clock using the Initial Submission Date as Day 0.
 # System calculates and displays the current elapsed days for the 90-day clock.
 # System continues accruing days unless the clock is paused.
 # The clock is paused when an RAI is issued, the CHIP SPA is adjudicated or withdrawn, or a Super User updates the status of a deemed submission.
 # System displays the elapsed review days on the CHIP SPA record.

### OMO-3377: CHIP SPA | Review | Multiple RAIs 90-Day Clock Impacts (Canceled)

**Acceptance criteria:**

*Given* a CHIP SPA already has one completed RAI record,
*When* a user creates a new RAI,
*Then* a second, separate RAI record is created, and each record is independently tracked as follows:

*Multiple RAI Records*
 * A second (or subsequent) RAI record is created when a new RAI is initiated on the same submission.
 * Each RAI record maintains its own issue date, questions, and response data, independent of the others.
 * Each RAI's Issue Date and Response Received Date are tracked and displayed individually on the submission record.

*RAI Record ID Format*
 * Each RAI record's ID follows the format [Submission ID]-RAI-[sequence number] (e.g., CA-2342-12-RAI-1, CA-2342-12-RAI-2).
 * The sequence number increments with each new RAI record created on the submission.

*Multiple RAIs Within One 90-Day Clock*
 * When a second (or subsequent) RAI is issued, the clock pauses again, using the same overall 90-day clock.
 * Elapsed days reflect the cumulative active review time across all RAIs, not a reset count per RAI.

*Resetting SRT Records for a New RAI*
 * When a response is received from the state on the previous RAI, the system clears the RAI fields on each SRT member's SRT record (e.g., RAI question status, completeness status, and previously entered questions).
 * When the RAI fields are cleared, the Review Progress status on each SRT record resets to "Assigned," so SRT members are prompted to re-engage for the new RAI.

Note: We cannot track individual questions to each RAI but can have consolidated questions. SPIKE story to review the RAI: OMO-1530.

**Description:**

As a user, I want the system to support multiple, independently tracked RAI records per submission within a single 90-day clock, with SRT review progress reset for each new RAI, so that each round of questions and responses is tracked cleanly, and no stale data carries over from a prior RAI.

### OMO-3465: CHIP SPA status is updated to Pending - First Clock when Intake is marked Complete (Test Passed)

**Description:**

Super User/CPOC marks Intake Complete.

Expected: SPA Status should update to Pending.

Actual: SPA status is updated to Pending - First Clock.

### OMO-3533: CHIP SPA - Calculate / Manage 90-Day Review Clock (First RAI) (Testing)

**Acceptance criteria:**

**Initial Clock Calculation**
 * *Given* a CHIP SPA has an Initial Submission Date, *when* the review clock is initiated, *then* the system:
   * Sets the Days on Clock based on elapsed active days from the Initial Submission Date.
   * Sets Days Remaining = 90 - Days on Clock.
   * Calculates the 90th Day based on the Initial Submission Date, adjusting for weekend or recognized holiday, to move the 90th Day to the next business day.

**When the (First) RAI Is Issued**
 * *Given* the CHIP SPA review clock is actively accruing, *when* an RAI is issued and RAI issued date is added/updated, *then* the system:
   * Pauses clock accrual as of the RAI Issued Date.
   * Days on Clock = RAI Issued Date - Initial Submission Date.
   * Days Remaining = 90 - Days on Clock.
   * Clears the 90th Day.
   * Updates the SPA status to Pending RAI.
   * Prevents Days on Clock and Days Remaining from changing while the clock remains paused.
   * The Initial Submission Date shouldn't be editable for all users including Super users. (added per discussion with Anthony on 11/24)

**When the (First) RAI Response Is Received**
 * *Given* the clock is paused for an RAI, *when* the RAI Response is received and RAI Response Received date > RAI Withdrawn Date, *then* the system:
   * Resumes clock accrual on the RAI Response Received Date.
   * Begins increasing Days on Clock as of RAI Response Received Date: (Current Date - RAI Response Received Date) + (RAI Issued Date - Initial Submission Date).
   * Begins decreasing Days Remaining as of RAI Response Received Date: 90 - Days on Clock.
   * Recalculates the 90th Day to [Current date + Days Remaining], adjusting for weekend/holiday to fall on the next business day, if applicable.
   * Updates the Status of the CHIP SPA to Pending.
   * The Initial Submission Date and RAI Issue Date shouldn't be editable for all users including Super users. (added per discussion with Anthony on 11/24)

**When the (First) RAI Response Is Withdrawn**
 * *Given* the First RAI Response was received and the clock resumed, *when* that RAI Response is withdrawn and RAI Response Withdrawn date > RAI Response Received Date, *then* the system:
   * Pauses the clock again.
   * Removes the active days that accrued after the withdrawn RAI Response.
   * Resets Days on Clock = [First RAI Issued Date - Initial Submission Date].
   * Resets Days Remaining = [90 - Days on Clock].
   * Clears the 90th Day.
   * Keeps Days on Clock and Days Remaining unchanged until a valid RAI Response is received again.
   * The Initial Submission Date and RAI Issue Date shouldn't be editable for all users including Super users. (added per discussion with Anthony on 11/24)

**When the First RAI Response Is Received Again**
 * *Given* the First RAI Response was withdrawn and the clock is paused, *when* a subsequent valid response is received and RAI Response Received Date > RAI Response Withdrawn Date, *then* the system:
   * Resumes clock accrual on the new RAI Response Received Date.
   * Begins increasing Days on Clock as of RAI Response Received Date: (Current Date - RAI Response Received Date) + (RAI Issued Date - Initial Submission Date).
   * Begins decreasing Days Remaining as of RAI Response Received Date: 90 - Days on Clock.
   * Recalculates the 90th Day to [Current date + Days Remaining], adjusting for weekend/holiday to fall on the next business day, if applicable.
   * The Initial Submission Date and RAI Issue Date shouldn't be editable for all users including Super users. (added per discussion with Anthony on 11/24)

**Description:**

As a SMART user, I want the system to automatically calculate and maintain the 90th Day, Days on Clock, and Days Remaining based on active review days, so that the CHIP SPA statutory review clock accurately reflects active CMS review time and excludes periods when the clock is paused for an RAI.

### OMO-3549: CHIP SPA - Replace Pending - First Clock and Pending Second Clock with Pending (Test Passed)

**Acceptance criteria:**

 * When I submit a CHIP application, the SPA status should be Intake Needed.
 * When I check the Intake Completed checkbox, the SPA status should be Pending.
 * When I enter the RAI Issued Date for the CHIP RAI, the SPA status should be Pending RAI.
 * When I enter the RAI Response Received Date, the SPA status should be Pending.
 * When I enter the RAI Response Withdrawn Date and it is greater than the RAI Response Received Date, the SPA status should be Pending RAI.
 * When I enter the RAI Response Withdrawn Date and the RAI Response Received Date is greater than or equal to it, the SPA status should be Pending.

**Description:**

The Medicaid statuses "Pending - First Clock" and "Pending - Second Clock" map to the CHIP status "Pending".

### OMO-3581: Days On Clock and Days Remaining fields are not visible to any user except Super user (Test Passed)

**Description:**

Env: QA. SPA: CHIP SPA MD-26-1116-V1.

Fields: Days On Clock and Days Remaining are not displayed for any user (Intake CPOC, SRT) except Super User.

### OMO-3712: OMO-3533 Deploy Permission Sets (Test Passed)

**Acceptance criteria:**

*When the (First) RAI Is Issued*
 * *Given* the CHIP SPA review clock is actively accruing, *when* an RAI is issued and RAI issued date is added/updated, *then* the system:
   * Pauses clock accrual as of the RAI Issued Date.
   * Preserves the current Days on Clock and Days Remaining.
   * Clears the 90th Day.
   * Updates the SPA status to Pending RAI.
   * Prevents Days on Clock and Days Remaining from changing while the clock remains paused.
   * The Initial Submission Date should be uneditable. (added per discussion with Anthony on 11/24)

**Description:**

As a SMART user, I want the system to automatically calculate and maintain the 90th Day, Days on Clock, and Days Remaining based on active review days, so that the CHIP SPA statutory review clock accurately reflects active CMS review time and excludes periods when the clock is paused for an RAI.

### OMO-3716: OMO-3533 When the (First) RAI Response Is Received (Canceled)

**Acceptance criteria:**

*When the (First) RAI Response Is Received*
 * *Given* the clock is paused for an RAI, *when* the RAI Response is received and RAI Response Received date > RAI Withdrawn Date, *then* the system:
   * Resumes clock accrual on the RAI Response Received Date.
   * Begins increasing Days on Clock as of RAI Response Received Date.
   * Begins decreasing Days Remaining as of RAI Response Received Date.
   * Recalculates the 90th day to [Current date + Days Remaining], adjusting for weekend/holiday to fall on the next business day, if applicable.
   * Updates the Status of the CHIP SPA to Pending.
   * The Initial Submission Date and RAI Issue Date should be uneditable. (added per discussion with Anthony on 11/24)

**Description:**

As a SMART user, I want the system to automatically calculate and maintain the 90th Day, Days on Clock, and Days Remaining based on active review days, so that the CHIP SPA statutory review clock accurately reflects active CMS review time and excludes periods when the clock is paused for an RAI.

### OMO-3732: OMO-3533 When the (First) RAI Response Is Withdrawn (Canceled)

**Acceptance criteria:**

*When the (First) RAI Response Is Withdrawn*
 * *Given* the First RAI Response was received and the clock resumed, *when* that RAI Response is withdrawn and RAI Response Withdrawn date > RAI Response Received Date, *then* the system:
   * Pauses the clock again.
   * Removes the active days that accrued after the withdrawn RAI Response.
   * Resets Days on Clock = [First RAI Issued Date - Initial Submission Date].
   * Resets Days Remaining = [90 - Days on Clock].
   * Clears the 90th Day.
   * Keeps Days on Clock and Days Remaining unchanged until a valid RAI Response is received again.
   * The Initial Submission Date and RAI Issue Date should be uneditable. (added per discussion with Anthony on 11/24)

**Description:**

As a SMART user, I want the system to automatically calculate and maintain the 90th Day, Days on Clock, and Days Remaining based on active review days, so that the CHIP SPA statutory review clock accurately reflects active CMS review time and excludes periods when the clock is paused for an RAI.

### OMO-3733: OMO-3533 Deploy Permission Sets (Test Passed)

**Acceptance criteria:**

*When the First RAI Response Is Received Again*
 * *Given* the First RAI Response was withdrawn and the clock is paused, *when* a subsequent valid response is received and RAI Response Received Date > RAI Response Withdrawn Date, *then* the system:
   * Resumes clock accrual on the new RAI Response Received Date.
   * Begins increasing Days on Clock as of RAI Response Received Date.
   * Begins decreasing Days Remaining as of RAI Response Received Date.
   * Recalculates the 90th day to [Current date + Days Remaining], adjusting for weekend/holiday to fall on the next business day, if applicable.
   * The Initial Submission Date and RAI Issue Date should be uneditable. (added per discussion with Anthony on 11/24)

**Description:**

As a SMART user, I want the system to automatically calculate and maintain the 90th Day, Days on Clock, and Days Remaining based on active review days, so that the CHIP SPA statutory review clock accurately reflects active CMS review time and excludes periods when the clock is paused for an RAI.

### OMO-3766: CHIP SPA - Calculate / Manage 90-Day Review Clock (Second RAI) (Testing)

**Acceptance criteria:**

**When a Second RAI Is Issued**
 * *Given* the clock has resumed following a prior RAI Response, *when* another RAI is issued and the RAI Issued Date is added/updated, *then* the system:
   * Pauses the clock on the new RAI Issued Date.
   * Days on Clock = (Second RAI Issued Date - First RAI Response Received Date) + (First RAI Issued Date - Initial Submission Date).
   * Days Remaining = 90 - Days on Clock.
   * Preserves all active days accumulated across prior active review periods.
   * Clears the 90th Day.
   * The previous RAI Response shouldn't be able to be withdrawn. (added per discussion with Anthony on 11/24)
   * The Initial Submission Date shouldn't be editable. (added per discussion with Anthony on 11/24)

**When the Second or Subsequent RAI Response Is Received**
 * *Given* the clock is paused for a subsequent RAI, *when* its RAI Response is received AND RAI Response Received Date > RAI Response Withdrawn Date, *then* the system:
   * Resumes clock accrual on the RAI Response Received Date.
   * Days on Clock = (Current Date - Second RAI Response Received Date) + (Second RAI Issued Date - First RAI Response Received Date) + (First RAI Issued Date - Initial Submission Date).
   * Days Remaining = 90 - Days on Clock.
   * Recalculates the 90th day to [Current date + Days Remaining], adjusting for weekend/holiday to fall on the next business day, if applicable.
   * The Initial Submission Date and RAI Issued Date shouldn't be editable. (added per discussion with Anthony on 11/24)

**When the Second RAI Response Is Withdrawn**
 * *Given* the clock resumed following an RAI Response, *when* that response is withdrawn AND RAI Response Withdrawn Date > RAI Response Received Date, *then* the system:
   * Pauses the clock again.
   * Removes the active days accrued as a result of the withdrawn response.
   * Days on Clock = [(Second RAI Issued Date - First RAI Response Received Date) + (First RAI Issued Date - Initial Submission Date)].
   * Resets Days Remaining = 90 - Days on Clock.
   * Clears the 90th Day.
   * Keeps the clock paused until another valid response is received.
   * The Initial Submission Date and RAI Issued Date shouldn't be editable. (added per discussion with Anthony on 11/24)

**When the Second RAI Response Is Received Again**
 * *Given* the Second RAI Response was withdrawn and the clock is paused, *when* a subsequent valid response is received and RAI Response Received Date > RAI Response Withdrawn Date, *then* the system:
   * Resumes clock accrual on the new RAI Response Received Date.
   * Begins increasing Days on Clock as of RAI Response Received Date: (Current Date - Second RAI Response Received Date) + (Second RAI Issued Date - First RAI Response Received Date) + (First RAI Issued Date - Initial Submission Date).
   * Begins decreasing Days Remaining as of RAI Response Received Date: 90 - Days on Clock.
   * Recalculates the 90th day to [Current date + Days Remaining], adjusting for weekend/holiday to fall on the next business day, if applicable.
   * The Initial Submission Date and RAI Issue Date shouldn't be editable. (added per discussion with Anthony on 11/24)

**Description:**

As a SMART user, I want the system to automatically calculate and maintain the 90th Day, Days on Clock, and Days Remaining based on active review days, so that the CHIP SPA statutory review clock accurately reflects active CMS review time and excludes periods when the clock is paused for an RAI.

### OMO-3768: OMO-3533 Deploy CHIP SPA & RAI Flexipage (Test Passed)

**Acceptance criteria:**

Deploy CHIP SPA and RAI flexipages.

### OMO-3773: Duplicate SRT's are getting displayed in "Assign Submission Review Team" of Review tab for CHIP SPA (On Hold)

**Description:**

Duplicate SRT's are getting displayed in "Assign Submission Review Team" of Review tab for CHIP SPA.

### OMO-3775: OMO-3533 Deploy Permission Sets (Test Passed)

**Acceptance criteria:**

Deploy CHIP SPA and RAI flexipages.

### OMO-3811: RAI Issued Date field is not visible to CPOC user on RAI Details Page (Test Passed)

**Description:**

SPA: CHIP SPA MD-26-1130-V2.

Steps:
 1. Create a CHIP SPA.
 2. Complete CPOC/SRT assignment.
 3. Complete SRT review - recommending RAI.
 4. Prepare RAI - update RAI Issued Date.
 5. Respond to RAI - RAI Response Received Date is updated.

Issue: RAI Issued Date is not displayed to CPOC user received.

## OMO-1508: CHIP | Review | 2.2 Track review progress in the Review Tab (Implementing)

### OMO-2856: QA Validation - CHIP | Review | 2.2 Track review progress in the Review Tab (Test Passed)

**Acceptance criteria:**

Same as the acceptance criteria for OMO-1508 (see the section above).

### OMO-1168: CHIP weekly check-in documentation design (Test Passed)

**Description:**

Design an approach in SMART for documenting weekly CPOC check-ins for CHIP submissions, with the current *status memo* pain point in mind.

*Background*

CHIP submissions require weekly CPOC status updates, unlike Medicaid SPAs. Today, these updates are documented in C-tool using a *status memo* text box, and repeated entries like "no status update" make pulled reports long and hard to use.

*Problem*

The current *status memo* approach is a simple growing text box. Over time it becomes unwieldy, especially in reporting, where repeated weekly entries can take up entire pages.

*Goal*

Create a CHIP design recommendation for how weekly CPOC check-ins should be captured in SMART, including where this should live in the interface and whether the *status memo* should be adapted or replaced.

*Inputs / references*
 * CHIP meeting recording and transcript, especially around the 45-minute mark
 * Figma with screenshots and references from the April 13 and April 23 CHIP meetings

*Open questions*
 * What is missing from the current *status memo* setup?
 * Should weekly check-ins live in the *status memo* or in a new/restructured component?
 * Would a repeater component work better for weekly updates and reporting?

*Next steps*
 * Review the recording for more detailed pain points
 * Review the Figma (CHIP Weekly Updates) and referenced notes from April 13 and April 23
 * Follow up with Lauren, Kim, and Ritika in group chat if questions remain

### OMO-1525: QA Validate - CHIP | Review | RAI Record Detail Page (Test Passed)

**Acceptance criteria:**

*As a* CPOC user, *given* I'm on a CHIP SPA submission, *when* I create or open an RAI record, *then* the system captures, displays, and saves the RAI information according to the following criteria:

*Creating an RAI Record*
 * CPOC and Super Users can create a new RAI record for a submission.

*RAI Dates*
 * The RAI record captures the **RAI Issued Date**.
 * The RAI record captures the **RAI Request Expires**.
 * The RAI record captures the **RAI Response Received Date**. (The value comes from OneMAC and cannot be edited by any users in SMART. Super User can edit this field.)
 * The RAI record captures the **RAI Response Withdrawn Date**. (The value comes from OneMAC and cannot be edited by any users in SMART. A Super User can edit this field.)
 * The RAI record displays Time Since RAI Issued, which is system-calculated.

*Consolidated RAI Questions*
 * CPOC and Super Users can enter and update the Consolidated RAI Questions.

*Save and Display*
 * RAI record data is saved and persists upon refresh or re-entry.
 * Updates are reflected accurately in the submission record.

**Description:**

*As a* CPOC user, *I want to* create and manage RAI (Request for Additional Information) records, *so that* I can track RAI issuance, responses, and associated questions throughout the review process.

### OMO-1530: SPIKE Review Support Multiple RAIs for CHIP SPAs (Test Passed)

**Description:**

Review Support for Multiple RAIs for CHIP SPAs
 * Spike to review the best solution for Multiple RAIs
 * Goal is to have more out of the box solutioning rather than customization
 * Output: feasibility, gaps, and recommended approach.
 * Tracking multiple RAIs in FHT

Note: multiple RAIs cannot be issued at the same time. One at a time (subsequent).

Related: OMO-2761

### OMO-2735: Access Review Tab & View Assigned SRT Members (Test Passed)

**Acceptance criteria:**

*Scenario 1: Accessing the Review tab*
Given I'm viewing a CHIP SPA record, when I navigate to the Review tab, then the Review tab opens and displays its contents.

*Scenario 2: Viewing assigned SRT members*
Given a CHIP SPA has SRT members assigned (per 1.2 Assignment), when I view the Review tab, then the assigned SRT members are displayed.

*Scenario 3: No SRT members assigned yet*
Given a CHIP SPA has no SRT members assigned, when I view the Review tab, then the tab displays an empty/no-assignments state.

**Description:**

*As a* user, *I want to* access the Review tab and see the assigned SRT members on a CHIP SPA record, *so that* I know who is involved in reviewing this submission.

### OMO-2736: Designs for CHIP progress bar (Test Passed)

**Acceptance criteria:**
 * Send out designs to CMS for review
 * Iterate based on feedback if applicable

**Description:**

Designs in Figma (CHIP Page Layout).

### OMO-2737: SRT/CPOC Review Progress, RAI Questions & RAI-Specific Recommendations under Review Tab (CHIP) (Test Passed)

**Acceptance criteria:**

*As a* SRT/CPOC user, *given* I'm on the Review tab of a CHIP SPA and select an SRT member or CPOC assigned under the SRT Information section to open their detail page, *when* I update my Review Progress, RAI information, or recommendation and click Save, *then* the system saves the updates and maintains them according to the following criteria:

*Review Progress*
 * The Review Progress field in the Information section is a picklist with the values: Assigned, Reviewing, Recommending RAI, Recommending Approval, and Recommending Disapproval.
 * The status updates based on the selection of Review Progress.

*RAI Needed, Questions, and Completeness*
 * In the RAI section, the user selects Yes or No for **RAI Needed**.
 * When RAI Needed is Yes, the user can enter one or more **RAI Questions**, which are attributed to them as the author.
 * The user selects Yes or No for **RAI Questions Completed**.
 * When RAI Needed is Yes, RAI Questions are required. The page displays the message "If RAI Needed, RAI Questions are required."
 * The user can update RAI Needed, RAI Questions, and RAI Questions Completed before the RAI is finalized.

*RAI-Specific Recommendations*
 * The user can enter and update a Recommendation for each RAI record.
 * The user can select recommendation outcomes (e.g., Approve, Disapprove, RAI, if applicable).
 * Each RAI record maintains its own independent Recommendation.
 * Recommendations are associated only with the corresponding RAI and do not overwrite submission-level recommendations.
 * When multiple RAIs exist, the system displays the Recommendation history for each RAI.
 * Recommendations remain read-only for closed or finalized RAI records (if applicable).

**Description:**

*As a* SRT/CPOC user, *I want to* update my Review Progress, record whether RAI questions are needed along with the questions themselves, and capture a recommendation for each issued RAI, *so that* my review status, RAI input, and recommendations are tracked accurately and independently for each RAI.

### OMO-2742: CHIP SPA | Review | QA Only - Audit History - RAI/Clock Changes History (Canceled)

**Acceptance criteria:**

*Given* changes are made to an RAI record or the 90-day clock as a result of RAI or adjudication-related activity, *when* I access the audit history view for that record, *then* I can see a clear, traceable, chronological log of what changed, who changed it, and when, covering the following areas:

*RAI Record Changes*
 * Updates to RAI record details are logged with user, date/time, original value, and updated value.
 * Multiple changes to the same RAI field are each logged separately, in chronological order.

*Clock Changes*
 * Pause events (e.g., due to an RAI being issued) are logged with date/time and triggering event.
 * Resume events (e.g., due to an RAI response being recorded) are logged with date/time and triggering event.
 * Reset events (e.g., due to an RAI response being withdrawn) are logged with date/time, original elapsed value, and reset value.
 * Stop events (e.g., due to adjudication or withdrawal) are logged with date/time and triggering event.
 * Adjudication-related clock-stop events are logged with user, date/time, clock status, and action.

*Viewing*
 * All logged changes are viewable in a single audit history view for the record, presented in chronological order.

**Description:**

*As a* user, *I want* to see an audit history of changes made to RAI records and the 90-day clock, including RAI updates and clock pause, resume, reset, and stop events, *so that* there's a clear, traceable record of RAI-related activity, what changed, who changed it, and when.

### OMO-2769: Update List of CHIP SPA Statuses (Test Passed)

**Acceptance criteria:**

*Given* the approved list of CHIP SPA statuses is defined, *when* the Dev team updates the status field/table, *then* the CHIP SPA status values match the approved list exactly:

*CHIP SPA Status Values*
 * Intake Needed
 * Pending
 * Pending RAI
 * Pending Concurrence
 * Pending Approval
 * Pending Disapproval
 * Approved
 * Disapproved
 * Withdrawn

*Status Validation*
 * All statuses in the approved list are available for CHIP SPA submissions.
 * Status names match the approved values exactly, including spelling and capitalization.
 * No unapproved or duplicate CHIP SPA status values are available.

Note: Create a new story for progress bar logic (OMO-2846).

**Description:**

*As a* Dev team, *I want to* update the CHIP SPA status values to include the approved list of statuses, *so that* CHIP SPA submissions can be consistently tracked using the correct and current status values.

### OMO-2918: SPIKE: CHP SPA Progress Bar Status (Test Passed)

**Description:**

Address status progress bar except for pending RAI status as it is impacted by Multiple RAIs.

SPIKE: Progress Bar status for CHIP SPA

Related: OMO-2846

### OMO-3331: CHIP SPA - Status field includes options for Pending First and Second clock (Canceled)

**Description:**

CHIP SPA - Status field includes options for Pending First and Second clock.

The following options are seen:
 * Pending - First Clock
 * Pending - Second Clock

### OMO-3445: CHIP SPA - Memorialize 90-Day Clock Review at Each RAI Cycle (Test Passed)

**Acceptance criteria:**

Limiting scope for this ticket for Sprint 4.3. Match functionality to MED SPA and create only 1 snapshot, for now, when the first RAI response is received. A separate ticket will be created for subsequent snapshots for additional RAIs created for CHIP SPAs. The table with the snapshot should be labelled as 90-Day Clock Review for CHIP.

*Given* a CHIP SPA is undergoing the 90-Day Clock Review, *when* an RAI is issued and subsequently an RAI Response is received, *then:*
 * When the RAI is issued, create a **snapshot of the current 90-Day Clock Review** to memorialize the review information as it existed at the time of RAI issuance.
 * The snapshot displays the CHIP SRT Table with the following fields: SRT, CPOC, Consulting SME, Group, Division, Review Assignment, Review Progress.
 * The snapshot also displays the following **Intake Information** (Super users can continue this section if needed): Intake Complete, Intake Complete Date, Intake Complete By.
 * A **Review Intake** section is displayed for the SRT Table, and includes: SPOC/SRT Assignment Confirmed, CPOC/SRT Assignment Confirmed Date, CPOC/SRT Assignment Confirmed By.
 * The snapshot is retained as a **historical, read-only record** and is not modified by subsequent changes to the active 90-Day Clock Review.
 * When an **RAI Response is received**, a new active CHIP SRT Table is made available for users to continue the 90-Day Clock Review.
 * The new active SRT Table carries forward the applicable active SRT members and review information from the prior review cycle.
 * The **Review Progress** for each **active SRT member** is reset to **"Assigned"** when the new review cycle begins.

**Description:**

*As a* CHIP SPA user, *I want* the system to create a read-only snapshot of the 90-Day Clock Review each time an RAI is issued, *so that* the CHIP SRT review assignments, progress, and intake information for each RAI cycle are preserved while allowing review activities to continue when an RAI Response is received.

### OMO-3449: MED + CHIP RAI - Remove Edit button (Test Passed)

**Description:**

For CPOC and Super User, the edit button is not needed because they can do inline editing on the form, and the Edit button causes confusion.

In RAI Details page, for users other than CPOC and Super User, Edit button is displayed. When the button is clicked, the fields are not editable, but Save button is enabled. Upon save, the modified by and timestamp is updated.

Please refer to attached screenshots.

### OMO-3509: OMO-3449 Deploy Update to Medicaid SPA Page (Canceled)

**Description:**

Update to Medicaid SPA Page.

### OMO-3514: Update to add multiple snapshots - CHIP SPA - Memorialize 90-Day Clock Review at Each RAI Cycle (Test Passed)

**Acceptance criteria:**

This ticket is to create additional snapshots for CHIP SPAs each time a new RAI is issued, enhancing functionality covered under OMO-3445.
 * Updated HCD Design for Snapshot tables
 * Sort Order: By Most recent RAI at the top

*Given* a CHIP SPA is undergoing the 90-Day Clock Review, *when* additional RAIs are issued and subsequent RAI Responses are received, *then:*
 * Each time an RAI is issued, the system creates a new snapshot of the current 90-Day Clock Review to memorialize the review information as it existed at the time that specific RAI was issued.
 * Each RAI snapshot is retained independently as a historical, read-only record and cannot be modified by subsequent changes or later RAI cycles.
 * Each snapshot displays the CHIP SRT Table with: SRT, CPOC, Consulting SME, Group, Division, Review Assignment, Review Progress.
 * Each time an RAI Response is received, the system creates a new active CHIP SRT Review Progress Table for the new 90-Day Clock Review cycle.
 * The new active CHIP SRT Review Progress Table carries forward the applicable active SRT members and review assignments from the prior review cycle.
 * The Review Progress for each active SRT member is reset to "Assigned" when the new review cycle begins.
 * This process repeats for each subsequent RAI cycle, and previously created RAI snapshots remain unchanged and available for historical reference.

**Description:**

*As a* CHIP SPA user, *I want* the system to create a read-only snapshot of the 90-Day Clock Review each time an RAI is issued, *so that* the CHIP SRT review assignments, progress, and intake information for each RAI cycle are preserved while allowing review activities to continue when an RAI Response is received.

### OMO-3529: Issues with 90-Day Clock Review Snapshot - CHIP SPA (Test Passed)

**Description:**

User: IntakeCPOC (SMART). SPA: MD-26-1110-V2.

Steps:
 1. Complete CPOC/SRT Assignment for a CHIP SPA.
 2. Complete SRT review indicating RAI.
 3. Prepare RAI - update RAI Issued Date.
 4. Update RAI Response Received Date - 90-Day Clock Review (both active and snapshot are displayed).

Issue #1: The table with the snapshot should be labelled as 90-Day Clock Review for CHIP. Expected header: "90-Day Clock Review". Actual: "90-Day Clock Review Snapshot".

Step 5: Review Intake - Check the checkbox for CPOC/SRT Assignment Complete.

Issue #2: Review Intake section is not displayed for CPOC on Review tab or Details tab. Expected: read-only fields are displayed for the CPOC on both Review and Details tabs.

Issue #3: For Super User, Review Intake section is displayed twice on Review tab and not at all on Details tab. Expected: displayed once on Review tab and Details tab.

Issue #4: Requirement: when the RAI is issued, create a snapshot of the current 90-Day Clock Review to memorialize the review information as it existed at the time of RAI issuance.
 * Expected: To match Medicaid SPA, the snapshot is created when the RAI is issued (not when the RAI Response is received), and the active SRT table is not displayed. Display the active SRT table and Review Intake section after the RAI Response is received.
 * Actual: The snapshot is created after the RAI Response is received. The active SRT table is displayed when the RAI is issued (SPA status is Pending RAI).

### OMO-3540: UAT: 90 Day Clock Review errors are displaying on Review and Details tab for CHIP SPA (Test Passed)

**Description:**

Issue: 90-Day Clock Review errors are incorrectly displaying on the Review and Details tabs for CHIP SPA in UAT.

Steps to reproduce:
 1. Open a SPA record.
 2. Navigate to the Review tab and observe the 90-Day Clock Review errors.
 3. Navigate to the Details tab.
 4. Verify the same errors are also displayed there.

Expected: 90-Day Clock Review errors should not display on these tabs.

### OMO-3582: CHIP SPA: Only show the active SRT table on the Details tab (Test Passed)

**Description:**

Issue: The Details tab should only show the active SRT table. The snapshot is not needed on the Details tab.

Expected:
 * Only 1 "90-Day Clock Review" table should show on the Details tab.
 * The table showing should be the active SRT table, not the snapshot (the snapshot will be on the Review tab).

### OMO-3643: Update validation message for MED SPA and CHIP SPA when CPOC recommends approval (Testing)

**Acceptance criteria:**

*Given* a user is the assigned CPOC on a MED SPA or a CHIP SPA record, *when* they update their review progress record on the Review tab and select Recommending Approval, *then* the following functionality applies:
 * The system validates that all other SRTs also recommended approval.
 * If any assigned SRT member or Consulting SME has selected Recommending RAI or Recommending Disapproval, the following validation error displays, preventing the CPOC from recommending approval: *All assigned SRT members must set Review Progress to Recommending Approval before the CPOC can set Review Progress to Recommending Approval.*
 * If any assigned SRT member or Consulting SME's review progress is set to Assigned or Reviewing, the following validation error displays, preventing the CPOC from recommending approval: *All assigned SRT members must provide a recommendation before Review Progress can be updated.*

**Description:**

*As an* SRT member, Consulting SME, CPOC, or Super User, *I want* authorized users to update Review Progress on the Review tab based on their assigned role, *so that* individual recommendations are captured and the CPOC can provide the final review recommendation before the submission advances.

### OMO-3654: Restrict changes to previous RAIs when a new RAI has been created for CHIP (Testing)

**Acceptance criteria:**

When a new RAI has been created for a CHIP SPA, the previous RAI records must no longer be editable by any user.
 * Enable RAI Response Withdrawal button must not display on previous RAI records.
 * The RAI detail records must not be editable for any of the previous RAI records by any users, including CPOC and Super Users:
   * RAI Issued Date
   * RAI Request Expires
   * RAI Response Delay Reason field
   * Consolidated RAI Questions

These requirements are in addition to the ones captured previously in OMO-3517.

**Description:**

*As a* CHIP SPA user, *I want* the system to restrict updates to previous RAI records when a new RAI has been created, *so that* updates can only be made to the latest RAI record.

### OMO-3675: CHIP SPA - Clear CPOC/SRT Assignment Confirmation Fields Upon RAI Response (Test Passed)

**Acceptance criteria:**

*Given* a CHIP record can have multiple RAI records, *when* the RAI response is received for the latest RAI record, *then* the system clears out the following fields:
 * CPOC/SRT Assignment Confirmed
 * CPOC/SRT Assignment Confirmed Date
 * CPOC/SRT Assignment Confirmed By

*And* users can confirm the CPOC/SRT assignment again for the new RAI review cycle. A message displays: "CPOC/SRT Assigned Confirmed is required to move submission forward." The message no longer displays once the section has been completed. (Note: this section isn't required to be completed, even though the message language indicates that.)

**Description:**

*As a* SMART user, *I want* the CPOC/SRT assignment confirmation fields to be cleared when an RAI response is received, *so that* the assignment can be reconfirmed for each subsequent CHIP RAI review cycle.

### OMO-3713: MED & CHIP SPA - Validation message for CPOC is incorrect when other reviewers' progress is assigned/reviewing (Testing)

**Description:**

Steps to reproduce:
 1. Navigate to a CHIP SPA with reviewers (CPOC, SRT, Consulting SME) assigned - MD-26-1123-VK01.
 2. SRT and Consulting SME progress is assigned or reviewing.
 3. For CPOC, update review progress to Recommending Approval and click Save.
 4. Verify the validation message.
 5. Same issue is seen for MED SPA - MD-26-1123-VK99.

Actual result: "All assigned SRT members must set Review Progress to Recommending Approval before the CPOC can set Review Progress to Recommending Approval."

Expected result: "All assigned SRT members must provide a recommendation before Review Progress can be updated."

### OMO-3757: CHIP_Status path heading should always display "90-Day Clock" (Test Passed)

**Acceptance criteria:**
 * The heading above the status path displays "90-Day Clock" for Approved and Withdrawn records.
 * The heading remains "90-Day Clock" for other statuses as well.
 * Changing a record's status does not change the heading.

**Description:**

Area: SMART → SPAs or Waivers → status path. Record shown: GA-26-0001-CHIP.

The heading above the status path changes based on the record's status. It displays "CHIP Status" for an Approved record and "Withdrawn" for a Withdrawn record. The heading should be the fixed label "90-Day Clock" in both cases.

Steps to reproduce:
 1. Open the SMART Salesforce sandbox.
 2. Navigate to SPAs or Waivers and open a record.
 3. Inspect the heading above the status path.
 4. Compare records in Approved and Withdrawn states.

Severity / priority: Not specified; needs triage.

### OMO-3812: CHIP SPA - Remove financial information tab (To Do)

**Acceptance criteria:**

*Given* a user is creating or viewing a CHIP SPA, *when* the CHIP SPA record is displayed, *then:*
 * The **Financial Information** tab is not displayed.
 * The following financial information is not displayed anywhere within the CHIP SPA: Impact Year 1, Impact Year 1 Value, Impact Year 2, Impact Year 2 Value, Appropriations, CPE, IGT, Provider Tax, Other.
 * This change applies only to CHIP SPAs and does not impact the display of financial information for MED SPA records.

**Description:**

As a SMART user, I want the Financial Information tab to be removed for CHIP SPAs, since this information does not apply to CHIP.

### OMO-3851: CHIP SPA - 90-Day Clock Review snapshots are NOT displayed after RAI response is received (Test Passed)

**Description:**

Steps to reproduce:
 1. Navigate to a CHIP SPA with RAI - MD-26-1201-VK01.
 2. Under Review tab, verify whether snapshots are displayed for 90-Day Clock Review.

Actual result: 90-Day Clock Review snapshots are not seen after the first/second RAI responses are received.

Expected result: 90-Day Clock Review snapshots should continue to display after the RAI response is received.

### OMO-3949: Enable RAI Response Withdrawal button does not toggle again - Follow steps (In Progress)

**Description:**

SPA: MD-26-1202-V2. RAI: MD-26-1202-V2-RAI-1. User: IntakeCPOC.

Steps:
 1. Create CHIP SPA.
 2. Complete SRT Assignment / Review - Recommending RAI.
 3. Create RAI - enter RAI Issued Date.
 4. Respond to RAI - Response Received Date is updated.
 5. Click Enable RAI Response Withdrawal button - button toggles.
 6. Withdraw RAI Response from OneMAC (RAI Response Withdrawn Date is entered).
 7. Respond to RAI again (OneMAC) - RAI Response Received Date is updated.
 8. Click Enable RAI Response Withdrawal button.

Issue:
 1. Button does not toggle. It does not flip to "Disable RAI Response Withdrawal".
 2. RAI Response Withdrawal field is not updated to "Enabled".

Note: this is only a UI issue. In OneMAC, you can withdraw the response (the event is triggered).

## OMO-2151: CHIP | Review | 2.4 RAI (Implementing)

**Acceptance criteria:**

1. User can record the issue date of an RAI.
2. System allows multiple RAIs for a CHIP SPA submission.
3. User can prepare RAI questions.
4. User can save the RAI record.
5. System displays each RAI response received separately in the RAI Details section of the Review tab.
6. User can record the RAI Response Received Date.
7. User can update RAI details.
8. System displays the RAI Issue Date and RAI Response Received Date for each RAI.
9. System retains all RAI records after adjudication or withdrawal of the submission.
10. System maintains an audit history of changes, including user, date/time, original value, and updated value.

**Description:**

*As a* user,
*I want* to create and manage a Request for Additional Information (RAI) for a CHIP SPA submission,
*So that* I can document information requests and track state responses during the review process.

### OMO-2733: RAI Questions table on Review tab: Design and review (Test Passed)

**Acceptance criteria:**

* Create designs for the options
* Review with SMEs
* Review with devs

**Description:**

The CHIP team confirmed that the consolidated RAI questions is okay to be kept within each RAI record. However, we want to offer a couple solutions as to whether we should keep the RAI Questions table on the Review tab.

*Option 1:* Remove the RAI Questions table on the Review tab. Users can click into either the SRT records or the RAI record to see RAI questions.

*Option 2:* Keep the RAI Questions table and only display the most current RAI questions. Add in a label to link to the RAI that the questions pertain to.

[Design](https://www.figma.com/design/4uzqnjdCaU7GsCKcNllKFG/CHIP-Page-Layout?node-id=387-6943&t=DJnxK700VUN3ziIO-1)

### OMO-2761: CHIP SPA | Review | Support Multiple RAI Records per Submission Within One 90-Day Clock (Test Passed)

**Acceptance criteria:**

*As a* user,
*Given* a CHIP SPA already has one completed RAI record,
*When* a user creates a new RAI,
*Then* a second, separate RAI record is created, and each record is independently tracked as follows:

*Multiple RAI Records*
* A second (or subsequent) RAI record is created when a new RAI is initiated on the same submission.
* Each RAI record maintains its own issue date, questions, and response data, independent of the others.
* Each RAI's Issue Date and Response Received Date are tracked and displayed individually on the submission record.

*RAI Record ID Format*
* Each RAI record's ID follows the format [Submission ID]-RAI-[sequence number], using a dash (e.g., CA-2342-12-RAI-1, CA-2342-12-RAI-2).
* The sequence number increments with each new RAI record created on the submission.

~~*Multiple RAIs Within One 90-Day Clock*~~
* ~~When a second (or subsequent) RAI is issued, the clock pauses again, using the same overall 90-day clock.~~
* ~~Elapsed days reflect the cumulative active review time across all RAIs, not a reset count per RAI.~~

*Resetting SRT Records for a New RAI*
* When a response is received from the state on the previous RAI, the system clears the RAI fields on each SRT member's SRT record (e.g., RAI question status, completeness status, and previously entered questions).
* When the RAI fields are cleared, the Review Progress status on each SRT record resets to "Assigned," so SRT members are prompted to re-engage for the new RAI.

Note:

We cannot track individual questions to each RAI but can have consolidate questions.

SPIKE story to review the RAI: [OMO-1530](https://jiraent.cms.gov/browse/OMO-1530)

**Description:**

*As a* user,
*I want* the system to support multiple, independently tracked RAI records per submission within a single 90-day clock, with SRT review progress reset for each new RAI,
*so that* each round of questions and responses is tracked cleanly, and no stale data carries over from a prior RAI.

### OMO-2762: CHIP SPA | Review | Prepare, Create/Update, Consolidate & Save RAI Questions for CHIP SPA (Test Passed)

**Acceptance criteria:**

*Given* a CPOC user is working on an RAI record,
*When* the user creates, reviews, consolidates, or updates RAI questions and related RAI information,
*Then* the system saves the complete RAI record according to the following criteria:

*Create/Update RAI Questions*
* The CPOC user can prepare and enter RAI questions to be issued to the state.
* Questions entered by SRT members and the CPOC are available for the CPOC to review.
* The CPOC can review the questions and determine which questions should be included in the final RAI.
* The system saves all updates to the RAI record and reflects the updated information in the RAI Details section when viewed (e.g., updated RAI questions and related RAI information).

*Consolidated RAI Questions*
* The CPOC can consolidate the applicable questions into a final list of RAI questions.
* The consolidated list displays the questions in an organized format, such as **RAI Question 1, RAI Question 2**, etc.
* The CPOC can review and update the consolidated RAI questions before issuing the RAI to the state.

*RAI Record ID Format*
* Each RAI record's ID follows the format using a dash, for example: **CA-2342-12-RAI-1, CA-2342-12-RAI-2**.

*Save RAI Record*
* The CPOC can update the **RAI Issued Date**.
* The CPOC can update the **RAI Request Expires** date.
* The CPOC can update the consolidated RAI questions.
* When the CPOC saves the RAI record, the system saves the complete RAI record, including the applicable dates and consolidated questions.

*Rich Text Formatting*
* The **RAI Questions** field supports rich text formatting, including:
  * Bold
  * Italics
  * Numbered lists
  * Bullet lists
* The **Consolidated RAI Questions** field supports the same rich text formatting capabilities.
* Rich text formatting entered by SRT members is preserved when the questions are viewed by the CPOC.

*Consolidation Behavior*
* The **Consolidated RAI Questions** display all applicable individual RAI questions with their original formatting intact.
* The system does not lose, remove, or flatten formatting during the consolidation process.
* The system preserves the applicable rich text formatting when the consolidated RAI questions are saved.

*Consistency & Usability*
* Rich text behavior is consistent across **Detail pages, Edit views, and downstream RAI preparation screens**.
* Copying and pasting content from common editors such as **Microsoft Word, Outlook, and Teams** preserves basic formatting supported by the RAI Questions and Consolidated RAI Questions fields.

~~*Note*~~

~~The RAI Questions section is planned to be removed for CHIP SPA. If this change is confirmed, this user story and its acceptance criteria will need to be updated accordingly.~~

**Description:**

*As a CPOC user,*
I want to create, review, consolidate, and save RAI questions entered by SRT members and the CPOC into a final list,
so that the complete RAI record is saved and the finalized questions are ready to be issued to the state.

### OMO-2858: QA Validation - CHIP | Review | 2.4 RAI (To Do)

**Acceptance criteria:**

Same as the acceptance criteria for OMO-2151 (see the section above).

### OMO-2929: CHIP SPA | Review | Remove RAI Questions sub section for CHIP SPA (Canceled)

**Acceptance criteria:**

*Given* I am viewing a CHIP SPA record and navigate to the Review tab in SMART,
*When* I access the RAI Information section,
*Then* the **RAI Questions subsection is not displayed** and the RAI Information section contains only the applicable RAI information.

*RAI Information Section*
* The **RAI Information** section remains available on the CHIP SPA Review tab.
* The **RAI Questions subsection is removed from the CHIP SPA Review tab for CHIP SPA submissions.**
* No RAI Questions fields, labels, or related controls are displayed within the RAI Information section.
* Applicable RAI information and RAI response details continue to be displayed in the RAI Information section.
* Removal of the RAI Questions subsection does not impact the display or functionality of other RAI-related information.

**Description:**

As a user,
I want the RAI Questions subsection to be removed from the RAI Information section of the CHIP SPA Review tab,
so that the CHIP SPA Review tab displays only the RAI information applicable to the CHIP SPA review process.

### OMO-3043: CHIP SPA | Review | Create Split SPA for CHIP SPA (Test Passed)

**Acceptance criteria:**

*As a* CMS Super User,
*Given* I'm viewing a CHIP SPA record in SMART,
*When* the SPA is in an eligible workflow status,
*Then* the Split SPA action is available, according to the following rules:

*Split Action Availability*
* Split SPA action is available for: Intake Needed, Pending, Pending - First Clock, Pending - Second Clock, Pending RAI.
  * **The new value for CHIP is Pending. We have created another story for removing Pending - First Clock and Pending - Second Clock once the CHIP | Review | Clock Management stories are completed. OMO-3410**
* Split SPA action is **not** available when the SPA is in any of the following statuses: Pending Concurrence, Pending Approval, Pending Disapproval, Approved, Disapproved, Withdrawn.

*Permissions*
* A user who is not assigned the Super User role does not see the Split SPA action available.

*Splitting an Already-Split SPA*
* A CHIP SPA previously split should still be available to be split further.
* The ID should always reference the parent ID, not the Split ID being split again.
  * Example: Parent SPA ID is CA-26-1234-MMM7-A, and the Super User provides the Split Identifier as "B" — the system updates CA-26-1234-MMM7-A → CA-26-1234-MMM7-B.

*Initiating a Split*
* When a Super User initiates a Split SPA, the Split SPA dialog prompts the user to enter:
  * Split Identifier (always one character, e.g., -A, -B, -C, etc.)
  * Split Reason (text area field)
* Both fields are required before the Split SPA can be created.

*Split Identifier Validation*
* When a Split Identifier is submitted, SMART validates that it is unique.
* The Split SPA cannot be created until a unique identifier is provided.
* Once validated, SMART displays a confirmation message indicating that SPA "{SPA ID}" was created, consistent with the existing new SPA creation experience, and navigates the user to the newly created Split SPA record (opens in a new tab).

*Creating the Split SPA*
* Once all required information has been entered successfully and confirmed, SMART creates a new Split SPA record.
* The original SPA record remains unchanged.

*Data Duplication*
* SMART duplicates the package information defined for Split SPA processing to the new Split SPA record from the parent package, including:

| Section | Duplication Behavior |
|---|---|
| Package Details tab | All fields except system-generated information section |
| Attachments tab | Copied |
| Review tab | Copied |
| Notes tab | Copied |
| Financial Information tab | Copied |
| Workflow Status | Copied |
| Clock Information | Copied |
| Assignments | Copied |

*Clock Information*
* The newly created SPA inherits:
  * Days remaining on the 90-day clock.

*Field History*
* The newly created Split SPA begins with a new field history record.
* Historical field-level changes from the original SPA are copied over to the Split SPA.
* ~~The original (parent) SPA continues to retain its complete field history and logs a Split SPA event, including the details of the newly split SPA (Split ID and Split Reason).~~
* ~~If Field History cannot capture this, the Split Reason should be added to the Notes tab on both packages.~~

*SPA ID Format: Standard Case (No Existing Alphanumeric Suffix)*
* Given an existing SPA ID does not contain an alphanumeric suffix, when a CMS Super User creates a Split SPA, SMART allows the user to enter a Split Identifier using the existing supported SPA ID format.
* The user may enter a Split Identifier consisting of one or more characters (up to the existing limit of 4).
  * Example 1: CA-26-1234 → CA-26-1234-A
  * Example 2: CA-26-1234 → CA-26-1234-ABC

*SPA ID Format: Edge Case (Existing Alphanumeric Suffix)*
* Given an existing SPA ID already contains an alphanumeric suffix (e.g., CA-26-1234-MMM7), when a CMS Super User creates a Split SPA, SMART preserves the existing alphanumeric suffix and allows the user to append a single additional split character.
  * Example: CA-26-1234-MMM7 → CA-26-1234-MMM7-A

*Standard (Non-Split) SPA ID Validation Unchanged*
* Given a user is creating or editing a standard (non-Split) SPA, when the SPA ID is entered, the existing SPA ID validation rules remain unchanged and do not allow an additional character beyond the current allowed 4-digit alphanumeric characters SPA ID format.
* The additional character beyond the existing SPA ID format is only supported during the Split SPA process.

**Description:**

As a SMART Super User, I want to initiate a Split SPA (CHIP) from an existing SPA record in SMART, so that SMART creates a new Split SPA and initiates creation of the corresponding SPA record in OneMAC.

### OMO-3376: CHIP SPA - All Users Should Be Able To Edit Issued Date (To Do)

**Description:**

*Issue:* Issued Date field is editable only for Super user.
*Expected:* Issued Date field should be editable for all users.

### OMO-3475: CHIP SPA - Able to create multiple RAIs when the first RAI is created/issued but not completed (Canceled)

**Description:**

CHIP SPA - Able to create multiple RAIs when the first RAI is created/issued but not completed

Steps to reproduce:
1. Navigate to the following CHIP SPA as CPOC user - AL-26-1104-VK02
2. Status of SPA is Pending RAI
3. Prepare RAI Questions button is visible and when clicked, a new RAI is created.

**Actual Result:** A new RAI is created even though first RAI is not completed.

Note: This is also happening when the first RAI is just created (even before it is issued).

**Expected Result:** CPOC user/Super user should be able to create subsequent RAIs after the first RAI is completed.

### OMO-3483: Enable/Disable RAI Response Withdrawal button is displayed twice on RAI Details Page (Test Passed)

**Description:**

Steps:
1. Login as Super User
2. Complete the flow of CPOC/SRT Assignment and prepare RAI
3. Enter RAI Issued Date
4. Complete the flow of responding to RAI through OneMAC. RAI Response Received is entered
5. Navigate to RAI Details Page

Issue: Enable RAI Response Withdrawal button is displayed twice at the top right corner of the page.

### OMO-3517: CHIP SPA - Manage Prepare RAI and RAI Response Withdrawal Options Based on RAI Progression (Test Passed)

**Acceptance criteria:**

*Initial RAI creation*

Given the first RAI has been created for a CHIP SPA
When a CPOC or Super user views the SPA record
Then the following functionality applies:
* The System hides or disables the Prepare RAI button
* The System enables the Prepare RAI button again after ALL of the following steps are completed:
  * RAI Issued Date is captured
  * RAI Response Received Date is populated AND RAI Withdrawn Date < RAI Response Received Date (this is when the initial RAI is considered completed).
  * The Enable RAI Withdrawal toggle can be enabled if needed (until RAI #2 has been created)

*Subsequent RAI creation*

Given the next RAI has been created for a CHIP SPA
When a CPOC or Super user views the SPA record
Then the following functionality applies:
* The System hides or disables the Prepare RAI button
* If the Enable RAI Withdrawal Toggle was enabled previously the system disables that option. *This is to ensure the State can no longer withdraw its response to RAI #1 in OneMAC.*
* The System enables the Prepare RAI button again after ALL of the following steps are completed:
  * RAI Issued Date is captured on this new RAI
  * RAI Response Received Date is populated AND RAI Withdrawn Date < RAI Response Received Date (this is when this RAI is considered completed).
  * The Enable RAI Withdrawal toggle can be enabled for RAI #2 if needed (until RAI #3 has been created)

*Note: Only the most recently issued RAI with a submitted response may be eligible for RAI response withdrawal.*
* A prior RAI response cannot be withdrawn after the next RAI has been created.
* The **Prepare RAI** button must remain disabled while the current RAI is incomplete.

**Description:**

*As a SMART user,*
I want the **Prepare RAI** button and **Enable RAI Response Withdrawal** option to be dynamically enabled, disabled, or hidden based on the current RAI lifecycle for a CHIP SPA,
*so that* a new RAI can only be prepared after the prior RAI is complete and the State can only withdraw a response for the current applicable RAI.

### OMO-3530: CHIP SPA - Review progress is reset to Assigned after RAI is issued (status of SPA is Pending RAI) (Test Passed)

**Description:**

CHIP SPA - Review progress is reset to Assigned after RAI is issued (status of SPA is Pending RAI)

Steps to reproduce:
1. Navigate to a CHIP SPA with Pending RAI status
2. Verify the Review progress for the review team

**Actual Result:**
1. 90-Day Clock Review table is displayed and is active
2. Review progress is reset to Assigned from Recommending RAI

**Expected Result:**
1. 90-Day Clock Review table should NOT be active, instead a snapshot should be displayed below.
2. Review progress should NOT be reset until RAI response is received.

### OMO-3547: UAT - CHIP SPA: RAI Id format is incorrect (To Do)

**Description:**

UAT - CHIP SPA: RAI Id format is incorrect

Steps to reproduce:
1. Navigate to a CHIP SPA in UAT - MD-26-1112-VK01
2. Navigate to Review tab
3. Verify the format of RAI Id

**Actual Result:** RAI id is shown as follows - MD-26-1112-VK01-RAI.1

**Expected Result:** RAI record's ID should follow the format using a dash - MD-26-1112-VK01-RAI-1

### OMO-3619: CHIP SPA - Enable RAI Response Withdrawal button is not displayed for RAI on RAI Details Page (Test Passed)

**Description:**

SPA: MD-11-2026-CH4

Logged in User: Super2 Vipul

Steps:
1. Create a SPA through OneMAC
2. Complete SRT Assignment and Prepare RAI (in SMART)
3. Enter RAI Issued Date
4. Respond to RAI through OneMAC - RAI Response Received Date is entered.

Expected: Enable RAI Response Withdrawal button should be visible to Super User and CPOC user on RAI Details Page

Actual: Button is not displayed

### OMO-3636: CHIP SPA - Prepare RAI Questions button is not displayed after first RAI is complete (Test Passed)

**Description:**

CHIP SPA - Prepare RAI Questions button is not displayed after first RAI is complete

Steps to reproduce:
1. Navigate to a CHIP SPA with an RAI that is complete (RAI response is received from OneMAC). Eg: MD-26-1118-VK01
2. Status of SPA is Pending as expected.
3. Verify the display of Prepare RAI Questions button.

**Actual Result:** Prepare RAI Questions button is NOT displayed in order to issue a subsequent RAI.

**Expected Result:** Prepare RAI Questions button should be displayed in order to issue a subsequent RAI.

### OMO-3653: Status Update and Field History Tracking for Subsequent RAIs (On Hold)

**Description:**

SPA: MD-26-1118-V1

Steps:
1. Create CHIP SPA (through OneMAC) - Complete SRT assignment
2. Complete SRT Review and Prepare RAI
3. Enter RAI Issued Date - SPA Status is updated to Pending RAI
4. Respond to RAI (through OneMAC) - RAI Response Received Date is updated. SPA moved to Pending
5. Complete SRT Review again and create a subsequent RAI
6. Enter RAI Issued Date for RAI # 2

Requirements:
1. Each time a subsequent RAI is created the system must follow the same logic to update status based on RAI Issued Date, RAI Response Received Date and RAI Response Withdrawal Date.
   * When a subsequent RAI is created and the RAI Issued Date is added, the status of the SPA must update to Pending RAI.
     * The Active SRT Table must not display after the RAI has been issued and status updates to Pending RAI.
   * When the RAI Response Received Date is populated, the status of the SPA must update to Pending.
     * A new active SRT table displays and for the previous SRT review progress, a snapshot table displays.
   * When the RAI Response Withdrawn Date is populated, the status of the SPA must update to Pending RAI again.
     * Revert back to not displaying the active SRT table after the status is updated to Pending RAI again.
2. FHT needs to track updates for each subsequent RAI created and edited including updates to the fields on the RAI details record. Same FHT logic for each subsequent RAI as the initial RAI record.

~~Moved the issues listed below to other tickets~~

3. ~~90-Day Clock Review Snapshots show each SRT listed twice in the table~~ (moved to OMO-3514)
4. ~~Active SRT Table is displayed (although that disappears if status manually updated to Pending RAI, which is correct)~~
5. ~~Enable RAI Response Withdrawal button is enabled for RAI # 1~~ (moved to OMO-3654)
6. ~~Should the fields be editable on RAI Details Page for RAI # 1~~ (moved to OMO-3654)

### OMO-3700: CHIP SPA - Order of RAI's is not consistent (Test Passed)

**Description:**

Steps:
1. Create a SPA: MED SPA; CHIP SPA: MD-26-1119-V2 and MD-26-1120-V1
2. Complete SRT Assignment
3. Complete SRT Review - Recommending RAI
4. Prepare RAI - Enter RAI Issued Date - First Clock/90-Day Clock Review Snapshot is created
5. Respond to formal RAI - Active SRT Table is displayed
6. Repeat steps 3-5 to create second RAI

Issue:

Review Tab - RAI Information section (sorting on the table does not work)

MD-26-1119-V2 displays multiple RAIs in ascending order (RAI-1, RAI-2)

MD-26-1120-V1 displays multiple RAIs in descending order (RAI-2, RAI-1)

### OMO-3719: 90th Day is not cleared after RAI is issued in specific scenario (Testing)

**Description:**

Clock-related fields are not updating as expected after issuing an RAI and after manually updating the Initial Submission Date.

Steps to Reproduce:
1. Open a CHIP SPA with an active review clock.
2. Issue the First RAI.
3. Verify the 90th Day.
4. Manually update the Initial Submission Date while the SPA is in Pending status.
5. Verify Days on Clock and Days Remaining.

Actual Result:
* After issuing the RAI, the **90th Day is not cleared**.
* When the **Initial Submission Date is manually updated**, **Days on Clock and Days Remaining remain frozen** instead of recalculating when the SPA status is not in Pending RAI. This field is disabled once RAI has been issued. Working as expected.

Expected Result:
* When the First RAI is issued, the **90th Day should be cleared**, while Days on Clock and Days Remaining are preserved.
* When the Initial Submission Date is manually updated while the clock is active/Pending, **Days on Clock, Days Remaining, and the 90th Day should recalculate based on the updated Initial Submission Date**. This field is disabled once RAI has been issued. Working as expected.

### OMO-3763: CHIP SPA - Progress bar does not reflect accurate status when transitioning from Pending -Pending RAI - Pending (Test Passed)

**Description:**

CHIP SPA - CO-26-1124-V1

Steps:
1. Complete SRT Assignment and check Intake Complete - SPA status moves from Intake Needed to Pending
2. Complete SRT Review - Recommending RAI
3. Prepare RAI and issue RAI Date - SPA status moves to Pending RAI
4. Respond to RAI from OneMAC - SPA Status moves to Pending

Expected: Progress Bar should display - Intake Needed - Pending - Pending RAI - Pending

Actual: Progress Bar should displays - Intake Needed - Pending

### OMO-3850: Clock resets instead of resuming after First RAI response (Testing)

**Description:**

After receiving the First RAI response, Days on Clock and Days Remaining are recalculated instead of resuming from the previously frozen values. Additionally the 90th Day is calculated incorrectly.

SPA ID: MD-26-1130-MD11

Steps to Reproduce:
1. Create a CHIP SPA with Initial Submission Date 11/02/2026.
2. Issue the First RAI with RAI Issued Date 11/03/2026.
3. Verify Days on Clock = 1 and Days Remaining = 89 are frozen.
4. Receive the First RAI response on 11/30/2026.
5. Verify the clock values.

Actual Result:
* Days on Clock should resume from **28**.
* Days Remaining should resume from **62**.
* 90th Day should recalculate to **02/01/2027**.
* SPA status should change to Pending.

Expected Result:
* Days on Clock changes from 28 to 1.
* Days Remaining changes from 62 to 89.
* 90th Day displays 03/01/2027.

### OMO-3872: CHIP SPA - Last Modified By/Date fields for first RAI are updated when second RAI is created (To Do)

**Description:**

CHIP SPA - Last Modified By/Date fields for first RAI are updated when second RAI is created

Steps to reproduce:
1. Navigate to a CHIP SPA with multiple RAIs - MD-26-1201-VK03
2. Navigate to the first RAI.
3. Verify the Last Modified By/Date fields.

**Actual Result:** Last Modified By/Date fields for first RAI are updated when second RAI is created. Timestamp reflects when second RAI is created. Last Modified by field reflects the user who created second RAI.

**Expected Result:** Last Modified By/Date fields for first RAI should not be updated after second RAI is created.

### OMO-3876: OMO-3850 Deploy Received DateTime Fix (Test Passed)

**Description:**

After receiving the First RAI response, Days on Clock and Days Remaining are recalculated instead of resuming from the previously frozen values. Additionally the 90th Day is calculated incorrectly.

SPA ID: MD-26-1130-MD11

Steps to Reproduce:
1. Create a CHIP SPA with Initial Submission Date 11/02/2026.
2. Issue the First RAI with RAI Issued Date 11/03/2026.
3. Verify Days on Clock = 28 and Days Remaining = 62 are frozen.
4. Receive the First RAI response on 11/30/2026.
5. Verify the clock values.

Actual Result:
* Days on Clock changes from 28 to 1.
* Days Remaining changes from 62 to 89.
* 90th Day displays 03/01/2027.

Expected Result:
* Days on Clock should resume from **28**.
* Days Remaining should resume from **62**.
* 90th Day should recalculate to **02/01/2027**.
* SPA status should change to Pending.

### OMO-3888: OMO-3850 Deploy Permission Sets (Test Passed)

**Description:**

After receiving the First RAI response, Days on Clock and Days Remaining are recalculated instead of resuming from the previously frozen values. Additionally the 90th Day is calculated incorrectly.

SPA ID: MD-26-1130-MD11

Steps to Reproduce:
1. Create a CHIP SPA with Initial Submission Date 11/02/2026.
2. Issue the First RAI with RAI Issued Date 11/03/2026.
3. Verify Days on Clock = 28 and Days Remaining = 62 are frozen.
4. Receive the First RAI response on 11/30/2026.
5. Verify the clock values.

Actual Result:
* Days on Clock changes from 28 to 1.
* Days Remaining changes from 62 to 89.
* 90th Day displays 03/01/2027.

Expected Result:
* Days on Clock should resume from **28**.
* Days Remaining should resume from **62**.
* 90th Day should recalculate to **02/01/2027**.
* SPA status should change to Pending.

### OMO-3889: SPA Status Not Updating to Pending After Concurrer Performs Return to Review (To Do)

**Description:**

When the Concurrer performs **Return to Review**, the SPA status remains *Pending Concurrence* instead of changing to **Pending**. This functionality was working as expected yesterday.

Steps to Reproduce:
1. Open a SPA in Pending Concurrence status.
2. Log in as a Concurrer.
3. Perform the Return to Review action.
4. Verify the SPA status.

Actual Result: SPA status remains *Pending Concurrence* after Return to Review.

Expected Result: SPA status should change from *Pending Concurrence* to **Pending**.

## OMO-2727: CHIP | Concurrence/Adjudication | QA Only: Validate CHIP SPA Detail Page Tab (Test Passed)

_No child stories in store._

