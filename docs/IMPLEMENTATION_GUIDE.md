# CBTWall Frontend Developer Implementation Guide

**Project:** CBTWall – Computer-Based Testing Platform  
**Document:** Frontend Developer Implementation Guide  
**Version:** 1.0  
**Status:** Initial Developer Handoff Guide  
**Prepared for:** CBTWall Frontend Development Team  
**Project Owner:** FriskyTech / CBTWall Project Team  
**Initial Deployment:** Federal Medical Centre, Keffi, Nasarawa State, Nigeria  
**Frontend Repository:** `cbtwall-frontend`  
**Frontend Stack:** React, Vite, JavaScript, Bootstrap 5  
**Backend Stack:** Django REST Framework, PostgreSQL, JWT  
**Date:** 10 November 2026

---

# 1. PURPOSE OF THIS GUIDE

This document provides the technical implementation instructions for the CBTWall frontend development team.

It translates the requirements in the CBTWall Frontend SRS into practical development conventions and procedures.

The developer is expected to use this guide alongside:

1. CBTWall Frontend Software Requirements Specification (SRS).
2. CBTWall UI/UX Design Reference Pack.
3. CBTWall API Integration Guide.
4. Backend API documentation.
5. Approved product-owner decisions.

This guide establishes:

- How to obtain and set up the project.
- The frontend technology stack.
- Project structure and module organisation.
- Routing and layout conventions.
- Component development standards.
- API communication conventions.
- State management.
- Authentication integration boundaries.
- Form and table implementation.
- Examination interface implementation.
- Error handling.
- Responsive design.
- Testing expectations.
- Git collaboration procedures.
- Development and submission standards.

The objective is to ensure that all developers contribute to one consistent application rather than building disconnected modules with different architectural and design approaches.

# 2. PROJECT OVERVIEW

## 2.1 Product Description

CBTWall is a web-based computer-based testing platform designed to support institutional examination administration and participation.

Its initial deployment is intended for staff promotion examinations at Federal Medical Centre, Keffi.

The platform supports:

- Institutional staff candidates.
- External candidates.
- Administrative users.
- Examination management.
- Question bank management.
- Candidate registration and management.
- Examination participation.
- Examination attempt monitoring.
- Results management.

CBTWall is part of the broader WALL ecosystem.

StaffWall is the authoritative source of FMC Keffi staff identity and personnel information.

CBTWall manages its own examination workflows and external candidate identities.

## 2.2 Frontend Development Objective

The frontend developer is responsible for building a polished, maintainable and responsive user interface that communicates with the CBTWall backend.

The developer must not independently redesign the application's architecture or introduce new business rules without approval.

## 2.3 Development Philosophy

The implementation shall follow these principles:

1. Modular architecture.
2. Reusable components.
3. Separation of presentation and API logic.
4. Consistent design system.
5. Clear naming conventions.
6. Responsive interfaces.
7. Backend-authoritative business logic.
8. Maintainable code.
9. Incremental implementation.
10. Git-based collaboration.

# 3. TECHNOLOGY STACK

The following technology stack has been approved.

| Technology | Responsibility |
|---|---|
| React.js | Frontend application |
| Vite | Development environment and build tooling |
| JavaScript | Application language |
| Bootstrap 5 | Responsive layout and foundational styling |
| Custom CSS | CBTWall visual identity and interface styling |
| React Router DOM | Navigation and routing |
| Axios | Backend API communication |
| React Context API | Shared application state |
| React Icons | Interface icons |
| Chart.js | Charts and visual reporting |
| Git | Version control |
| GitHub | Source code collaboration |

## 3.1 Important Restrictions

The following must be observed:

- Do not introduce Tailwind CSS.
- Do not replace Bootstrap with another CSS framework.
- Do not introduce a different frontend architecture without approval.
- Do not duplicate existing dependencies.
- Do not introduce unnecessary libraries.
- Do not replace the existing public homepage with a different template.
- Do not modify the global design tokens casually.
- Do not introduce a second independent API communication mechanism.

Additional packages may be introduced where a genuine technical requirement exists, but the developer should explain the need before adding them.

# 4. REPOSITORY SETUP

## 4.1 Repository

The project is maintained in the GitHub repository:

`cbtwall-frontend`

The repository will contain the approved frontend foundation, public homepage, configuration, routing foundation and project documentation.

## 4.2 Clone the Repository

Open Command Prompt or the VS Code terminal.

Execute:

```cmd
git clone https://github.com/FriskyChuks/cbtwall-frontend.git
```

Enter the project directory:

```cmd
cd cbtwall-frontend
```

Install dependencies:

