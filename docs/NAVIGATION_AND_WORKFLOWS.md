# CBTWall Navigation and User Workflows

**Product:** CBTWall  
**Version:** 1.0  
**Status:** Initial Developer Handoff Guide  
**Date:** 10 November 2026

---

## 1. Purpose

This document describes the proposed application navigation structure and major user workflows for CBTWall.

It provides a common reference for implementing routes, menus, page transitions and user journeys.

The document describes intended frontend behaviour. Exact permissions, eligibility rules and backend operations must follow the approved backend architecture and API contracts.

## 2. User Categories

CBTWall supports two broad categories of users.

### 2.1 Institutional Staff

Institutional staff are personnel whose identity is authoritatively managed through StaffWall.

Depending on their assigned permissions, staff may perform administrative or examination-related duties.

Potential responsibilities include:
- Managing examinations.
- Managing questions.
- Managing candidates.
- Monitoring examination activity.
- Reviewing results.
- Accessing administrative reports.

The actual access available to each staff member must be determined by the backend authorisation model.

### 2.2 External Candidates

External candidates are individuals who are not authenticated as institutional staff through StaffWall.

They may enter CBTWall through:
- Administrator-controlled registration.
- Approved self-registration.

Their available actions may include:
- Accessing their candidate account.
- Viewing examination information.
- Reviewing examination instructions.
- Participating in eligible examinations.
- Viewing results when made available.

## 3. Application Layouts

The frontend should implement four distinct layout contexts.

| Layout | Intended users | Purpose |
|---|---|---|
| PublicLayout | Public visitors | Public pages and information |
| AdminLayout | Authorised staff | Administrative operations |
| CandidateLayout | External candidates and candidate-facing users | Candidate account and examination information |
| ExaminationLayout | Candidates in an active examination | Focused examination experience |

The examination layout must remain separate from the administrative layout.

## 4. Proposed Route Structure

The following paths are proposed frontend route references. They are not backend API endpoints.

### 4.1 Public Routes

| Route | Page |
|---|---|
| `/` | Public homepage |
| `/about` | About CBTWall, if required |
| `/candidate/access` | Candidate access entry point |
| `/candidate/register` | External candidate registration, subject to backend support |

Authentication routes will be finalised after the institutional authentication architecture is confirmed.

### 4.2 Administrative Routes

| Route | Page |
|---|---|
| `/admin/dashboard` | Administrative dashboard |
| `/admin/examinations` | Examination list |
| `/admin/examinations/create` | Create examination |
| `/admin/examinations/:id` | Examination details |
| `/admin/examinations/:id/edit` | Edit examination |
| `/admin/questions` | Question bank |
| `/admin/questions/create` | Create question |
| `/admin/questions/:id` | Question details |
| `/admin/questions/:id/edit` | Edit question |
| `/admin/candidates` | Candidate list |
| `/admin/candidates/create` | Register candidate |
| `/admin/candidates/:id` | Candidate details |
| `/admin/attempts` | Examination attempts |
| `/admin/attempts/:id` | Attempt details |
| `/admin/results` | Results management |
| `/admin/results/:id` | Result details |

Additional monitoring, reporting and settings routes may be introduced when their requirements and backend support are confirmed.

### 4.3 Candidate Routes

| Route | Page |
|---|---|
| `/candidate/dashboard` | Candidate dashboard |
| `/candidate/examinations` | Available examinations |
| `/candidate/examinations/:id` | Examination information |
| `/candidate/examinations/:id/instructions` | Examination instructions |
| `/candidate/attempts` | Candidate attempt history |
| `/candidate/results` | Candidate results, where available |
| `/candidate/profile` | Candidate profile |

### 4.4 Examination Routes

| Route | Page |
|---|---|
| `/exam/:attemptId` | Active examination interface |
| `/exam/:attemptId/review` | Review answers, if supported |
| `/exam/:attemptId/submitted` | Submission confirmation |

The exact examination route and transition rules should be finalised alongside the attempt API contract.

## 5. Administrative Navigation

Suggested sidebar structure:

**Overview**
- Dashboard

