# CBTWall Frontend API Integration Guide

**Product:** CBTWall  
**Version:** 1.0  
**Status:** Initial Developer Handoff Guide  
**Date:** 10 November 2026

---

## 0. Current state (2026-12-01)

The backend contract is now confirmed and implemented. The frontend follows `cbtwall-backend/docs/API_CHANGES.md` and `schema.yaml`; where this guide says a contract is still to be agreed, that document wins.

- **Sign-in:** `POST /api/auth/login/` with staff `{file_number, password}` (checked by StaffWall; staff never choose an institution), external `{email, password}`, or admin `{username, password}`. JWT access token in `Authorization: Bearer`, single-use refresh tokens (`/api/auth/refresh/`), `GET /api/auth/me/` for roles and permissions per institution. Code: `src/api/auth.js`, `src/auth/`.
- **Areas:** a user with any permission in an institution uses the admin area; otherwise candidates use the candidate area. Officer or candidate, never both: enrolment suspends an officer's roles. Rules in `src/auth/access.js`.
- **Institution scope:** every business call is under `/api/institutions/<slug>/`; the admin area's institution comes from `me` (`src/hooks/useSelectedInstitution.js`, `src/components/withInstitution.jsx`).
- **Exam screen:** free navigation, flags, violation warnings and limit, resume, and the score at the end. See `src/pages/exam/` and section 8 of `API_CHANGES.md`.

---

## 1. Purpose

This document defines the standards for integrating the CBTWall React frontend with its Django REST Framework backend.

It establishes how frontend developers should organise API communication, handle responses, manage errors and coordinate with backend development.

This document does not define or invent backend endpoints. Actual endpoint paths, request payloads, response structures and authentication contracts must be obtained from the backend API documentation and confirmed backend implementation.

## 2. Backend Architecture

CBTWall backend technology:

- Django
- Django REST Framework
- PostgreSQL
- JWT-based authentication architecture

The frontend communicates with the backend through REST API endpoints.

The frontend must not directly access the PostgreSQL database.

## 3. API Configuration

The API base URL should be controlled through environment variables.

