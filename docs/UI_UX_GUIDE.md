# CBTWall UI/UX Design Guide

**Product:** CBTWall  
**Version:** 1.0  
**Status:** Initial Developer Handoff Guide  
**Date:** 10 November 2026

---

## 1. Purpose

This document defines the visual design system, layout principles, interface behaviour and user experience standards for CBTWall.

It serves as the design reference for frontend implementation. Developers should use it alongside the Software Requirements Specification (SRS), Implementation Guide and approved screen mockups.

The objective is to deliver a professional, intuitive, responsive and accessible examination platform.

## 2. Product Design Direction

CBTWall should communicate:

- Professionalism and institutional reliability.
- Simplicity and ease of navigation.
- Security and confidence in digital examinations.
- Clarity of information and actions.
- A modern technology-driven experience.

The interface should be visually engaging without unnecessary decoration.

The candidate examination interface should prioritise concentration, readability and minimal distractions.

## 3. Brand Identity and Colour System

CBTWall has its own product identity and should not inherit the institutional colour palette of FMC Keffi or StaffWall.

### 3.1 Primary Colours

| Colour | Hex Code | Usage |
|---|---|---|
| Midnight Navy | `#14243A` | Sidebar, major headings, dark sections |
| Electric Blue | `#2457D6` | Primary buttons, active navigation, links |
| Sky Blue | `#38BDF8` | Highlights, information accents |
| Cool Grey | `#F4F7FB` | Main application background |
| White | `#FFFFFF` | Cards, forms, panels |
| Charcoal | `#263445` | Main text |
| Muted Grey | `#64748B` | Secondary text |
| Success Green | `#198754` | Successful actions and completed states |
| Warning Amber | `#F0AD4E` | Warnings and pending states |
| Danger Red | `#DC3545` | Errors, destructive actions and critical alerts |

### 3.2 Colour Usage

- Use Electric Blue for primary actions.
- Use Midnight Navy for administrative navigation.
- Use white cards against the Cool Grey background.
- Use semantic colours consistently for status indicators.
- Avoid introducing additional dominant colours without approval.

## 4. Typography

The preferred typeface is **Inter**.

| Element | Recommended Weight |
|---|---|
| Main page headings | 700–800 |
| Section headings | 600–700 |
| Card headings | 600 |
| Body text | 400 |
| Navigation items | 500–600 |
| Buttons | 600 |
| Supporting text | 400–500 |

Text should remain readable on desktop and mobile devices.

Do not reduce font sizes excessively to fit content into a screen.

## 5. Layout System

CBTWall will have four major layout types.

### 5.1 Public Layout

Used for publicly accessible pages.

Characteristics:
- Public navigation bar.
- CBTWall branding.
- Responsive content sections.
- Clear calls to action.
- Public information and candidate access guidance.
- Footer containing relevant product information.

The existing homepage is the initial reference implementation.

### 5.2 Administrative Layout

Used by authorised administrative users.

Characteristics:
- Dark navy sidebar.
- Top navigation bar.
- Main content area with Cool Grey background.
- White content cards.
- Breadcrumbs where appropriate.
- Page title and contextual actions.
- Responsive sidebar behaviour.

### 5.3 Candidate Layout

Used for candidate-facing pages outside an active examination.

Characteristics:
- Simpler navigation.
- Candidate identity/profile area.
- Examination information.
- Instructions and available actions.
- Responsive content layout.

### 5.4 Examination Layout

Used during active examinations.

This layout must be separate from the administrative and ordinary candidate layouts.

Characteristics:
- No administrative sidebar.
- Minimal navigation.
- Clearly visible examination timer.
- Question and answer area.
- Question navigation panel.
- Save/submission status indicators.
- Clear examination controls.
- Responsive design.

The examination interface should minimise distractions and unnecessary visual elements.

## 6. Layout Dimensions and Spacing

Recommended desktop dimensions:

| Element | Dimension |
|---|---|
| Expanded sidebar | 260px |
| Collapsed sidebar | 76px |
| Topbar | 72px |
| Standard card radius | 12px |
| Button/input radius | 8px |
| Modal radius | 14px |
| Card padding | 20–24px |

These values are design references, not rigid constraints where responsive behaviour requires adjustment.

Use consistent spacing throughout the application.

## 7. Navigation Design

Administrative navigation should be grouped logically.

Suggested groups:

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

The final navigation items and permissions must follow the approved requirements and backend access-control model.

Navigation should support:
- Active menu highlighting.
- Expandable groups where needed.
- Collapsed sidebar mode.
- Mobile navigation.
- Clear icons and labels.

## 8. Dashboard Design

The administrative dashboard should provide an operational overview.

Potential dashboard elements include:
- Total examinations.
- Published examinations.
- Registered candidates.
- Active examination sessions.
- Completed attempts.
- Recent examinations.
- Recent activity.
- Examination statistics.

Only display figures supported by actual backend data.

Avoid fabricated dashboard statistics.