```cmd
npm install
```

Start the development server:

```cmd
npm run dev
```

The developer should use the local URL provided by Vite.

## 4.3 Environment Configuration

The project uses Vite environment variables.

Create a local `.env` file in the project root.

Example:

```env
VITE_APP_NAME=CBTWall
VITE_APP_VERSION=1.0.0
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

The backend base URL must be adjusted to the actual development environment.

The repository should include a `.env.example` file containing the expected variable names and non-secret example values.

The actual `.env` file must not be committed to Git.

**Important:** Vite exposes variables prefixed with `VITE_` to browser-side code. Never place passwords, secret keys, private API credentials or other confidential values in these variables.

# 5. EXISTING PROJECT FOUNDATION

The developer must first inspect the existing project before adding new files.

The initial project foundation already includes:

- React/Vite setup.
- Bootstrap 5.
- Global CSS.
- CBTWall colour tokens.
- Application configuration.
- Initial routing foundation.
- Public homepage.
- Public layout.
- Public homepage stylesheet.
- Existing dependency configuration.

The current homepage should be preserved as the approved public interface foundation.

## 5.1 Global Entry Point

The application entry point is:

`src/main.jsx`

The existing entry point imports Bootstrap and global styles before rendering the application.

The developer should not duplicate these imports inside individual page components.

## 5.2 Global Styling

The global stylesheet is:

`src/index.css`

It contains the main CBTWall design tokens.

Existing tokens include:

```css
:root {
    --cbt-primary: #2457D6;
    --cbt-primary-dark: #1D46B0;
    --cbt-navy: #14243A;
    --cbt-navy-light: #1D304A;
    --cbt-sky: #38BDF8;

    --cbt-body-bg: #F4F7FB;
    --cbt-card-bg: #FFFFFF;
    --cbt-text: #263445;
    --cbt-text-muted: #64748B;
    --cbt-heading: #14243A;
    --cbt-border: #E2E8F0;

    --cbt-success: #198754;
    --cbt-warning: #F0AD4E;
    --cbt-danger: #DC3545;

    --cbt-sidebar-width: 260px;
    --cbt-sidebar-collapsed-width: 76px;
    --cbt-topbar-height: 72px;

    --cbt-radius-sm: 8px;
    --cbt-radius: 12px;
    --cbt-radius-lg: 16px;
}
```

These tokens should be reused across the application.

Developers should avoid hardcoding different versions of the same brand colours in multiple files.

## 5.3 Public Stylesheet

The public interface stylesheet is:

`src/layouts/public.css`

It contains the public homepage and public layout styling.

Public styles are intentionally separated from the internal dashboard design.

Do not move public styles into the global stylesheet without a clear reason.

## 5.4 Application Configuration

The application configuration is:

`src/config/app.js`

The application should retrieve configuration values from this central file instead of accessing environment variables throughout unrelated components.

## 5.5 Routing Foundation

The route definitions are organised under:

`src/routes/`

The route path configuration is maintained in:

`src/routes/routePaths.js`

New routes should be added through the approved routing structure rather than scattered hardcoded route strings.

# 6. PROJECT DIRECTORY STRUCTURE

The following is the target directory structure.

```text
cbtwall-frontend/
│
├── public/
│
├── docs/
│   ├── SRS.md
│   ├── IMPLEMENTATION_GUIDE.md
│   ├── UI_UX_GUIDE.md
│   ├── API_INTEGRATION_GUIDE.md
│   ├── NAVIGATION_AND_WORKFLOWS.md
│   └── assets/
│       ├── wireframes/
│       ├── mockups/
│       └── diagrams/
│
├── src/
│   │
│   ├── api/
│   │   ├── client.js
│   │   ├── examinations.js
│   │   ├── questions.js
│   │   ├── candidates.js
│   │   ├── attempts.js
│   │   └── results.js
│   │
│   ├── assets/
│   │   ├── images/
│   │   ├── icons/
│   │   └── logos/
│   │
│   ├── components/
│   │   ├── common/
│   │   ├── navigation/
│   │   └── feedback/
│   │
│   ├── config/
│   │
│   ├── context/
│   │
│   ├── hooks/
│   │
│   ├── layouts/
│   │   ├── PublicLayout.jsx
│   │   ├── AdminLayout.jsx
│   │   └── CandidateLayout.jsx
│   │
│   ├── pages/
│   │   ├── public/
│   │   ├── dashboard/
│   │   ├── examinations/
│   │   ├── questions/
│   │   ├── candidates/
│   │   ├── attempts/
│   │   └── results/
│   │
│   ├── routes/
│   │
│   ├── utils/
│   │
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
│
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