**Examination Management**
- Examinations
- Question Bank
- Candidates

**Examination Operations**
- Attempts
- Monitoring

**Reports**
- Results
- Reports

**Administration**
- Settings
- Profile
- Logout

Only show menu items that the current user is authorised to access.

## 6. Public Visitor Workflow

### 6.1 Homepage

1. Visitor opens the CBTWall homepage.
2. Visitor reads the product introduction.
3. Visitor reviews the platform features.
4. Visitor sees candidate access information.
5. Visitor proceeds to the relevant access route if applicable.

The homepage must not imply that a candidate can participate in an examination without the required registration, eligibility and backend authorisation.

## 7. Institutional Staff Workflow

### 7.1 Staff Access

1. Staff member opens CBTWall.
2. Staff member enters through the approved institutional authentication process.
3. The identity integration verifies the staff member through the agreed architecture.
4. CBTWall receives the authenticated identity and applicable access information.
5. The staff member is directed to the appropriate authorised area.

The precise authentication sequence must follow the confirmed StaffWall/CBTWall integration contract.

### 7.2 Administrative Dashboard

1. Staff member accesses the dashboard.
2. Frontend requests authorised dashboard information.
3. Dashboard displays relevant statistics and activity.
4. Staff member selects an administrative module.

### 7.3 Examination Management

Proposed workflow:

1. Open Examination Management.
2. View existing examinations.
3. Search or filter examinations.
4. Open an examination or create a new one.
5. Enter the required examination information.
6. Configure supported examination settings.
7. Save the examination.
8. Review the saved examination.
9. Publish or activate it when authorised and when its requirements are satisfied.

The exact examination configuration fields, validation rules and publication transitions must follow the backend requirements.

### 7.4 Question Management

Proposed workflow:

1. Open Question Bank.
2. View existing questions.
3. Search or filter questions.
4. Create a new question or open an existing one.
5. Enter the question content.
6. Configure answer options and the correct answer where applicable.
7. Save the question.
8. Review or edit the question when authorised.

The frontend must support only question types and structures confirmed by the backend.

### 7.5 Candidate Management

Proposed workflow:

1. Open Candidates.
2. View registered candidates.
3. Search or filter candidates.
4. Open candidate details.
5. Register a candidate when authorised.
6. Update supported candidate information.
7. Review candidate examination eligibility information where available.

Candidate identity and registration rules must follow the backend model.

### 7.6 Examination Monitoring

Proposed workflow:

1. Open the monitoring area.
2. View examinations and attempts that the staff member is authorised to monitor.
3. Select an examination or attempt.
4. View available attempt information and status.
5. Take permitted actions where the backend supports them.

The frontend must not imply real-time monitoring unless the backend provides the necessary data or communication mechanism.

### 7.7 Results Management

Proposed workflow:

1. Open Results.
2. View available examination results.
3. Filter or search results.
4. Open a result record.
5. Review candidate performance information.
6. Perform authorised result-related actions where supported.

Result calculation and publication remain backend responsibilities.

## 8. External Candidate Workflow

### 8.1 Candidate Registration

External candidates may enter CBTWall through administrator-controlled registration or approved self-registration.

**Administrator-controlled registration:**

1. Authorised administrator opens Candidate Management.
2. Administrator enters the required candidate information.
3. Backend validates and creates the candidate record.
4. Frontend displays the confirmed outcome.
5. Candidate receives access instructions through the approved process.

**Self-registration:**

1. Candidate opens the registration page.
2. Candidate completes the registration form.
3. Frontend submits the information.
4. Backend validates the submission.
5. Frontend displays the confirmed registration outcome.
6. Candidate follows the approved access and verification process.

The actual fields, verification steps and account activation rules must be confirmed by the backend.

### 8.2 Candidate Dashboard

1. Candidate accesses the candidate area.
2. Dashboard displays relevant candidate information.
3. Candidate views available examinations.
4. Candidate reviews examination instructions and relevant details.
5. Candidate proceeds to an examination when authorised.

### 8.3 Examination Participation

