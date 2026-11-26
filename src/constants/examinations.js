// Values and labels mirror the backend TextChoices in
// cbtwall-backend-main/apps/examinations/models.py. Do not add values here
// that the backend does not define.

export const EXAM_STATUS = [
    { value: 'DRAFT', label: 'Draft' },
    { value: 'PUBLISHED', label: 'Published' },
    { value: 'OPEN', label: 'Open' },
    { value: 'CLOSED', label: 'Closed' },
    { value: 'ARCHIVED', label: 'Archived' },
];

export const NAVIGATION_MODE = [
    { value: 'FLEXIBLE', label: 'Flexible navigation' },
    { value: 'SEQUENTIAL', label: 'Sequential navigation' },
];

export const SELECTION_MODE = [
    { value: 'FIXED', label: 'Fixed questions' },
    { value: 'RANDOM', label: 'Random selection from question pool' },
];

export function labelFor(options, value) {
    return options.find((o) => o.value === value)?.label ?? value ?? '—';
}

// Backend model defaults.
export const EXAM_DEFAULTS = {
    title: '',
    institution: '',
    year: String(new Date().getFullYear()),
    description: '',
    status: 'DRAFT',
    scheduled_start: '',
    scheduled_end: '',
    duration_minutes: '60',
    max_attempts: '1',
    pass_mark: '50.00',
    navigation_mode: 'FLEXIBLE',
    question_selection_mode: 'FIXED',
};

export const PART_DEFAULTS = {
    name: '',
    description: '',
    order: '',
    duration_minutes: '',
    question_count: '0',
    marks_per_question: '1.00',
    is_required: true,
    is_active: true,
};
