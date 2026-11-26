# CBTWall Frontend Software Requirements Specification (SRS)

**Project:** CBTWall – Computer-Based Testing Platform  
**Document:** Frontend Software Requirements Specification  
**Version:** 1.0  
**Status:** Initial Development Specification  
**Prepared for:** CBTWall Frontend Development Team  
**Product Owner:** FriskyTech / CBTWall Project Team  
**Initial Institutional Deployment:** Federal Medical Centre, Keffi, Nasarawa State, Nigeria  
**Frontend Technology:** React.js, Vite, JavaScript, Bootstrap 5  
**Backend Technology:** Django REST Framework, PostgreSQL, JWT-based authentication  
**Document Date:** 10 November 2026

---

# 1. INTRODUCTION

## 1.1 Purpose

This document defines the functional and non-functional requirements for the CBTWall frontend application.

It serves as the primary requirements reference for the frontend development team responsible for designing and implementing the CBTWall user interface.

The document establishes:

- The frontend's purpose and scope.
- Supported user categories and their interactions with the platform.
- Required application modules and screens.
- Functional requirements for each module.
- User workflows and navigation expectations.
- User interface and experience requirements.
- Backend integration expectations.
- Security and performance requirements.
- Testing and acceptance criteria.

The frontend development team shall use this document alongside the separate Frontend Implementation Guide and UI/UX Design Reference Pack.

Where this document identifies a requirement as pending backend confirmation, the developer must not independently invent an API contract or business rule.

## 1.2 Product Overview

CBTWall is a web-based Computer-Based Testing platform designed to support the administration and conduct of institutional examinations.

Its initial deployment is intended to support staff promotion examinations at Federal Medical Centre, Keffi.

The platform will provide an integrated environment for:

1. Examination administration.
2. Question bank management.
3. Candidate registration and management.
4. Examination scheduling and participation.
5. Examination attempt management.
6. Result processing and presentation.
7. Administrative monitoring and reporting.

CBTWall is part of the broader WALL ecosystem, with StaffWall serving as the authoritative institutional personnel identity source for FMC Keffi staff.

CBTWall is designed to support both institutional staff candidates and external candidates.

The platform should be developed with sufficient flexibility to accommodate additional institutions and examination use cases in the future.

## 1.3 Product Objectives

The frontend shall provide an interface that:

- Makes examination administration straightforward.
- Provides candidates with a clear and reliable examination experience.
- Reduces unnecessary complexity in examination workflows.
- Presents examination information accurately and consistently.
- Supports administrative monitoring and decision-making.
- Provides a responsive interface for desktop, laptop, tablet and mobile devices.
- Maintains a consistent visual identity across the application.
- Integrates cleanly with the CBTWall backend.
- Supports future institutional deployment and configuration.

## 1.4 Intended Audience

This document is intended for:

- Frontend developers.
- UI/UX designers.
- Backend developers working on API integration.
- Software testers and quality assurance personnel.
- Project managers.
- Product owners.
- Technical stakeholders responsible for CBTWall.

## 1.5 Definitions and Terminology

| Term | Meaning |
|---|---|
| CBT | Computer-Based Testing |
| CBTWall | The computer-based examination platform |
| WALL Ecosystem | The broader institutional digital platform ecosystem |
| StaffWall | The authoritative institutional staff identity and personnel platform |
| Candidate | An individual registered or authorised to participate in an examination |
| Staff Candidate | An FMC Keffi staff member participating in an examination |
| External Candidate | A candidate whose identity is managed within CBTWall rather than sourced from StaffWall |
| Examination | A configured assessment event made available to eligible candidates |
| Question Bank | The repository of examination questions |
| Examination Attempt | A candidate's individual participation in an examination |
| Frontend | The React-based user interface |
| Backend | The Django REST Framework application responsible for business logic and data processing |
| API | Application Programming Interface |
| SRS | Software Requirements Specification |

---

# 2. PROJECT SCOPE

## 2.1 Frontend Scope

The CBTWall frontend shall provide the user interface for the following functional areas:

1. Public homepage and information pages.
2. Authentication and session management interfaces.
3. Administrative dashboard.
4. Examination management.
5. Question bank management.
6. Candidate management.
7. Candidate examination dashboard.
8. Examination instructions and preparation.
9. Examination participation interface.
10. Examination attempt history and status.
11. Results presentation and management.
12. Notifications and user profile interfaces.
13. Shared application components and feedback mechanisms.

## 2.2 Public Interface

The public interface shall provide general information about CBTWall.

It shall include:

- Platform homepage.
- Platform overview.
- Features and capabilities.
- How the platform works.
- Candidate information.
- Institutional identification.
- General examination access guidance.

The existing homepage is the initial implementation reference and should be preserved unless a change is explicitly approved.

The public interface must not expose administrative information, candidate records or examination data that require authentication.

## 2.3 Administrative Interface

The administrative interface shall provide authorised users with access to examination administration and management functions.

It shall include:

- Administrative dashboard.
- Examination management.
- Question bank management.
- Candidate management.
- Examination attempt monitoring.
- Results management.
- Administrative notifications.
- User profile and account-related interfaces.
- Other authorised administrative functions introduced by the backend.

The exact administrative permissions and role distinctions shall follow the backend's permission model.

## 2.4 Candidate Interface

The candidate interface shall provide a dedicated environment for candidates.

It shall include:

- Candidate authentication.
- Registration interfaces where applicable.
- Candidate dashboard.
- Examination availability.
- Examination instructions.
- Examination participation.
- Examination attempt status.
- Examination history.
- Results where authorised.
- Profile and account information.

The candidate interface must be visually and functionally distinct from the administrative interface.

## 2.5 Examination Interface

The examination interface is a critical component of CBTWall.

It shall provide a focused environment for candidates to:

- View examination instructions.
- Start an authorised examination attempt.
- Read questions.
- Select answers.
- Navigate between questions.
- Review answered and unanswered questions.
- View the examination countdown timer.
- Submit an examination.
- Receive submission feedback.

The examination interface must minimise distractions and unnecessary navigation.

## 2.6 Out of Scope

The following are not responsibilities of the frontend application:

- Determining candidate eligibility.
- Creating or modifying institutional personnel records in StaffWall.
- Making final authentication decisions.
- Determining examination access permissions.
- Calculating final examination scores.
- Deciding whether an examination attempt is valid.
- Authoritatively maintaining examination timing.
- Independently persisting examination answers.
- Determining final examination submission status.
- Modifying backend business rules.
- Implementing the StaffWall personnel management system.

These functions belong to the backend or the relevant authoritative external system.

---

# 3. USERS AND ACCESS CATEGORIES

## 3.1 General User Categories

CBTWall shall support the following principal user categories:

1. Public visitors.
2. Institutional staff candidates.
3. External candidates.
4. Administrative users.

The exact administrative role hierarchy and permission assignments shall be determined by the backend.

## 3.2 Public Visitor