Additional directories may be introduced when justified, but the developer must maintain the established separation of responsibilities.

# 7. MODULE ORGANISATION

Each functional module must maintain a clear separation between its API services, pages and shared components.

## 7.1 Examinations Module

Frontend location:

```text
src/
├── api/
│   └── examinations.js
│
└── pages/
    └── examinations/
        ├── ExaminationList.jsx
        ├── ExaminationCreate.jsx
        ├── ExaminationDetails.jsx
        ├── ExaminationEdit.jsx
        └── components/
```

Responsibilities:

- Display examinations.
- Create examinations.
- Edit examinations.
- View examination details.
- Manage examination configuration.
- Display examination status.
- Manage examination-question relationships where supported.

## 7.2 Questions Module

Frontend location:

```text
src/
├── api/
│   └── questions.js
│
└── pages/
    └── questions/
        ├── QuestionList.jsx
        ├── QuestionCreate.jsx
        ├── QuestionDetails.jsx
        ├── QuestionEdit.jsx
        └── components/
```

Responsibilities:

- Display questions.
- Create questions.
- Edit questions.
- Manage answer options.
- Select correct answers.
- Organise questions according to supported backend capabilities.

## 7.3 Candidates Module

Frontend location:

```text
src/
├── api/
│   └── candidates.js
│
└── pages/
    └── candidates/
        ├── CandidateList.jsx
        ├── CandidateDetails.jsx
        ├── CandidateCreate.jsx
        └── components/
```

Responsibilities:

- Display candidates.
- View candidate details.
- Support administrator-controlled external candidate registration.
- Display candidate classification and status.
- Provide search and filtering.

## 7.4 Attempts Module

Frontend location:

```text
src/
├── api/
│   └── attempts.js
│
└── pages/
    └── attempts/
        ├── AttemptList.jsx
        ├── AttemptDetails.jsx
        └── components/
```

Responsibilities:

- Display examination attempts.
- View attempt information.
- Display attempt status.
- Provide administrative monitoring views.

The actual examination-taking interface may be organised separately under a dedicated candidate examination area once its detailed workflow and API contract are confirmed.

## 7.5 Results Module

Frontend location:

```text
src/
├── api/
│   └── results.js
│
└── pages/
    └── results/
        ├── ResultList.jsx
        ├── ResultDetails.jsx
        └── components/
```

Responsibilities:

- Display results.
- View result details.
- Display candidate performance information.
- Provide authorised administrative result views.
- Provide candidate result presentation.

# 8. LAYOUT IMPLEMENTATION

Three principal application layouts are required.

## 8.1 PublicLayout

File:

`src/layouts/PublicLayout.jsx`

This layout is already implemented.

It should remain responsible for:

- Public navigation.
- Public branding.
- Public page container.
- Public footer.
- Mobile navigation behaviour.

The developer should extend it only when additional public pages require shared functionality.

## 8.2 AdminLayout

File:

`src/layouts/AdminLayout.jsx`

This layout is to be implemented.

It shall contain:

**A. Sidebar**

- CBTWall brand/logo.
- Dashboard navigation.
- Examination navigation.
- Question bank navigation.
- Candidate navigation.
- Attempts navigation.
- Results navigation.
- Appropriate active navigation states.
- Collapse and expand controls.

**B. Topbar**

- Current page title or breadcrumb.
- Sidebar toggle.
- Notification entry point where supported.
- User profile menu.
- Logout entry point when authentication is integrated.

**C. Main Content**

- Page heading.
- Breadcrumbs where appropriate.
- Page action area.
- Module content.
- Responsive layout.

### Sidebar Behaviour

The sidebar should:

- Expand to approximately 260px.
- Collapse to approximately 76px.
- Preserve the selected navigation state.
- Use clear icons and labels.
- Provide tooltips where labels are hidden.
- Become a mobile navigation drawer on smaller screens.

The sidebar must not be duplicated inside individual administrative pages.

## 8.3 CandidateLayout

File:

`src/layouts/CandidateLayout.jsx`

The candidate layout shall be simpler than the administrative layout.

It should contain:

- Candidate brand/header.
- Candidate navigation.
- Candidate profile access.
- Candidate notifications where supported.
- Main content area.

It must not display administrative navigation.

## 8.4 Examination Layout

The examination-taking interface should have a dedicated layout.

It should not inherit the full administrative sidebar or ordinary candidate dashboard navigation.

The layout should prioritise:

- Examination information.
- Timer.
- Questions.
- Answer controls.
- Question navigation.
- Submission.

The candidate should remain focused on the active examination.