Use cards, tables, charts and concise summaries. Charts should communicate useful information rather than serve as decoration.

## 9. Tables and Data Presentation

Administrative tables should support the relevant operations for each module.

Common capabilities:
- Search.
- Pagination.
- Sorting where applicable.
- Filtering.
- Status badges.
- Row-level actions.
- Empty states.
- Loading states.
- Error states.

Use readable table headings and sufficient row spacing.

Avoid excessive columns. Place less frequently used information in a detail view where appropriate.

## 10. Forms and Modals

Forms should:
- Have clear labels.
- Group related fields.
- Indicate required fields.
- Display validation errors near the relevant fields.
- Preserve entered values when appropriate.
- Prevent accidental duplicate submissions.
- Provide clear success or failure feedback.

Use modals for short, focused operations.

Use dedicated pages or structured multi-step forms for complex workflows.

Destructive actions should require confirmation.

## 11. Status Indicators

Use consistent semantic status colours.

| Status | Suggested Treatment |
|---|---|
| Draft | Neutral grey |
| Published | Primary blue |
| Active | Success green |
| Completed | Success green |
| Pending | Warning amber |
| Suspended | Warning amber |
| Failed | Danger red |
| Cancelled | Neutral or danger |

The displayed statuses must reflect actual backend states.

## 12. Candidate Examination Experience

The examination interface is one of the most important parts of CBTWall.

It should receive special attention during design and implementation.

Essential elements:

1. Examination title and relevant identification.
2. Candidate identification.
3. Remaining time.
4. Question number and total question count.
5. Question content.
6. Answer options or relevant response controls.
7. Previous and next controls.
8. Question navigation grid.
9. Answered and unanswered indicators.
10. Save/synchronisation status.
11. Examination submission action.

### 12.1 Examination Timer

The timer must be prominent and readable.

It must reflect the authoritative examination timing rules supplied by the backend.

Do not implement a timer that relies exclusively on the browser's local clock.

### 12.2 Question Navigation

The navigation panel should visually distinguish:
- Current question.
- Answered questions.
- Unanswered questions.
- Questions requiring review, if supported.

Use clear visual indicators and avoid relying on colour alone.

### 12.3 Submission

Submission should:
- Clearly communicate the action.
- Request confirmation where appropriate.
- Prevent accidental repeated submission.
- Show submission progress.
- Display the backend-confirmed result of the submission operation.

### 12.4 Network Interruption

The interface should communicate connection problems and answer synchronisation status.

The exact answer persistence and recovery behaviour must follow the confirmed backend contract.

## 13. Responsive Design

The application must support:

- Desktop computers.
- Laptops.
- Tablets.
- Mobile phones.

Administrative screens may prioritise desktop usability, but must remain functional on smaller screens.

Candidate examination screens must receive particular attention on tablets and mobile devices.

Tables should use responsive presentation patterns rather than simply overflowing the viewport.

## 14. Accessibility and Usability

Developers should implement:

- Sufficient colour contrast.
- Visible focus states.
- Keyboard-accessible controls.
- Proper form labels.
- Descriptive button text.
- Meaningful icons and accessible names.
- Readable typography.
- Clear error messages.

Do not use colour as the only indicator of important information.

## 15. Feedback and Notifications

Use consistent feedback patterns for:
- Successful operations.
- Validation errors.
- API errors.
- Network failures.
- Loading operations.
- Confirmation requests.

Avoid displaying technical stack traces or raw backend exception messages to users.

## 16. Reusable Components

Develop reusable components where they provide consistent behaviour across modules.

Suggested components include:

- PageHeader
- Breadcrumbs
- StatCard
- DataTable
- SearchInput
- FilterPanel
- StatusBadge
- ConfirmDialog
- ReusableModal
- LoadingSpinner
- EmptyState
- ErrorState
- Pagination
- FormField
- Notification/Toast

Avoid creating multiple versions of the same component without a clear reason.

## 17. Design Assets and Mockups

Approved visual references should be stored in:

`docs/assets/mockups/`

Wireframes should be stored in:

`docs/assets/wireframes/`

Diagrams should be stored in:

`docs/assets/diagrams/`

Mockups are design references. Developers should implement responsive, functional interfaces rather than treating screenshots as fixed layouts.

## 18. Design Quality Standard

Before a screen is considered complete, verify:

- It follows the CBTWall visual identity.
- Typography is readable.
- Spacing is consistent.
- Navigation is clear.
- Responsive behaviour is acceptable.
- Loading, empty and error states are handled.
- Actions provide appropriate feedback.
- The screen uses reusable components where appropriate.
- It does not introduce unapproved business rules.

## 19. Final Design Directive

CBTWall should feel like a professionally engineered institutional assessment platform.

The administrative experience should be structured and efficient.

The candidate experience should be simple and reassuring.

The examination experience should be focused, stable and distraction-free.

All screens should follow this guide and the approved UI/UX mockups.