A public visitor is an individual who accesses CBTWall without authentication.

A public visitor shall be able to:

- View the homepage.
- Read platform information.
- View general candidate information.
- Access publicly available guidance.
- Navigate to the appropriate authentication or registration entry point when enabled.

A public visitor shall not access protected application modules.

## 3.3 Institutional Staff Candidate

An institutional staff candidate is an FMC Keffi employee who participates in an examination.

Staff identity shall originate from StaffWall.

The frontend shall:

- Present the appropriate staff authentication interface.
- Support the agreed institutional authentication or SSO flow.
- Display relevant candidate information returned through authorised backend services.
- Avoid creating duplicate staff identity records.
- Present examination information and access instructions returned by the backend.

StaffWall remains the authoritative source of staff identity and personnel information.

The precise authentication handoff, token exchange and session management flow shall follow the institutional authentication architecture agreed in the backend project.

## 3.4 External Candidate

An external candidate is an examination participant whose identity is managed by CBTWall rather than sourced from StaffWall.

CBTWall shall support two external candidate registration pathways:

**A. Administrator-controlled registration**

An authorised administrator registers or creates an external candidate record.

The candidate subsequently follows the account activation or authentication process prescribed by the backend.

**B. Self-registration**

An external candidate accesses the public registration interface and submits the required registration information.

The backend validates the registration and applies the appropriate approval, activation and examination-registration rules.

Both pathways must converge on the backend's unified candidate validation and account management processes.

The frontend must not assume that successful form submission automatically means that a candidate has been approved or is eligible to participate in an examination.

## 3.5 Administrative Users

Administrative users are authenticated users authorised to perform management functions.

The frontend shall support role-sensitive navigation and access to authorised administrative functions.

Possible administrative responsibilities include:

- Managing examinations.
- Managing questions.
- Managing candidates.
- Monitoring examination attempts.
- Viewing and managing results.
- Reviewing administrative information.

The actual role names, hierarchy and permissions shall be supplied by the backend.

The frontend must not hardcode assumptions about administrative authority.

---

# 4. APPLICATION ARCHITECTURE AND TECHNOLOGY REQUIREMENTS

## 4.1 Frontend Technology Stack

The frontend shall use the following technologies:

| Technology | Purpose |
|---|---|
| React.js | Component-based frontend application |
| Vite | Development server and build tooling |
| JavaScript | Application programming language |
| Bootstrap 5 | Responsive layout and foundational styling |
| Custom CSS | CBTWall-specific design system |
| React Router DOM | Client-side routing |
| Axios | HTTP communication with backend APIs |
| React Context API | Shared application state |
| React Icons | Interface iconography |
| Chart.js | Dashboard charts and visual reporting where required |

The frontend must not introduce Tailwind CSS as a styling dependency.

Additional dependencies must be justified and approved before adoption.

## 4.2 Application Structure

The application shall follow a modular structure that separates API services, shared components, layouts, pages, routes, configuration and utilities.

The proposed structure is:

```text
src/
│
├── api/
│   ├── client.js
│   ├── examinations.js
│   ├── questions.js
│   ├── candidates.js
│   ├── attempts.js
│   └── results.js
│
├── assets/
│   ├── images/
│   ├── icons/
│   └── logos/
│
├── components/
│   ├── common/
│   ├── navigation/
│   └── feedback/
│
├── config/
│
├── context/
│
├── hooks/
│
├── layouts/
│   ├── PublicLayout.jsx
│   ├── AdminLayout.jsx
│   └── CandidateLayout.jsx
│
├── pages/
│   ├── public/
│   ├── dashboard/
│   ├── examinations/
│   ├── questions/
│   ├── candidates/
│   ├── attempts/
│   └── results/
│
├── routes/
│
├── utils/
│
├── App.jsx
├── index.css
└── main.jsx
```

This structure is the initial architectural reference. The implementation guide may refine it while preserving modularity and separation of responsibilities.

## 4.3 Layout Separation

Three principal layouts shall be implemented.

### PublicLayout

Used for:

- Homepage.
- Public information pages.
- Candidate information.
- Public registration pages where applicable.

### AdminLayout

Used for:

- Administrative dashboard.
- Examination management.
- Question management.
- Candidate management.
- Attempts management.
- Results management.

It shall provide a consistent sidebar, top navigation and content area.

### CandidateLayout

Used for:

- Candidate dashboard.
- Examination listings.
- Candidate history.
- Candidate profile.
- Other candidate-facing pages.

The actual examination-taking interface may use a dedicated distraction-free layout rather than the general CandidateLayout.

---

# 5. FUNCTIONAL REQUIREMENTS

Requirements are identified using unique IDs to support implementation tracking and testing.

Priority definitions:

- **Must:** Required for the initial usable product.
- **Should:** Important, but may follow the first implementation milestone.
- **Could:** Desirable enhancement.

## 5.1 Public Interface Requirements

| ID | Requirement | Priority |
|---|---|---|
| PUB-001 | The application shall display a public homepage. | Must |
| PUB-002 | The homepage shall identify CBTWall as a digital assessment platform. | Must |
| PUB-003 | The homepage shall display the institutional identity for the initial FMC Keffi deployment. | Must |
| PUB-004 | The homepage shall present the platform's major capabilities. | Must |
| PUB-005 | The homepage shall provide navigation to relevant public sections. | Must |
| PUB-006 | The homepage shall provide candidate information and guidance. | Must |
| PUB-007 | The public interface shall provide appropriate authentication or registration entry points when those workflows are available. | Must |
| PUB-008 | The public interface shall be responsive. | Must |
| PUB-009 | The public interface shall not expose protected application data. | Must |
| PUB-010 | The public interface shall display appropriate loading or error feedback when public data is requested from the backend. | Should |

## 5.2 Authentication and Session Requirements

The authentication architecture is being finalised in the backend project. The frontend shall implement the agreed flow rather than independently defining one.

| ID | Requirement | Priority |
|---|---|---|
| AUTH-001 | The frontend shall provide the authentication entry point for institutional staff. | Must |
| AUTH-002 | The frontend shall support the approved StaffWall institutional authentication or SSO integration flow. | Must |
| AUTH-003 | The frontend shall provide an external candidate login interface. | Must |
| AUTH-004 | The frontend shall provide an external candidate self-registration interface. | Must |
| AUTH-005 | The frontend shall support the administrator-controlled external candidate registration workflow through the administrative interface. | Must |
| AUTH-006 | The frontend shall display validation errors returned by the backend. | Must |
| AUTH-007 | The frontend shall display appropriate authentication failure messages. | Must |
| AUTH-008 | The frontend shall handle authenticated and unauthenticated navigation states. | Must |
| AUTH-009 | The frontend shall provide a logout action. | Must |
| AUTH-010 | The frontend shall handle expired or invalid authentication sessions according to the approved token/session strategy. | Must |
| AUTH-011 | The frontend shall redirect users to the appropriate interface after successful authentication. | Must |
| AUTH-012 | The frontend shall prevent ordinary navigation into protected pages when the required authenticated state is absent. | Must |
| AUTH-013 | The frontend shall display user information returned by the authenticated backend. | Should |