# 9. COMPONENT DEVELOPMENT STANDARDS

## 9.1 General Principles

Developers should build reusable components for recurring interface patterns.

A component should be created when it improves consistency, maintainability or reuse.

Avoid both extremes:

- Repeating the same interface implementation throughout the application.
- Creating excessively generic components that become difficult to maintain.

## 9.2 Shared Components

Recommended shared components include:

```text
src/components/
│
├── common/
│   ├── PageHeader.jsx
│   ├── PrimaryButton.jsx
│   ├── StatusBadge.jsx
│   ├── SearchInput.jsx
│   ├── DataTable.jsx
│   ├── Pagination.jsx
│   ├── FormField.jsx
│   ├── ConfirmDialog.jsx
│   └── LoadingSpinner.jsx
│
├── navigation/
│   ├── AdminSidebar.jsx
│   ├── AdminTopbar.jsx
│   └── Breadcrumbs.jsx
│
└── feedback/
    ├── EmptyState.jsx
    ├── ErrorState.jsx
    ├── SuccessMessage.jsx
    └── ToastNotification.jsx
```

This is a recommended component inventory, not a requirement to create every component before it is needed.

## 9.3 Component Naming

Use PascalCase for React components.

Examples:

- `ExaminationList.jsx`
- `CandidateDetails.jsx`
- `AdminSidebar.jsx`
- `QuestionForm.jsx`

Use camelCase for functions and variables.

Examples:

- `fetchExaminations`
- `handleSubmit`
- `isLoading`
- `candidateDetails`

## 9.4 Component Responsibilities

Components should have clear responsibilities.

For example:

- A page component manages the page-level composition.
- A form component manages the presentation and interaction of form fields.
- An API service handles backend requests.
- A reusable table component handles tabular presentation.
- A layout component provides shared navigation and page structure.

Avoid placing all API calls, forms, tables and layout logic in one large component.

# 10. API COMMUNICATION

## 10.1 Central API Client

All backend requests must use the central Axios client.

File:

`src/api/client.js`

The client shall be responsible for:

- Base URL configuration.
- Common request configuration.
- Approved authentication header handling.
- Common response handling.
- Consistent network error handling.

The exact authentication interceptors shall be implemented after the backend authentication architecture is confirmed.

Do not create multiple Axios instances for unrelated modules without approval.

## 10.2 Module API Services

Each module shall have a dedicated API service file.

For example:

`src/api/examinations.js`

Its responsibilities include exposing the approved examination API operations.

Possible operations may include:

- Retrieve examinations.
- Retrieve one examination.
- Create an examination.
- Update an examination.
- Delete an examination, if permitted.
- Retrieve associated examination information.

These operation names describe frontend service responsibilities. Actual endpoint paths and request structures must come from backend documentation.

## 10.3 API Separation

API requests should not be scattered throughout unrelated UI components.

The preferred flow is:

```text
Page Component
      |
      v
Module API Service
      |
      v
Central Axios Client
      |
      v
Django REST Framework API
      |
      v
Response
      |
      v
Page State / Component Rendering
```

## 10.4 API Response Handling

The developer must inspect the actual backend response structures before implementing data rendering.

Do not assume:

- All list endpoints return the same pagination structure.
- Every endpoint returns a `results` array.
- All error responses have the same format.
- Every record contains the same fields.
- Every operation returns HTTP 200.

Handle the actual backend response.

## 10.5 Error Handling

The frontend should distinguish between:

- Validation errors.
- Authentication errors.
- Permission errors.
- Not-found responses.
- Server errors.
- Network errors.

Error messages should be useful to the user.

Do not display raw stack traces or internal backend debugging information.

# 11. STATE MANAGEMENT

## 11.1 General Approach

Use React component state for local interface behaviour.

Use React Context API for genuinely shared application state.

Do not introduce Redux or another global state management library without approval.

## 11.2 Suggested Contexts

Potential shared contexts include:

```text
src/context/
├── AuthContext.jsx
├── UserContext.jsx
├── NotificationContext.jsx
└── AppContext.jsx
```

These are architectural suggestions.

Authentication context implementation must wait for the agreed backend authentication contract.

## 11.3 Local State

Local component state should manage:

- Modal visibility.
- Form field values.
- Search input.
- Current page in pagination.
- Selected table records.
- Sidebar expansion.
- Temporary loading indicators.

Avoid placing every form value or modal state in global context.

## 11.4 Server Data

Data retrieved from the backend should be handled consistently.

The developer should avoid maintaining multiple competing copies of the same server record across unrelated components.

Where a page updates a record, the interface should refresh or update the relevant displayed data according to the approved API workflow.

