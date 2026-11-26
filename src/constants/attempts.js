// Mirrors apps/attempts/models.py TextChoices.

export const ATTEMPT_STATUS = [
    { value: 'NOT_STARTED', label: 'Not started' },
    { value: 'IN_PROGRESS', label: 'In progress' },
    { value: 'COMPLETED', label: 'Completed' },
    { value: 'SUBMITTED', label: 'Submitted' },
    { value: 'TERMINATED', label: 'Terminated' },
    { value: 'EXPIRED', label: 'Expired' },
];

export const PART_ATTEMPT_STATUS = [
    { value: 'NOT_STARTED', label: 'Not started' },
    { value: 'IN_PROGRESS', label: 'In progress' },
    { value: 'COMPLETED', label: 'Completed' },
];