### Authentication Boundary

The frontend must not:

- Treat a locally stored user role as the sole source of permission.
- Decide whether an individual is an FMC Keffi employee.
- Create institutional staff identities.
- Decide whether a candidate has been approved.
- Grant examination eligibility.
- Treat a successful login response as automatic examination eligibility.

The backend remains responsible for these decisions.

## 5.3 Administrative Dashboard Requirements

| ID | Requirement | Priority |
|---|---|---|
| ADM-001 | The application shall provide an administrative dashboard. | Must |
| ADM-002 | The dashboard shall display an overview of available examinations. | Must |
| ADM-003 | The dashboard shall display candidate statistics returned by the backend. | Must |
| ADM-004 | The dashboard shall display examination attempt statistics where available. | Must |
| ADM-005 | The dashboard shall display relevant examination status summaries. | Must |
| ADM-006 | The dashboard shall provide navigation to authorised modules. | Must |
| ADM-007 | The dashboard shall display relevant recent activity where supported by backend data. | Should |
| ADM-008 | The dashboard shall provide useful empty states when no records are available. | Must |
| ADM-009 | The dashboard shall display loading, success and error states. | Must |
| ADM-010 | Dashboard information shall reflect backend data rather than hardcoded production values. | Must |

### Dashboard Presentation

The dashboard should use:

- Summary cards.
- Status indicators.
- Tables or compact lists.
- Charts where they provide meaningful information.
- Quick navigation actions.
- Recent activity summaries where supported.

The dashboard should prioritise operational information over decorative elements.

## 5.4 Examination Management Requirements

The examination management module shall allow authorised administrators to manage examination configurations.

| ID | Requirement | Priority |
|---|---|---|
| EXM-001 | The frontend shall display a list of examinations accessible to the authenticated administrator. | Must |
| EXM-002 | The frontend shall provide an examination creation interface. | Must |
| EXM-003 | The frontend shall provide an examination details view. | Must |
| EXM-004 | The frontend shall provide an examination editing interface for authorised users. | Must |
| EXM-005 | The frontend shall display examination status. | Must |
| EXM-006 | The frontend shall support examination scheduling interfaces. | Must |
| EXM-007 | The frontend shall provide interfaces for configuring examination duration. | Must |
| EXM-008 | The frontend shall provide interfaces for configuring examination instructions. | Must |
| EXM-009 | The frontend shall display configured examination information. | Must |
| EXM-010 | The frontend shall provide an interface for managing the questions associated with an examination. | Must |
| EXM-011 | The frontend shall display examination publication or availability status. | Must |
| EXM-012 | The frontend shall display backend validation errors during examination creation or modification. | Must |
| EXM-013 | The frontend shall request confirmation before potentially destructive examination actions. | Must |
| EXM-014 | The frontend shall display appropriate feedback after successful examination operations. | Must |
| EXM-015 | The frontend shall support searching and filtering examinations. | Should |
| EXM-016 | The frontend shall support pagination where the backend provides paginated examination data. | Must |

### Examination Listing

The examination listing should provide relevant information, including:

- Examination title.
- Examination identifier where available.
- Examination date or schedule.
- Duration.
- Status.
- Candidate or registration information where authorised.
- Available administrative actions.

The exact fields shall follow the backend serializer and API contract.

### Examination Configuration

The frontend shall present a clear examination configuration workflow.

Configuration fields must reflect the backend's actual examination model.

Possible configuration areas include:

- Examination title.
- Description.
- Instructions.
- Start date and time.
- End date and time.
- Duration.
- Associated questions.
- Candidate eligibility or examination access configuration.
- Other examination settings exposed by the backend.

The frontend must not independently determine examination eligibility or override server-side scheduling rules.

## 5.5 Question Bank Management Requirements

The question bank module shall provide an interface for creating, managing and organising examination questions.

| ID | Requirement | Priority |
|---|---|---|
| QST-001 | The frontend shall display a list of questions available to authorised users. | Must |
| QST-002 | The frontend shall provide a question creation interface. | Must |
| QST-003 | The frontend shall provide a question editing interface. | Must |
| QST-004 | The frontend shall provide a question details view. | Must |
| QST-005 | The frontend shall support the question and answer option structures defined by the backend. | Must |
| QST-006 | The frontend shall allow the correct option to be configured by authorised users where supported by the backend. | Must |
| QST-007 | The frontend shall support question categorisation where supported. | Should |
| QST-008 | The frontend shall display question validation errors returned by the backend. | Must |
| QST-009 | The frontend shall provide question deletion or removal controls subject to backend permissions. | Must |
| QST-010 | The frontend shall request confirmation before destructive question operations. | Must |
| QST-011 | The frontend shall support searching and filtering questions. | Should |
| QST-012 | The frontend shall support pagination where required. | Must |
| QST-013 | The frontend shall support question selection or assignment to an examination according to the backend workflow. | Must |

### Question Interface Considerations

Question creation and editing interfaces should:

- Clearly distinguish the question text from answer options.
- Make the correct answer selection obvious to authorised administrators.
- Provide clear add/remove option controls.
- Display validation messages beside relevant fields.
- Avoid accidental submission or loss of unsaved changes.

The frontend must follow the actual question schema provided by the backend.

Additional question types, such as image-based questions, multiple-select questions, passage-based questions or essay questions, shall only be implemented when confirmed as supported by the backend.

## 5.6 Candidate Management Requirements

The candidate management module shall provide administrative interfaces for managing examination participants.

| ID | Requirement | Priority |
|---|---|---|
| CAN-001 | The frontend shall display a list of candidates accessible to authorised administrators. | Must |
| CAN-002 | The frontend shall provide candidate details views. | Must |
| CAN-003 | The frontend shall distinguish institutional staff candidates from external candidates where the backend provides this classification. | Must |
| CAN-004 | The frontend shall support administrator-controlled external candidate registration. | Must |
| CAN-005 | The frontend shall display candidate registration information. | Must |
| CAN-006 | The frontend shall display candidate approval or activation status where available. | Must |
| CAN-007 | The frontend shall display examination eligibility or registration status returned by the backend. | Must |
| CAN-008 | The frontend shall support searching and filtering candidates. | Should |
| CAN-009 | The frontend shall support pagination. | Must |
| CAN-010 | The frontend shall display candidate information returned by the backend. | Must |
| CAN-011 | The frontend shall provide relevant administrative actions subject to backend permissions. | Must |
| CAN-012 | The frontend shall display registration and validation errors. | Must |

### Candidate Classification

The frontend shall accommodate:

**Institutional staff candidates**

- Their identity is sourced from StaffWall.
- They must not be treated as newly created external personnel.
- Their relevant identity information shall be displayed using authorised CBTWall backend data.

**External candidates**