# 12. FORM IMPLEMENTATION STANDARDS

## 12.1 Form Design

All forms should:

- Use clear field labels.
- Group related information logically.
- Use appropriate input types.
- Indicate required fields.
- Provide validation feedback.
- Disable repeated submission while processing.
- Display backend errors.
- Provide appropriate success feedback.

## 12.2 Form Validation

Frontend validation should improve usability.

Backend validation remains authoritative.

The frontend must not assume that a locally valid form will necessarily be accepted by the backend.

When the backend returns validation errors, the developer should map them to the appropriate fields wherever possible.

## 12.3 Destructive Actions

Actions such as deleting questions or examinations must require appropriate confirmation.

The confirmation should identify the action being performed.

The frontend should not silently perform destructive operations.

## 12.4 Unsaved Changes

Where appropriate, warn users before leaving a form with unsaved changes.

This is especially important for:

- Examination configuration.
- Question creation.
- Question editing.
- Candidate registration.

Examination answer persistence requires its own dedicated handling and must not rely solely on ordinary form behaviour.

# 13. TABLES, SEARCH AND PAGINATION

## 13.1 Data Tables

Administrative lists should use a consistent table design.

Tables should support:

- Clear column headings.
- Appropriate spacing.
- Row-level actions.
- Status indicators.
- Empty states.
- Loading states.
- Responsive behaviour.

## 13.2 Search

Search controls should be provided where the SRS requires search functionality.

The developer must establish whether search is:

- Local filtering of the currently loaded records.
- Backend-driven search.
- A combination of both.

Large datasets should generally use backend-driven search.

## 13.3 Pagination

Pagination must follow the actual backend response format.

The developer should not assume a specific pagination convention.

Where the backend provides pagination metadata, the frontend must use that metadata to control the interface.

# 14. EXAMINATION INTERFACE IMPLEMENTATION

The examination interface requires special attention because it is the most operationally sensitive part of CBTWall.

## 14.1 Design Objective

The examination screen must be:

- Distraction-free.
- Readable.
- Responsive.
- Easy to navigate.
- Clear in its indication of answer status.
- Reliable in communicating examination state.

It should not look like an ordinary administrative dashboard.

## 14.2 Suggested Interface Structure

```text
+------------------------------------------------------+
| CBTWall       Examination Title       Time Remaining |
+------------------------------------------------------+
|                                                      |
|  QUESTION AREA                QUESTION NAVIGATION    |
|                                                      |
|  Question 1 of 50             [01] [02] [03] [04]    |
|                                                      |
|  Question text                [05] [06] [07] [08]    |
|                                                      |
|  ( ) Option A                 [09] [10] [11] [12]    |
|                                                      |
|  ( ) Option B                 Legend                 |
|                                                      |
|  ( ) Option C                 Answered               |
|                                                      |
|  ( ) Option D                 Unanswered             |
|                                                      |
|  Previous      Next           Current                |
|                                                      |
+------------------------------------------------------+
|                  SUBMIT EXAMINATION                  |
+------------------------------------------------------+
```

This is a structural illustration, not a final visual design.

The approved UI/UX reference pack shall provide the detailed screen design.

## 14.3 Question Navigation

The question navigation panel should distinguish:

- Current question.
- Answered questions.
- Unanswered questions.

The candidate should be able to select a question number and navigate to it.

The frontend should maintain a clear visual representation of the question state returned by or derived from authoritative backend data.

## 14.4 Timer

The timer must be based on authoritative backend timing information.

The frontend may calculate a displayed countdown from a confirmed server deadline, but it must not use the candidate's local system clock as the authority for the examination deadline.

The frontend must handle:

- Timer updates.
- Expired attempts.
- Network interruption.
- Backend state changes.
- Examination submission or closure.

The precise synchronisation strategy must follow the backend API Integration Guide.

## 14.5 Answer Persistence

The answer workflow must be implemented according to the backend's approved contract.

Before implementation, confirm:

- Whether answers are saved automatically.
- Whether saving occurs after each selection.
- Whether explicit save actions are required.
- Whether saved answers are returned when the attempt is resumed.
- How failed answer submissions are retried.
- How duplicate requests are handled.
- What happens when the examination expires.

The frontend must clearly distinguish a locally selected answer from a successfully persisted answer.

## 14.6 Examination Submission

The submission process should:

1. Allow the candidate to request submission.
2. Display a confirmation prompt.
3. Send the approved submission request.
4. Await the backend response.
5. Display the authoritative result of the operation.
6. Prevent ordinary further editing when the backend confirms the attempt is closed.
7. Navigate to the appropriate completion screen.