Example `.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

Example production configuration:

```env
VITE_API_BASE_URL=https://your-backend-domain.com/api
```

The production URL must be supplied during deployment.

Do not hardcode environment-specific API URLs throughout the application.

Do not place secrets, private keys, passwords or server credentials in frontend environment variables.

Remember that Vite exposes variables prefixed with `VITE_` to browser code.

## 4. Centralised API Client

All HTTP communication should use a centralised Axios client.

Recommended location:

`src/api/client.js`

Responsibilities:

- Configure the backend base URL.
- Configure common request headers.
- Handle standard response processing.
- Support the confirmed authentication mechanism.
- Handle common API errors.
- Provide a consistent HTTP communication interface.

Module-specific API files should import and use this client.

Do not create separate Axios instances in individual pages without an architectural reason.

## 5. API Module Organisation

Use one API service file for each major backend domain.

| Frontend API file | Backend application |
|---|---|
| `api/examinations.js` | `apps.examinations` |
| `api/questions.js` | `apps.questions` |
| `api/candidates.js` | `apps.candidates` |
| `api/attempts.js` | `apps.attempts` |
| `api/results.js` | `apps.results` |

The files should contain functions responsible for communicating with their respective API resources.

Pages and components should call these functions instead of embedding Axios requests throughout the interface.

Authentication-related API integration should be added only after the accounts/authentication architecture and backend contracts are confirmed.

Do not create an independent staff identity system in the frontend.

## 6. Backend and Frontend Responsibilities

### Backend responsibilities

The backend remains authoritative for:

- Authentication and identity verification.
- User permissions and access control.
- Examination configuration.
- Examination availability.
- Candidate eligibility.
- Question retrieval.
- Examination timing rules.
- Answer persistence.
- Attempt creation and submission.
- Result calculation and publication.
- Data validation.
- Business rules.

### Frontend responsibilities

The frontend is responsible for:

- Displaying backend data.
- Collecting user input.
- Performing appropriate client-side validation.
- Sending requests.
- Displaying success and error feedback.
- Managing interface loading states.
- Providing a responsive user experience.
- Presenting backend-authorised actions.

The frontend must not be treated as the authority for security-sensitive decisions.

## 7. Authentication and Identity Integration

Authentication is subject to the separately agreed institutional authentication architecture.

Current architectural decisions:

1. StaffWall is the authoritative source of FMC Keffi staff identity and personnel information.
2. CBTWall supports institutional staff and external candidates.
3. External candidates may be registered by administrators or through approved self-registration.
4. CBTWall must not create a competing staff identity database.
5. JWT is part of the backend authentication architecture.
6. The precise login, token issuance, refresh, validation and logout contracts must follow the confirmed backend implementation.

The frontend developer must not independently invent:

- Login endpoints.
- Token refresh endpoints.
- Staff identity lookup endpoints.
- SSO redirects.
- JWT claim structures.
- Permission mappings.
- Candidate registration contracts.

These must be obtained from the backend team.

## 8. Request and Response Handling

Use consistent request handling across modules.

Every API-driven screen should account for:

- Initial loading.
- Successful response.
- Empty response.
- Validation failure.
- Permission failure.
- Authentication failure.
- Server failure.
- Network failure.

The frontend should display useful messages without exposing internal server details.

### 8.1 Loading State

Display an appropriate loading indicator while waiting for a request.

Prevent repeated submissions where the action should only be performed once.

### 8.2 Empty State

When an endpoint returns no records, display a clear empty state.

Example:

"No examinations have been created yet."

Provide a relevant action if the user has permission to create a record.

### 8.3 Error State

Handle errors gracefully.

Examples include:
- Unable to connect to the server.
- You are not authorised to perform this action.
- The requested record could not be found.
- The submitted information requires correction.

Use backend validation messages where appropriate, but present them in a user-friendly manner.

## 9. Form Submission Standards

For forms:

1. Validate required fields on the frontend.
2. Submit data using the appropriate API service.
3. Disable the submit action while processing.
4. Display validation errors returned by the backend.
5. Display success feedback after confirmed success.
6. Refresh or update the relevant interface data.
7. Avoid duplicate submissions.

Frontend validation complements backend validation; it does not replace it.

## 10. Data Fetching and State Management

Use React state and the existing Context API architecture where appropriate.

Guidelines:

- Keep component state local where possible.
- Use shared context for genuinely shared application state.
- Avoid duplicating the same API data across unrelated components.
- Refresh data when necessary after create, update or delete operations.
- Avoid unnecessary API calls.
- Handle stale data appropriately.

Do not introduce a new state-management library without architectural approval.

## 11. Authentication State and Protected Routes

Protected routes must be based on the confirmed authentication and authorisation design.

The frontend should distinguish:

- Public routes.
- Authenticated administrative routes.
- Candidate routes.
- Examination routes.

The frontend should not rely solely on hiding navigation items for access control.

The backend must enforce permissions on every protected endpoint.

Authentication implementation must be coordinated with the backend team before the developer finalises route guards or token handling.

## 12. Examination API Integration

Examination-related communication requires special care.

The frontend must obtain examination information and candidate eligibility from the backend.

The backend must remain authoritative for:

- Examination availability.
- Examination start and end rules.
- Duration.
- Attempt creation.
- Question delivery.
- Answer persistence.
- Submission acceptance.
- Attempt completion.
- Result availability.

The frontend must not independently determine whether a candidate is eligible or whether an examination attempt is valid.

### 12.1 Timer Synchronisation

The examination timer must follow the backend's authoritative timing information.

A browser countdown may be used for display, but must not determine the actual validity of an attempt.

### 12.2 Answer Persistence

The frontend must implement the answer-saving mechanism defined by the backend contract.

The backend team must confirm:
- When answers should be saved.
- Whether saving is automatic or explicit.
- Whether answers are saved individually or in batches.
- How failed saves are retried.
- How the frontend determines successful persistence.
- How interrupted sessions are recovered.

Do not assume local browser storage is an authoritative answer store.

### 12.3 Examination Submission

The frontend must submit using the confirmed backend operation.

A successful visual button click does not mean an examination has been submitted.

The interface should show submission success only after receiving the backend's confirmation.

## 13. Pagination, Filtering and Searching

Where supported by the backend, use server-side pagination, filtering and searching for large datasets.

Do not download thousands of records simply to paginate them in the browser.

The frontend must follow the pagination format documented by the backend.

Do not assume a particular response structure until confirmed.

## 14. File Uploads and Downloads

For endpoints that support file uploads:

- Use the required multipart request format.
- Validate file type and size on the frontend where appropriate.
- Display upload progress when practical.
- Handle upload failures.
- Use backend-provided download resources or authorised download mechanisms.

The frontend must not assume that every endpoint accepts a file or that every response is JSON.

## 15. API Documentation and Contract Coordination

Before implementing a module, the frontend developer should obtain the relevant backend contract.

The contract should identify:

- Endpoint URL.
- HTTP method.
- Authentication requirements.
- Required permissions.
- Request payload.
- Successful response.
- Validation error structure.
- Pagination format, where applicable.
- Supported filters.
- Supported ordering.
- Relevant status values.

If an endpoint or response is unclear, consult the backend developer.

Do not invent API behaviour to make a screen appear functional.

## 16. API Testing

Test API integrations for:

- Successful requests.
- Invalid input.
- Missing required fields.
- Unauthenticated requests.
- Insufficient permissions.
- Non-existent records.
- Empty datasets.
- Server errors.
- Network interruption.
- Token expiration and recovery, once authentication contracts are confirmed.

Use the development backend during integration.

## 17. Security Requirements

- Never store passwords in browser storage.
- Never expose server secrets in frontend code.
- Never trust frontend permission checks as security enforcement.
- Never bypass backend validation.
- Do not log sensitive authentication tokens.
- Do not expose sensitive candidate information unnecessarily.
- Follow the approved JWT storage and refresh strategy.
- Do not create an independent authentication flow outside the agreed architecture.

## 18. Integration Workflow

Recommended sequence:

1. Confirm the module's backend API contract.
2. Review relevant backend models, serializers and views where necessary.
3. Create or update the corresponding API service file.
4. Integrate the API into the relevant page or component.
5. Implement loading, empty and error states.
6. Test successful and unsuccessful operations.
7. Verify permissions and access restrictions.
8. Confirm the interface reflects backend state correctly.

## 19. Final Integration Directive

The frontend is a client of the CBTWall backend.

It must respect backend business rules, data structures, identity architecture and security controls.

Where a contract is not yet confirmed, the developer should document the dependency and seek clarification rather than introduce assumptions.

The objective is a reliable and maintainable integration between the React frontend and Django REST Framework backend.