- Their identity is managed within CBTWall.
- They may enter through administrator-controlled registration or self-registration.
- Their account status, approval status and examination eligibility must be treated as distinct concepts where the backend exposes these states.

The frontend must not merge these concepts into a single generic registration status.

## 5.7 Candidate Dashboard Requirements

| ID | Requirement | Priority |
|---|---|---|
| CDH-001 | The frontend shall provide a dedicated candidate dashboard. | Must |
| CDH-002 | The dashboard shall display relevant candidate information. | Must |
| CDH-003 | The dashboard shall display examinations available to the candidate. | Must |
| CDH-004 | The dashboard shall distinguish available, upcoming, in-progress and completed examinations where supported by backend status data. | Must |
| CDH-005 | The dashboard shall provide access to examination instructions. | Must |
| CDH-006 | The dashboard shall display examination attempt history where available. | Must |
| CDH-007 | The dashboard shall display results when authorised and available. | Must |
| CDH-008 | The dashboard shall provide clear examination access actions. | Must |
| CDH-009 | The dashboard shall display empty, loading and error states. | Must |

The candidate dashboard must not expose administrative controls.

## 5.8 Examination Instructions and Preparation Requirements

| ID | Requirement | Priority |
|---|---|---|
| INS-001 | The frontend shall display examination instructions before an attempt begins. | Must |
| INS-002 | The frontend shall display relevant examination details. | Must |
| INS-003 | The frontend shall display examination duration where provided. | Must |
| INS-004 | The frontend shall communicate important examination rules. | Must |
| INS-005 | The frontend shall provide a clear action to proceed when the backend authorises examination commencement. | Must |
| INS-006 | The frontend shall communicate when an examination is not yet available or the candidate is not authorised to begin. | Must |
| INS-007 | The frontend shall prevent accidental navigation into the examination-taking interface before the required backend authorisation. | Must |

The instruction screen should be visually distinct from the actual examination interface.

It should clearly communicate the transition from preparation to examination participation.

## 5.9 Examination Participation Requirements

This module is a critical part of the product.

| ID | Requirement | Priority |
|---|---|---|
| ATT-001 | The frontend shall provide a dedicated examination-taking interface. | Must |
| ATT-002 | The interface shall display the current question. | Must |
| ATT-003 | The interface shall display the available answer options. | Must |
| ATT-004 | The interface shall allow candidates to select an answer. | Must |
| ATT-005 | The interface shall provide navigation between questions. | Must |
| ATT-006 | The interface shall provide a question navigation panel or equivalent question overview. | Must |
| ATT-007 | The interface shall indicate answered and unanswered questions. | Must |
| ATT-008 | The interface shall display a countdown timer based on authoritative backend timing information. | Must |
| ATT-009 | The interface shall provide an examination submission action. | Must |
| ATT-010 | The interface shall request confirmation before voluntary final submission. | Must |
| ATT-011 | The interface shall communicate successful submission using the backend response. | Must |
| ATT-012 | The interface shall display appropriate feedback when an answer operation fails. | Must |
| ATT-013 | The interface shall handle examination state changes returned by the backend. | Must |
| ATT-014 | The interface shall provide appropriate handling for an expired examination attempt. | Must |
| ATT-015 | The interface shall minimise unnecessary navigation and distractions during an examination. | Must |
| ATT-016 | The interface shall remain usable on supported desktop and tablet screen sizes. | Must |
| ATT-017 | The interface shall provide appropriate responsive behaviour for smaller devices. | Should |
| ATT-018 | The interface shall support the question types confirmed by the backend. | Must |

### Examination Screen Structure

The examination screen should contain the following principal areas:

1. Examination identification.
2. Candidate identification or examination session information, where appropriate.
3. Countdown timer.
4. Question number and total question count.
5. Question content.
6. Answer options or appropriate response controls.
7. Previous and next navigation.
8. Question navigation overview.
9. Answered/unanswered indicators.
10. Submit examination action.

The visual design must prioritise question readability and answer selection.

### Timer Behaviour

The countdown timer displayed by the frontend must reflect the backend's authoritative examination timing.

The frontend may update the displayed countdown locally between synchronisation points, but it must not become the authority for the actual examination deadline.

The frontend must not allow browser refresh, clock manipulation or local state changes to extend an examination attempt.

The precise timing synchronisation and timeout handling mechanism shall be specified in the API Integration Guide after backend confirmation.

### Answer Handling

The frontend shall collect candidate responses and communicate them to the backend through the approved API.

The implementation must account for:

- Successful answer submission.
- Failed answer submission.
- Network interruption.
- Delayed API responses.
- Repeated submission attempts.
- Existing saved answers returned by the backend.
- Examination state changes.

The backend remains responsible for authoritative answer persistence.

The exact autosave or explicit-save mechanism shall follow the backend contract.

### Question Navigation

The candidate should be able to move between questions without losing previously recorded answers.

The question navigation panel should visually distinguish:

- Current question.
- Answered question.
- Unanswered question.
- Other backend-defined question states, if any.

The interface must not present a question as successfully saved merely because the candidate selected an answer locally.

### Submission Behaviour

Before voluntary final submission, the frontend should display a confirmation prompt.

The confirmation should communicate that submission is a consequential action.

Following submission:

- The frontend shall await the backend response.
- It shall display the authoritative submission status.
- It shall prevent ordinary further answer editing when the backend indicates that the attempt is closed.
- It shall direct the candidate to the appropriate completion or result screen.

The backend determines whether submission is accepted, complete or otherwise valid.

## 5.10 Examination Attempts Management Requirements

The administrative attempts module shall provide authorised users with access to examination attempt records.

| ID | Requirement | Priority |
|---|---|---|
| ATM-001 | The frontend shall display examination attempt records available to authorised users. | Must |
| ATM-002 | The frontend shall display relevant candidate information. | Must |
| ATM-003 | The frontend shall display the associated examination. | Must |
| ATM-004 | The frontend shall display attempt status returned by the backend. | Must |
| ATM-005 | The frontend shall display attempt start and submission information where available. | Must |
| ATM-006 | The frontend shall provide attempt details views where authorised. | Must |
| ATM-007 | The frontend shall support searching and filtering attempts. | Should |
| ATM-008 | The frontend shall support pagination. | Must |
| ATM-009 | The frontend shall display appropriate empty and error states. | Must |

The frontend must not independently change an attempt's status or determine whether an attempt should be considered valid.

## 5.11 Results Management Requirements

| ID | Requirement | Priority |
|---|---|---|
| RES-001 | The frontend shall provide an administrative results interface. | Must |
| RES-002 | The frontend shall display results returned by the backend. | Must |
| RES-003 | The frontend shall display candidate and examination references where authorised. | Must |
| RES-004 | The frontend shall display scores or grades returned by the backend. | Must |
| RES-005 | The frontend shall display result status where supported. | Must |
| RES-006 | The frontend shall provide candidate result views where authorised. | Must |
| RES-007 | The frontend shall support result filtering and searching. | Should |
| RES-008 | The frontend shall provide appropriate result detail views. | Must |
| RES-009 | The frontend shall support result export or printing only where the backend and product requirements provide for it. | Should |
| RES-010 | The frontend shall display appropriate messages when results are not yet available. | Must |