Do not assume that a successful button click means that the examination has been submitted.

# 15. AUTHENTICATION AND USER ACCESS

## 15.1 Important Architectural Rule

Authentication is a shared architectural concern, not a feature that each module should implement independently.

The authentication and StaffWall integration architecture is being established separately in the backend project.

The frontend developer must follow that approved architecture.

## 15.2 Staff Authentication

FMC Keffi staff identity is authoritative in StaffWall.

CBTWall must use the approved institutional authentication flow.

The frontend must not:

- Create a second authoritative staff identity.
- Treat a staff number entered into a form as proof of identity.
- Directly access StaffWall databases.
- Independently establish staff eligibility.

## 15.3 External Candidate Authentication

External candidate accounts are managed by CBTWall.

Both administrator-controlled registration and self-registration must be supported.

The frontend shall follow the backend's actual registration and activation requirements.

## 15.4 Route Protection

Implement shared route protection rather than duplicating authentication checks in every page.

The routing architecture should distinguish:

- Public routes.
- Authenticated administrative routes.
- Authenticated candidate routes.
- Dedicated examination routes.

Frontend route protection is not a replacement for backend authorisation.

## 15.5 Pending Authentication Details

Do not finalise token storage, refresh logic, SSO callback handling or authentication API endpoints until the backend integration contract is approved.

# 16. UI/UX IMPLEMENTATION STANDARDS

## 16.1 Approved Colour Palette

Use the following colours consistently:

| Name | Value |
|---|---|
| Midnight Navy | `#14243A` |
| Electric Blue | `#2457D6` |
| Sky Blue | `#38BDF8` |
| Cool Grey | `#F4F7FB` |
| White | `#FFFFFF` |
| Charcoal | `#263445` |
| Muted Grey | `#64748B` |
| Success | `#198754` |
| Warning | `#F0AD4E` |
| Danger | `#DC3545` |

## 16.2 Typography

Use Inter throughout the application.

Typography should maintain a clear hierarchy.

Avoid excessively small text, especially in administrative tables, navigation and examination questions.

## 16.3 Layout Dimensions

Initial design targets:

| Element | Specification |
|---|---|
| Expanded sidebar | 260px |
| Collapsed sidebar | 76px |
| Topbar | 72px |
| Standard card radius | 12px |
| Input/button radius | 8px |
| Modal radius | 14px |
| Card padding | 20–24px |

## 16.4 Visual Consistency

The developer shall use the approved UI/UX reference images as implementation references.

Do not introduce:

- Unrelated colour palettes.
- Inconsistent card designs.
- Different button styles for the same action.
- Unnecessary decorative elements.
- Excessively large empty spaces.
- Unreadable small text.
- Generic default Bootstrap styling where a custom component is required.

## 16.5 Responsive Design

All major interfaces must be tested on:

- Desktop.
- Laptop.
- Tablet.
- Mobile.

Tables may require responsive containers or alternative compact presentations.

The examination interface must receive particular attention because the available display area directly affects usability.

# 17. FILE AND CODE MANAGEMENT

## 17.1 Naming Conventions

Use the following conventions:

| Item | Convention | Example |
|---|---|---|
| React component | PascalCase | `CandidateList.jsx` |
| Function | camelCase | `fetchCandidates` |
| Variable | camelCase | `isLoading` |
| CSS class | kebab-case | `.candidate-card` |
| API service | camelCase | `candidates.js` |
| Context | PascalCase | `AuthContext.jsx` |
| Utility | camelCase | `formatDate.js` |

## 17.2 Import Organisation

Imports should be organised consistently:

1. React and third-party libraries.
2. Project components.
3. API services.
4. Hooks and contexts.
5. Utilities.
6. Stylesheets.

Avoid unnecessary imports and unused variables.

## 17.3 CSS Organisation

Prefer module-specific stylesheets where appropriate.

For example:

```text
pages/
└── examinations/
    ├── ExaminationList.jsx
    ├── ExaminationList.css
    ├── ExaminationCreate.jsx
    └── ExaminationCreate.css
```

Shared styling should remain centralised.

Avoid repeatedly defining global styles inside individual module stylesheets.

## 17.4 Code Readability

Developers should write code that another developer can understand and maintain.

Avoid:

- Extremely large page components.
- Unnecessary nested conditions.
- Duplicated API calls.
- Hardcoded production data.
- Unexplained magic values.
- Unnecessary dependencies.
- Unused components.
- Uncontrolled modifications to shared files.

# 18. GIT AND COLLABORATION WORKFLOW

## 18.1 Branching Strategy

The recommended branch structure is:

