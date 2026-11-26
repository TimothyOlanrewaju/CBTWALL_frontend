// Mirrors apps/candidates/models.py TextChoices.

export const CANDIDATE_TYPE = [
    { value: 'STAFF', label: 'Staff' },
    { value: 'EXTERNAL', label: 'External' },
];

export const REGISTRATION_STATUS = [
    { value: 'PENDING_REVIEW', label: 'Pending review' },
    { value: 'APPROVED', label: 'Approved' },
    { value: 'REJECTED', label: 'Rejected' },
    { value: 'WITHDRAWN', label: 'Withdrawn' },
    { value: 'CANCELLED', label: 'Cancelled' },
];

export const REGISTRATION_SOURCE = [
    { value: 'ADMIN', label: 'Administrator' },
    { value: 'SELF', label: 'Self-registration' },
    { value: 'STAFFWALL', label: 'Eligibility (StaffWall)' },
];

export const ELIGIBILITY_DECISION = [
    { value: 'PENDING', label: 'Pending evaluation' },
    { value: 'ELIGIBLE', label: 'Eligible' },
    { value: 'INELIGIBLE', label: 'Ineligible' },
    { value: 'NOT_REQUIRED', label: 'Not required' },
];

export const ELIGIBILITY_SOURCE = [
    { value: 'AUTOMATIC', label: 'Automatic evaluation' },
    { value: 'OVERRIDE', label: 'Administrative override' },
];

export const APPROVAL_ACTION = [
    { value: 'APPROVED', label: 'Approved' },
    { value: 'REJECTED', label: 'Rejected' },
    { value: 'WITHDRAWN', label: 'Withdrawn' },
    { value: 'CANCELLED', label: 'Cancelled' },
];

/** Display name for a candidate record from the candidates API. */
export function candidateName(candidate) {
    if (!candidate) return '—';
    const profile = candidate.external_profile;
    if (profile?.full_name) return profile.full_name;
    const user = candidate.user;
    if (user) {
        const full = [user.first_name, user.last_name].filter(Boolean).join(' ');
        return full || user.username;
    }
    return 'Unnamed candidate';
}