### Results Integrity

The frontend shall never calculate or modify official examination scores independently.

It may perform presentation formatting, such as displaying percentages or charts, only when the underlying values and calculation rules are supplied or approved by the backend/product specification.

The backend remains the authoritative source of examination results.

## 5.12 Notifications and Feedback Requirements

| ID | Requirement | Priority |
|---|---|---|
| NTF-001 | The application shall provide a reusable notification presentation mechanism. | Must |
| NTF-002 | The application shall display success feedback after successful operations. | Must |
| NTF-003 | The application shall display meaningful error feedback. | Must |
| NTF-004 | The application shall display validation feedback. | Must |
| NTF-005 | The application shall provide loading indicators during asynchronous operations. | Must |
| NTF-006 | The application shall provide confirmation dialogs for destructive or consequential actions. | Must |
| NTF-007 | The application shall provide empty-state messages where no records exist. | Must |
| NTF-008 | The application shall support backend-driven notifications when the notification API becomes available. | Should |

Messages should be clear, concise and actionable.

Technical stack traces and internal backend error details must not be displayed to ordinary users.

## 5.13 Profile and Account Requirements

| ID | Requirement | Priority |
|---|---|---|
| PRF-001 | The application shall provide an appropriate profile interface. | Must |
| PRF-002 | The profile interface shall display information returned by the backend. | Must |
| PRF-003 | The interface shall distinguish editable information from read-only information. | Must |
| PRF-004 | The interface shall provide logout access. | Must |
| PRF-005 | The interface shall provide account-related actions supported by the backend. | Should |

The frontend must respect the distinction between StaffWall-owned personnel information and CBTWall-managed candidate account information.

It must not expose editable controls for authoritative personnel data unless explicitly authorised by the integration design.

---

# 6. NAVIGATION AND ROUTING REQUIREMENTS

## 6.1 General Routing

The application shall use React Router DOM for client-side navigation.

Routes shall be centrally organised rather than scattered as hardcoded strings throughout unrelated components.

The route structure should distinguish public, administrative and candidate routes.

## 6.2 Proposed Route Inventory

The following is an initial route proposal. Final route names may be adjusted during implementation without changing the functional requirements.

| Area | Proposed route |
|---|---|
| Public homepage | `/` |
| Platform information | `/platform` |
| Candidate information | `/candidate-information` |
| Staff authentication | `/staff/login` |
| External candidate login | `/candidate/login` |
| External candidate registration | `/candidate/register` |
| Admin dashboard | `/admin/dashboard` |
| Examination listing | `/admin/examinations` |
| Examination creation | `/admin/examinations/create` |
| Examination details | `/admin/examinations/:id` |
| Examination editing | `/admin/examinations/:id/edit` |
| Question bank | `/admin/questions` |
| Question creation | `/admin/questions/create` |
| Question details | `/admin/questions/:id` |
| Question editing | `/admin/questions/:id/edit` |
| Candidate listing | `/admin/candidates` |
| Candidate details | `/admin/candidates/:id` |
| Attempts listing | `/admin/attempts` |
| Attempt details | `/admin/attempts/:id` |
| Results listing | `/admin/results` |
| Result details | `/admin/results/:id` |
| Candidate dashboard | `/candidate/dashboard` |
| Available examinations | `/candidate/examinations` |
| Candidate examination details | `/candidate/examinations/:id` |
| Examination instructions | `/candidate/examinations/:id/instructions` |
| Examination participation | `/candidate/attempts/:attemptId` |
| Candidate attempt history | `/candidate/attempts` |
| Candidate results | `/candidate/results` |
| Candidate profile | `/candidate/profile` |

These routes are frontend navigation proposals, not backend API endpoints.

## 6.3 Route Protection

The frontend shall implement route guards appropriate to the authentication architecture.

Route protection shall:

- Distinguish public routes from protected routes.
- Distinguish administrative routes from candidate routes.
- Respect authenticated user context.
- Redirect unauthenticated users appropriately.
- Display access-denied states where applicable.
- Handle expired sessions.
- Avoid displaying protected content while authentication status is unresolved.

Backend permission checks remain mandatory regardless of frontend route protection.

---

# 7. USER INTERFACE AND EXPERIENCE REQUIREMENTS

## 7.1 Design Philosophy

CBTWall shall have a professional, modern, clean and trustworthy institutional design.

The interface must not look like an unmodified Bootstrap template.

Bootstrap 5 shall provide the responsive foundation, while custom CSS shall establish the product's identity.

The design should prioritise:

- Readability.
- Clarity.
- Consistency.
- Efficient navigation.
- Accessibility.
- Operational usefulness.
- Visual hierarchy.
- Responsive behaviour.

## 7.2 Brand Identity

CBTWall shall maintain a distinct product identity within the WALL ecosystem.

The initial FMC Keffi deployment may display institutional identity, but the CBTWall product interface must not be entirely defined by the institution's colour scheme.

### Primary Colour Palette

| Colour | Hexadecimal | Usage |
|---|---|---|
| Midnight Navy | `#14243A` | Main brand colour and sidebar |
| Electric Blue | `#2457D6` | Primary buttons and interactive elements |
| Sky Blue | `#38BDF8` | Highlights and supporting accents |
| Cool Grey | `#F4F7FB` | Main application background |
| White | `#FFFFFF` | Cards and surfaces |
| Charcoal | `#263445` | Main text |
| Muted Grey | `#64748B` | Supporting text |
| Success Green | `#198754` | Successful states |
| Warning Amber | `#F0AD4E` | Warning states |
| Danger Red | `#DC3545` | Error and destructive states |

## 7.3 Typography

The application shall use the Inter typeface.

The interface should use appropriate font weights:

- 400: Regular text.
- 500: Medium text.
- 600: Section headings and emphasis.
- 700: Strong headings.
- 800: Major display headings where appropriate.

Text must be sufficiently readable for adult institutional users.

The examination interface must prioritise question and answer readability over decorative typography.

## 7.4 Administrative Layout

The administrative interface shall use:

- Dark navy sidebar.
- Light cool-grey content background.
- White content cards.
- Electric-blue primary actions.
- Clear section headings.
- Consistent tables and forms.

Initial layout dimensions:

| Element | Target |
|---|---|
| Expanded sidebar | 260px |
| Collapsed sidebar | 76px |
| Top navigation | 72px |
| Standard card radius | 12px |
| Button and input radius | 8px |
| Modal radius | 14px |
| Card padding | 20–24px |

These are design targets and may be adjusted for responsive behaviour.

The sidebar should support collapse and expansion.

On smaller screens, it should become an appropriate mobile navigation drawer or equivalent responsive navigation pattern.

