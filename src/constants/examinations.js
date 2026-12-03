// Values and labels mirror the backend TextChoices in
// cbtwall-backend/apps/examinations/models.py. Do not add values here
// that the backend does not define.

export const EXAM_STATUS = [
    { value: 'DRAFT', label: 'Draft' },
    { value: 'PUBLISHED', label: 'Published' },
    { value: 'OPEN', label: 'Open' },
    { value: 'CLOSED', label: 'Closed' },
    { value: 'ARCHIVED', label: 'Archived' },
];

export const EXAM_TYPE = [
    { value: 'PROMOTION', label: 'Staff promotion' },
    { value: 'PROFESSIONAL', label: 'Professional' },
    { value: 'RECRUITMENT', label: 'Recruitment' },
    { value: 'OTHER', label: 'Other' },
];

export const CANDIDATE_CATEGORY = [
    { value: 'STAFF', label: 'Staff only' },
    { value: 'EXTERNAL', label: 'External candidates only' },
    { value: 'ANY', label: 'Staff and external candidates' },
];

export const SELECTION_MODE = [
    { value: 'FIXED', label: 'Fixed questions' },
    { value: 'RANDOM', label: 'Random selection from question pool' },
];

export function labelFor(options, value) {
    return options.find((o) => o.value === value)?.label ?? value ?? '—';
}

// Common part names, offered as suggestions only: part names are free text and
// carry no special behaviour (audience rules decide who gets which questions).
export const SUGGESTED_PART_NAMES = ['General', 'Professional', 'PSR'];

// Backend model defaults.
export const EXAM_DEFAULTS = {
    title: '',
    year: String(new Date().getFullYear()),
    description: '',
    status: 'DRAFT',
    exam_type: 'OTHER',
    candidate_category: 'ANY',
    scheduled_start: '',
    scheduled_end: '',
    duration_minutes: '60',
    max_attempts: '1',
    pass_mark: '50.00',
    question_selection_mode: 'FIXED',
    max_violations: '3',
};

// The backend's minimum violation limit (Examination.max_violations).
export const MIN_VIOLATIONS = 3;

export const PART_DEFAULTS = {
    name: '',
    description: '',
    order: '',
    question_count: '0',
    marks_per_question: '1.00',
    is_required: true,
    is_active: true,
};