```text
main
  |
  └── develop
        |
        ├── feature/admin-layout
        ├── feature/examination-management
        ├── feature/question-management
        ├── feature/candidate-management
        ├── feature/candidate-dashboard
        ├── feature/examination-interface
        └── feature/results-management
```

`main` shall contain approved stable code.

`develop` shall contain integrated development work.

Feature branches shall contain individual development tasks.

## 18.2 Before Starting Work

The developer must update the local development branch.

Example:

```cmd
git checkout develop
git pull origin develop
```

Create a feature branch:

```cmd
git checkout -b feature/examination-management
```

## 18.3 During Development

After completing a logical unit of work:

```cmd
git status
git add .
git commit -m "Implement examination listing interface"
git push -u origin feature/examination-management
```

Commit messages should describe the actual work completed.

Examples:

- `Implement admin dashboard layout`
- `Add examination creation form`
- `Integrate question listing API`
- `Improve candidate registration validation`
- `Add examination timer display`

## 18.4 Pull Requests

Feature branches should be merged into `develop` through pull requests where the team's GitHub permissions and workflow support them.

The pull request should include:

- Description of the work.
- Modules affected.
- Screenshots for significant UI changes.
- Testing performed.
- Known limitations.
- Any required backend dependencies.

## 18.5 Shared Files

Files such as the following require special care:

- `src/index.css`
- `src/App.jsx`
- `src/routes/AppRoutes.jsx`
- `src/routes/routePaths.js`
- `src/api/client.js`
- Shared layouts.
- Shared components.

Multiple developers should not independently make conflicting changes to these files.

The project owner or designated technical lead should coordinate shared architectural changes.

## 18.6 Do Not Push Directly to Main

Feature development should not be pushed directly to `main`.

The stable branch should only receive approved changes.

# 19. DEVELOPMENT PHASING AND TASK ASSIGNMENT

The work should be divided into manageable implementation units.

## Phase 1 – Foundation

**Objective:** Complete the reusable application shell.

Tasks:

1. Inspect the existing project.
2. Confirm dependencies.
3. Confirm global styles.
4. Complete application routing foundation.
5. Implement AdminLayout.
6. Implement CandidateLayout.
7. Implement responsive navigation.
8. Build shared UI components.
9. Prepare API client foundation.

Expected outcome:

A functioning application shell with public, administrative and candidate layout foundations.

## Phase 2 – Authentication Integration

**Objective:** Implement the approved identity and access workflows.

Tasks:

1. Integrate institutional authentication.
2. Integrate external candidate login.
3. Integrate external candidate registration.
4. Implement shared authentication state.
5. Implement route protection.
6. Implement session handling.
7. Implement logout.
8. Implement role-sensitive navigation.

This phase depends on the backend authentication architecture.

## Phase 3 – Administrative Modules

**Objective:** Implement the administrative functionality.

Tasks:

1. Dashboard.
2. Examination management.
3. Question bank.
4. Candidate management.

Each module should be completed and tested against its actual backend APIs.

## Phase 4 – Candidate Modules

**Objective:** Implement candidate-facing functionality.

Tasks:

1. Candidate dashboard.
2. Examination listing.
3. Examination details.
4. Examination instructions.
5. Examination attempt commencement.
6. Examination participation interface.

## Phase 5 – Attempts and Results

Tasks:

1. Administrative attempts listing.
2. Attempt details.
3. Candidate attempt history.
4. Administrative results.
5. Candidate results.
6. Result presentation and reporting where approved.

## Phase 6 – Integration and Quality Assurance

Tasks:

1. Full API integration testing.
2. Authentication testing.
3. Examination workflow testing.
4. Responsive testing.
5. Browser testing.
6. Error handling review.
7. Performance review.
8. Production build.
9. Final acceptance testing.

# 20. TESTING REQUIREMENTS

## 20.1 Before Committing

Every developer must verify:

- The affected page loads.
- Navigation works.
- Forms behave correctly.
- API requests work where integration is available.
- Loading states display correctly.
- Error states display correctly.
- No obvious console errors remain.
- Responsive behaviour is acceptable.
- Existing unaffected pages still work.

## 20.2 Integration Testing

Test module interactions against the actual backend.

Do not treat static sample data as proof of successful API integration.

Temporary mock data may be used during interface prototyping if clearly separated from production logic and removed or replaced before integration acceptance.

## 20.3 Examination Testing

The examination interface must be tested under realistic conditions, including:

- Question navigation.
- Answer selection.
- Saved answer retrieval.
- Network interruption.
- Reconnection.
- Timer updates.
- Examination expiry.
- Submission.
- Attempt closure.