## 7.5 Candidate Layout

The candidate portal shall be simpler than the administrative dashboard.

It should provide:

- Clear navigation.
- Examination availability information.
- Candidate status information.
- Examination access actions.
- Attempt history.
- Result information where authorised.

It must not display administrative navigation or controls.

## 7.6 Examination Interface Design

The examination interface shall use a dedicated visual design.

It should:

- Minimise distractions.
- Use high-contrast text.
- Provide clear question boundaries.
- Display a highly visible timer.
- Make answer selection obvious.
- Provide accessible question navigation.
- Provide a clear submission control.
- Avoid unnecessary animations.
- Maintain usability on common examination devices.

The examination screen should not inherit the full administrative sidebar.

## 7.7 Responsive Design

The application shall support:

- Desktop computers.
- Laptop computers.
- Tablets.
- Mobile phones.

The administrative dashboard may prioritise desktop usability while remaining responsive.

The examination interface must be optimised for the screen sizes supported by the institution's examination deployment.

No essential function should become inaccessible on a supported screen size.

## 7.8 Component Consistency

Reusable components should be developed for recurring interface elements, including:

- Buttons.
- Inputs.
- Select controls.
- Search fields.
- Tables.
- Pagination.
- Modals.
- Confirmation dialogs.
- Status badges.
- Breadcrumbs.
- Page headers.
- Cards.
- Loading indicators.
- Empty states.
- Error messages.
- Toast notifications.

A component should have consistent behaviour and styling wherever it is used.

---

# 8. BACKEND AND API INTEGRATION REQUIREMENTS

## 8.1 General Integration Principles

The frontend shall communicate with the CBTWall backend through REST APIs.

All HTTP requests shall be managed through a central Axios client or an approved equivalent.

Feature-specific API functions shall be separated into appropriate service modules.

Proposed API service files include:

- `client.js`
- `examinations.js`
- `questions.js`
- `candidates.js`
- `attempts.js`
- `results.js`

Authentication-related services shall be added only after the backend authentication architecture and API contracts are established.

## 8.2 API Integration Requirements

| ID | Requirement |
|---|---|
| API-001 | All backend requests shall use the configured API base URL. |
| API-002 | API communication shall be centralised through the approved HTTP client. |
| API-003 | API responses shall be handled consistently. |
| API-004 | Backend validation errors shall be presented appropriately. |
| API-005 | Network failures shall be handled gracefully. |
| API-006 | Loading states shall be displayed during relevant requests. |
| API-007 | Protected requests shall use the approved authentication mechanism. |
| API-008 | API response structures shall be handled according to actual backend contracts. |
| API-009 | API service functions shall be separated by functional module. |
| API-010 | The frontend shall not fabricate production records to simulate backend functionality. |

## 8.3 Backend Authority

The following responsibilities remain backend-controlled:

| Responsibility | Authority |
|---|---|
| Staff identity | StaffWall |
| CBTWall authentication decisions | CBTWall backend and approved institutional authentication flow |
| External candidate identity | CBTWall backend |
| Candidate approval | CBTWall backend |
| Examination eligibility | CBTWall backend |
| Examination scheduling rules | CBTWall backend |
| Examination timing | CBTWall backend |
| Answer persistence | CBTWall backend |
| Examination submission validity | CBTWall backend |
| Score calculation | CBTWall backend |
| Official examination results | CBTWall backend |
| Permissions and access control | CBTWall backend |

## 8.4 API Contract Management

The frontend developer shall not assume that a proposed page route corresponds to a backend endpoint.

Actual API paths, request payloads, response structures, pagination conventions, error formats and authentication requirements shall be obtained from the backend implementation.

The API Integration Guide shall be updated as backend contracts become available.

---

# 9. APPLICATION STATE AND DATA HANDLING

## 9.1 State Management

React Context API shall be used for shared application state where appropriate.

Potential shared contexts include:

- Authentication context.
- User context.
- Notification context.
- Application configuration context.

Local component state should be used for temporary interface state.

The frontend should avoid unnecessary global state.

## 9.2 Data Retrieval

The frontend shall retrieve application records from the backend.

It shall support:

- Loading indicators.
- Empty states.
- Error states.
- Refreshing data.
- Pagination.
- Search and filtering.
- Data presentation.

## 9.3 Form Handling

Forms shall:

- Use clear labels.
- Validate required fields.
- Display validation errors.
- Prevent accidental repeated submissions.
- Indicate submission progress.
- Display backend validation feedback.
- Provide clear success or failure messages.

Frontend validation is for usability and must not replace backend validation.

## 9.4 Unsaved Changes

Where appropriate, the frontend should warn users before navigating away from forms containing unsaved changes.

This is particularly important for examination configuration and question creation.

During an active examination, the interface must follow the approved answer persistence and recovery behaviour rather than relying on ordinary form-state warnings.

---

# 10. SECURITY REQUIREMENTS

## 10.1 General Security

The frontend shall follow secure application development practices.

It must:

- Use HTTPS in production.
- Avoid exposing secrets in frontend source code.
- Avoid embedding privileged API credentials.
- Avoid trusting client-side permissions as security controls.
- Handle authentication tokens according to the approved architecture.
- Avoid exposing sensitive candidate information.
- Prevent unauthorised navigation into protected application areas.
- Display safe error messages.

## 10.2 Authentication Security

The frontend shall follow the backend-approved JWT and institutional authentication design.

The exact token storage, refresh, rotation, logout and SSO callback mechanisms shall be specified in the authentication integration documentation.

The frontend developer must not independently select a token storage strategy that conflicts with the agreed architecture.

## 10.3 Examination Security

The frontend must not be treated as the security boundary for examinations.

It shall:

- Display only authorised examination information.
- Submit answers through approved backend endpoints.
- Respect backend attempt status.
- Respect backend examination deadlines.
- Avoid exposing correct answers to candidates.
- Avoid displaying administrative question-bank information in candidate examination responses.
- Handle expired or closed attempts appropriately.

The frontend must not claim to provide anti-cheating guarantees merely through browser-side controls.

Any proctoring, lockdown browser or advanced examination monitoring requirements require separate product and technical specifications.

## 10.4 Sensitive Information

The frontend must avoid unnecessary exposure of:

- Staff personnel information.
- Candidate personal information.
- Authentication tokens.
- Examination answers.
- Correct answer information.
- Administrative records.

Information must be displayed only when authorised by the backend.

---

# 11. NON-FUNCTIONAL REQUIREMENTS

## 11.1 Performance

| ID | Requirement |
|---|---|
| NFR-001 | The application should load efficiently on standard institutional internet connections. |
| NFR-002 | Large lists shall use pagination or an appropriate data-loading strategy. |
| NFR-003 | The application shall avoid unnecessary repeated API requests. |
| NFR-004 | Components should be structured to minimise unnecessary re-rendering. |
| NFR-005 | Large application modules should use appropriate code splitting where beneficial. |
| NFR-006 | The examination interface should remain responsive during active participation. |