1. Candidate selects an eligible examination.
2. Candidate reviews the examination information.
3. Candidate reads the examination instructions.
4. Candidate confirms readiness where required.
5. Frontend requests the examination attempt through the backend.
6. Backend validates eligibility and attempt conditions.
7. Candidate enters the examination interface after successful authorisation.

### 8.4 Active Examination

During an examination:

1. Display the current question.
2. Display the available answer controls.
3. Allow the candidate to select or enter an answer.
4. Persist answers using the confirmed backend mechanism.
5. Allow navigation between questions where permitted.
6. Display remaining time using authoritative timing information.
7. Communicate save and connection status.
8. Allow submission according to the examination rules.

The frontend must not assume that a displayed answer has been saved until the backend confirms persistence.

### 8.5 Examination Submission

1. Candidate selects Submit.
2. Frontend displays the appropriate confirmation.
3. Candidate confirms submission.
4. Frontend sends the submission request.
5. Backend validates and processes the submission.
6. Frontend displays the backend-confirmed submission outcome.
7. Candidate proceeds to the appropriate post-examination page.

The backend determines the final attempt state.

### 8.6 Results Access

1. Candidate opens the Results area.
2. Frontend requests available result information.
3. Backend determines whether the result is available to the candidate.
4. Frontend displays the authorised result information.

Do not expose unpublished results.

## 9. Examination Interface Navigation

The active examination interface should provide:

- Current question display.
- Previous and next navigation.
- Question number selection.
- Answer status indicators.
- Remaining time.
- Save/synchronisation status.
- Submission control.

The interface must communicate the candidate's current position and the status of their responses.

The exact navigation restrictions must follow examination configuration and backend rules.

## 10. Important Workflow States

The frontend should provide suitable representations for these general states:

| Area | Example states |
|---|---|
| Examination | Draft, Published, Active, Completed, Cancelled |
| Candidate | Pending, Active, Suspended |
| Attempt | Not Started, In Progress, Submitted, Completed |
| Answer | Unanswered, Answered, Pending Synchronisation |
| Results | Pending, Available, Published |

These are proposed presentation categories, not a definitive backend status enumeration. Developers must use the actual values returned by the backend.

## 11. Route Protection and Access Control

Routes should be organised according to user category and access requirements.

General principles:

- Public pages should remain accessible without authentication.
- Administrative pages require the appropriate authenticated staff identity and permissions.
- Candidate pages require the appropriate candidate access.
- Active examination routes require a valid examination attempt.
- Backend permissions remain authoritative.

Unauthorised users should be redirected or shown an appropriate access-denied page.

Do not rely on frontend navigation restrictions as a security mechanism.

## 12. Navigation and Workflow Error Handling

The interface should account for:

- Unauthenticated access.
- Insufficient permissions.
- Invalid route parameters.
- Non-existent records.
- Expired or invalid examination attempts.
- Unavailable examinations.
- Network interruptions.
- Failed answer synchronisation.
- Failed examination submission.
- Unavailable results.

Each error should provide a clear explanation and an appropriate next action where possible.

## 13. Workflow and Route Design Principles

- Keep navigation consistent.
- Avoid unnecessary page transitions.
- Preserve context when moving between related pages.
- Provide clear page titles and breadcrumbs.
- Prevent accidental loss of form input where practical.
- Confirm destructive or irreversible actions.
- Provide clear feedback after important operations.
- Keep the examination interface separate from administrative navigation.

## 14. Implementation and Validation

Before considering a workflow complete, verify:

1. The correct page opens.
2. The user sees only authorised navigation options.
3. Required data is loaded from the backend.
4. Loading and empty states are handled.
5. Invalid actions are rejected appropriately.
6. Successful actions produce the expected transition.
7. Error states are understandable.
8. The workflow is responsive.
9. The backend remains authoritative for security and business rules.

## 15. Final Directive

This document provides the initial navigation and workflow blueprint for CBTWall.

Developers should use it together with the SRS, Implementation Guide, UI/UX Guide and confirmed backend API contracts.

Where a workflow depends on an unconfirmed backend capability, document the dependency and seek clarification before implementation.