The test process must verify that the frontend accurately reflects backend state.

## 20.4 Build Verification

Before submitting work for integration:

```cmd
npm run build
```

The build must complete without errors.

The developer should also run any configured project tests and lint checks.

# 21. DEVELOPMENT ENVIRONMENT AND DEPLOYMENT

## 21.1 Development

The local Vite development server shall be used for frontend development.

The backend development server should be available where API integration is required.

CORS and backend API availability must be coordinated with the backend developer.

## 21.2 Production Build

The production build shall be generated using:

```cmd
npm run build
```

The output will normally be generated in:

```text
dist/
```

The production hosting and deployment configuration shall be agreed separately.

## 21.3 Environment Separation

Development, staging and production environments should use appropriate API base URLs.

Do not hardcode development URLs into individual modules.

The frontend must use the central application configuration.

# 22. DEVELOPER RESPONSIBILITIES

Every frontend developer is expected to:

1. Read the SRS before implementation.
2. Read this implementation guide.
3. Review the UI/UX reference pack.
4. Understand the existing project structure.
5. Follow the approved architecture.
6. Implement assigned modules.
7. Maintain consistency with the design system.
8. Integrate with actual backend APIs.
9. Handle errors and loading states.
10. Test work before committing.
11. Follow the Git workflow.
12. Document relevant implementation decisions.
13. Report missing API contracts or unclear requirements.
14. Avoid independently changing business rules.
15. Communicate blockers early.

A developer must not silently invent missing backend functionality.

Where a requirement is unclear, the developer should raise it for clarification.

# 23. DEFINITION OF DONE

A feature shall not be considered complete merely because its screen has been designed or its component renders.

A feature is considered complete when:

- It meets the applicable SRS requirements.
- It follows the approved UI/UX design.
- It uses the approved component and file organisation.
- It communicates with the correct backend service where integration is available.
- It displays loading, success, empty and error states as appropriate.
- It respects the approved access boundaries.
- It is responsive.
- It has been tested.
- It introduces no known critical regression.
- Its code has been committed and submitted through the agreed Git workflow.
- Its implementation has been reviewed and accepted.

# 24. IMPORTANT DEVELOPMENT RESTRICTIONS

The following restrictions are mandatory.

**1. Do not implement independent business logic.**

The frontend must not determine official eligibility, scoring, examination deadlines or submission validity.

**2. Do not create a separate staff identity system.**

StaffWall remains the authoritative source of FMC Keffi staff identity.

**3. Do not invent API endpoints.**

Obtain endpoint paths and payloads from the backend API documentation.

**4. Do not hardcode production records.**

Use actual backend data.

**5. Do not modify the approved visual identity without approval.**

Maintain the CBTWall colour palette and design conventions.

**6. Do not duplicate shared layouts.**

Use the approved PublicLayout, AdminLayout, CandidateLayout and dedicated examination layout.

**7. Do not implement authentication independently in individual modules.**

Authentication must be centralised according to the approved integration architecture.

**8. Do not commit secrets.**

Keep confidential configuration outside the repository.

**9. Do not push unstable work directly to main.**

Use the agreed feature-branch workflow.

**10. Do not treat the browser as the examination security authority.**

The backend remains authoritative for examination integrity.

# 25. IMPLEMENTATION REFERENCES

The developer must consult the following project documents:

| Document | Purpose |
|---|---|
| `SRS.md` | Functional and non-functional requirements |
| `IMPLEMENTATION_GUIDE.md` | Technical implementation conventions |
| `UI_UX_GUIDE.md` | Design system, screen specifications and visual references |
| `API_INTEGRATION_GUIDE.md` | Backend endpoints, request/response structures and integration rules |
| `NAVIGATION_AND_WORKFLOWS.md` | Navigation structure and user journeys |

Additional backend API documentation and authentication architecture documents shall be referenced as they become available.

# 26. FINAL IMPLEMENTATION DIRECTIVE

The objective is to build CBTWall as a coherent, maintainable and professional examination platform.

The frontend developer is expected to work from the approved project foundation rather than create a new application structure independently.

All modules must share the same design language, routing conventions, API communication approach and component standards.

The examination interface must receive particular attention because its reliability and usability are central to the purpose of CBTWall.

The frontend must remain aligned with the Django REST Framework backend and the wider WALL ecosystem, particularly the institutional identity relationship with StaffWall.

Where technical or business requirements remain unresolved, the developer must seek clarification rather than make assumptions.

**The SRS defines what must be built. This guide defines how the frontend should be built. The UI/UX reference pack will define what the finished screens should look like.**

---

**End of Document**