Performance targets shall be refined during implementation and testing against the actual deployment environment.

## 11.2 Reliability

| ID | Requirement |
|---|---|
| NFR-007 | The frontend shall handle temporary network failures gracefully. |
| NFR-008 | The frontend shall prevent accidental duplicate form submissions where appropriate. |
| NFR-009 | The frontend shall clearly communicate failed operations. |
| NFR-010 | Examination answer handling shall follow the approved persistence and recovery strategy. |

## 11.3 Usability

| ID | Requirement |
|---|---|
| NFR-011 | The interface shall use consistent navigation patterns. |
| NFR-012 | The application shall provide clear page headings and action labels. |
| NFR-013 | Important actions shall be visually distinguishable. |
| NFR-014 | Forms shall provide understandable validation feedback. |
| NFR-015 | Examination instructions shall be easy to understand. |
| NFR-016 | The examination interface shall minimise unnecessary interaction complexity. |

## 11.4 Accessibility

The frontend should follow recognised accessibility practices, with WCAG 2.1 AA as the target guideline where applicable.

It should support:

- Sufficient colour contrast.
- Readable typography.
- Keyboard navigation.
- Visible focus indicators.
- Appropriate form labels.
- Accessible button names.
- Meaningful status indicators.
- Appropriate semantic HTML.

Colour must not be the only means of communicating a status.

## 11.5 Maintainability

| ID | Requirement |
|---|---|
| NFR-017 | The frontend shall use a modular component architecture. |
| NFR-018 | API communication shall be separated from presentation components. |
| NFR-019 | Shared components shall be reusable. |
| NFR-020 | Application configuration shall be centralised. |
| NFR-021 | Code shall follow consistent naming and formatting conventions. |
| NFR-022 | The repository shall contain adequate developer documentation. |

## 11.6 Browser Compatibility

The frontend shall support current stable versions of:

- Google Chrome.
- Microsoft Edge.
- Mozilla Firefox.

Safari support should be considered for compatible candidate devices.

The examination interface must be tested on the browsers approved for the institution's examination environment.

---

# 12. ERROR HANDLING AND USER FEEDBACK

The application shall provide standardised feedback for the following situations:

| Situation | Expected behaviour |
|---|---|
| Data is loading | Display a suitable loading indicator |
| No records exist | Display a helpful empty state |
| Validation fails | Display relevant field-level messages |
| API request fails | Display a meaningful error message |
| Authentication expires | Follow the approved session-expiry flow |
| Access is denied | Display an access-denied message |
| Record is not found | Display a not-found state |
| Save succeeds | Display success feedback |
| Delete is requested | Display confirmation before proceeding |
| Examination submission succeeds | Display authoritative submission confirmation |
| Examination attempt expires | Display the backend-confirmed expired state |
| Network interruption occurs during examination | Follow the approved answer recovery and synchronisation behaviour |

Error messages must not expose internal technical information to ordinary users.

---

# 13. TESTING AND QUALITY ASSURANCE REQUIREMENTS

## 13.1 General Testing

The frontend shall undergo:

- Component testing.
- Form validation testing.
- Routing tests.
- API integration testing.
- Responsive interface testing.
- Authentication-flow testing.
- Role-based navigation testing.
- End-to-end workflow testing.
- Examination interface testing.
- Browser compatibility testing.

## 13.2 Module Testing

Each module must be tested independently before full integration.

Minimum module coverage shall include:

**Public interface**
- Homepage loads successfully.
- Navigation links work.
- Responsive behaviour is correct.

**Authentication**
- Valid authentication flow.
- Invalid authentication feedback.
- Session expiry.
- Logout.
- Appropriate post-login navigation.

**Examinations**
- Listing.
- Creation.
- Editing.
- Details.
- Validation.
- Scheduling presentation.

**Questions**
- Listing.
- Creation.
- Editing.
- Correct answer selection.
- Option management.
- Validation.

**Candidates**
- Listing.
- Details.
- Administrator-controlled registration.
- External candidate registration status.
- Search and filtering.

**Examination participation**
- Instructions.
- Attempt commencement.
- Question navigation.
- Answer selection.
- Answer persistence feedback.
- Timer display.
- Submission.
- Expired attempt handling.

**Results**
- Result listing.
- Result details.
- Candidate result presentation.
- Unavailable results handling.

## 13.3 Examination Workflow Testing

The examination workflow requires particular attention.

The team must verify:

1. An authorised candidate can access the candidate dashboard.
2. The candidate sees only examinations returned as available to them.
3. The candidate can access the instructions for an authorised examination.
4. The backend authorises the commencement of an examination attempt.
5. The examination interface displays the correct attempt information.
6. The candidate can navigate between questions.
7. Answer selections are communicated to the backend.
8. The interface reflects the backend's answer persistence state.
9. The displayed timer follows the authoritative timing information.
10. The candidate can submit the examination.
11. The backend confirms the submission.
12. The candidate sees the appropriate completion state.
13. An expired or closed attempt cannot be treated as an active attempt by the frontend.

## 13.4 Acceptance Criteria

The frontend shall be considered ready for initial deployment when:

- All Must-priority requirements implemented for the approved release scope have passed their tests.
- The public homepage functions correctly.
- The administrative and candidate layouts are implemented.
- Required modules are integrated with the actual backend APIs.
- Authentication follows the approved integration architecture.
- Protected routes behave appropriately.
- The examination interface supports the approved examination workflow.
- Backend-authoritative data is displayed correctly.
- Loading, empty, success and error states are implemented.
- The application is responsive across supported devices.
- No critical security or functional defects remain.
- The project can be installed and run using the documented instructions.
- The production build completes successfully.

---

# 14. DEVELOPMENT AND VERSION CONTROL REQUIREMENTS

## 14.1 Repository

The frontend source code shall be maintained in the dedicated GitHub repository:

`cbtwall-frontend`

Repository ownership and access shall be managed by the project owner.

## 14.2 Development Workflow

The developer shall:

1. Clone the approved repository.
2. Install dependencies.
3. Configure environment variables.
4. Run the development server.
5. Implement assigned modules.
6. Test changes locally.
7. Commit changes using meaningful commit messages.
8. Push changes to the appropriate branch.
9. Submit changes for review where required.

## 14.3 Branching

The recommended branching structure is:

- `main`: stable approved code.
- `develop`: integration branch.
- `feature/*`: individual feature branches.
- `fix/*`: bug-fix branches.

The final workflow shall be documented in the Implementation Guide.

## 14.4 Code Quality

Developers shall:

- Preserve established project conventions.
- Avoid unnecessary duplication.
- Use meaningful component and function names.
- Keep API logic separate from presentation logic.
- Avoid committing secrets.
- Avoid committing unnecessary build artefacts.
- Ensure new dependencies are justified.
- Avoid modifying approved shared styles without considering their effect on existing pages.

---

# 15. ASSUMPTIONS AND DEPENDENCIES

## 15.1 Assumptions

This specification assumes that:

1. CBTWall backend development continues independently.
2. The backend exposes REST API endpoints for frontend integration.
3. The backend remains authoritative for examination and candidate business rules.
4. StaffWall remains the authoritative source of FMC Keffi staff identity.
5. External candidate identities are managed within CBTWall.
6. Both administrator-controlled and self-registration pathways are supported for external candidates.
7. The initial deployment is for FMC Keffi.
8. The frontend is expected to accommodate future institutional deployment.
9. The developer will use the existing React/Vite project foundation.
10. The existing public homepage and agreed visual identity are retained.

## 15.2 Dependencies

Frontend implementation depends on:

- Completion of the relevant CBTWall backend APIs.
- Confirmation of the authentication architecture.
- Confirmation of StaffWall integration requirements.
- Backend serializers and request/response structures.
- Backend permission definitions.
- Examination lifecycle and timing contracts.
- Candidate registration and approval workflows.
- Result availability and presentation rules.
- Deployment environment configuration.

## 15.3 External Integration Dependency

StaffWall integration is a critical dependency for institutional staff authentication and identity.

The frontend shall integrate through the approved CBTWall authentication and integration flow.

It must not assume direct access to StaffWall databases or create a separate authoritative staff identity store.

---

# 16. UNRESOLVED REQUIREMENTS AND ITEMS REQUIRING CONFIRMATION

The following items must be resolved through backend architecture decisions or product-owner approval before their corresponding frontend workflows are finalised.

| ID | Item requiring confirmation | Responsible party |
|---|---|---|
| OPEN-001 | Final institutional authentication and SSO flow | Backend/Product Owner |
| OPEN-002 | Exact JWT access and refresh token handling strategy | Backend/Product Owner |
| OPEN-003 | Final authentication API request and response structures | Backend Team |
| OPEN-004 | Final administrative role hierarchy and permissions | Backend/Product Owner |
| OPEN-005 | Exact external candidate registration fields | Backend/Product Owner |
| OPEN-006 | External candidate approval and activation workflow | Backend/Product Owner |
| OPEN-007 | Exact examination configuration fields | Backend Team |
| OPEN-008 | Supported examination question types | Backend/Product Owner |
| OPEN-009 | Question assignment and examination configuration workflow | Backend Team |
| OPEN-010 | Examination attempt commencement contract | Backend Team |
| OPEN-011 | Answer persistence and autosave mechanism | Backend Team |
| OPEN-012 | Examination timer synchronisation strategy | Backend Team |
| OPEN-013 | Examination expiry and automatic submission behaviour | Backend Team |
| OPEN-014 | Handling of temporary network interruption during an examination | Backend/Product Owner |
| OPEN-015 | Whether examination results are immediately available after submission | Backend/Product Owner |
| OPEN-016 | Result publication and candidate visibility rules | Backend/Product Owner |
| OPEN-017 | Export and printing requirements | Product Owner |
| OPEN-018 | Notification delivery and retrieval mechanism | Backend Team |
| OPEN-019 | Institutional branding configuration for future deployments | Product Owner |
| OPEN-020 | Supported examination devices and browser policy | Product Owner |

These items must not be resolved through arbitrary frontend assumptions.

---

# 17. FUTURE ENHANCEMENTS

The following capabilities may be considered for subsequent releases, subject to product approval and backend support:

- Additional institutional deployments.
- Advanced examination analytics.
- Bulk candidate registration and import.
- Bulk question import.
- Advanced examination reporting.
- Question randomisation.
- Question and option shuffling.
- Examination attempt review tools.
- Additional question formats.
- Printable result reports.
- Enhanced notifications.
- Examination monitoring and proctoring integrations.
- Additional accessibility enhancements.
- Advanced examination configuration.

These are future considerations and are not automatically included in the initial implementation scope.

---

# 18. IMPLEMENTATION PRIORITY AND RELEASE PHASING

The frontend should be implemented in logical stages.

## Phase 1 — Frontend Foundation

- Public homepage.
- Application routing.
- Global design system.
- Public layout.
- Shared components.
- Administrative layout.
- Candidate layout.
- API client foundation.
- Environment configuration.

## Phase 2 — Authentication and User Access

- Institutional staff authentication.
- External candidate login.
- External candidate registration.
- Session management.
- Protected routes.
- Role-sensitive navigation.

This phase depends on the approved backend authentication architecture.

## Phase 3 — Administrative Modules

- Administrative dashboard.
- Examination management.
- Question bank.
- Candidate management.

## Phase 4 — Candidate Modules

- Candidate dashboard.
- Examination availability.
- Examination instructions.
- Examination attempt commencement.
- Examination participation.

## Phase 5 — Attempts and Results

- Administrative attempts monitoring.
- Candidate attempt history.
- Results management.
- Candidate result presentation.

## Phase 6 — Integration, Testing and Refinement

- Full backend integration.
- End-to-end testing.
- Responsive testing.
- Security-related frontend review.
- Performance optimisation.
- User experience refinement.
- Production build and deployment preparation.

The phases are implementation groupings, not permission to disregard dependencies. For example, authentication-dependent modules may be developed with isolated interface prototypes while awaiting backend contracts, but must not be treated as production-ready until integration is complete.

---

# 19. DOCUMENT GOVERNANCE

## 19.1 Authority

This document is the primary frontend requirements reference for CBTWall Version 1.0.

The frontend team shall use it to guide implementation and identify missing requirements.

The document does not replace:

- The backend Software Requirements Specification.
- The backend API documentation.
- The Frontend Implementation Guide.
- The UI/UX Design Reference Pack.
- The approved institutional authentication architecture.

## 19.2 Change Management

Changes to requirements shall be reviewed and approved by the product owner.

Where a change affects:

- Backend contracts.
- User roles.
- Authentication.
- Examination security.
- Examination timing.
- Candidate eligibility.
- Scoring.
- Results.

The relevant backend and product stakeholders must also review the change.

## 19.3 Version History

| Version | Date | Description |
|---|---|---|
| 1.0 | 10 November 2026 | Initial frontend SRS prepared for developer handoff |

---

# 20. FINAL REQUIREMENTS STATEMENT

CBTWall shall provide a professional, secure, responsive and user-friendly frontend for the administration and conduct of computer-based examinations.

The frontend shall support public information access, institutional and external candidate access, examination administration, question management, candidate management, examination participation, attempt monitoring and result presentation.

The implementation shall follow the approved React/Vite architecture, use Bootstrap 5 with a custom CBTWall design system, and integrate with the Django REST Framework backend through documented API contracts.

The frontend shall not independently assume responsibility for institutional identity, authentication authority, candidate eligibility, examination timing, answer persistence, scoring or official results.

The successful delivery of CBTWall requires close alignment between the frontend implementation, backend business rules, StaffWall institutional identity integration and the approved UI/UX specifications.

**CBTWall: A structured digital platform for institutional assessment.**

**End of Document**