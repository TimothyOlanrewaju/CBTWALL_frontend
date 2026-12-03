// Colour + text label (and a dot shape) for every status. Statuses come from
// the backend; unknown values fall back to a neutral badge with their text.
// Pass `label` to use the backend's own label for the value.
const VARIANTS = {
    // Examination
    DRAFT: { label: 'Draft', variant: 'neutral' },
    PUBLISHED: { label: 'Published', variant: 'primary' },
    OPEN: { label: 'Open', variant: 'success' },
    CLOSED: { label: 'Closed', variant: 'navy' },
    ARCHIVED: { label: 'Archived', variant: 'muted' },
    // Registration
    PENDING_REVIEW: { label: 'Pending review', variant: 'warning' },
    APPROVED: { label: 'Approved', variant: 'success' },
    REJECTED: { label: 'Rejected', variant: 'danger' },
    WITHDRAWN: { label: 'Withdrawn', variant: 'muted' },
    CANCELLED: { label: 'Cancelled', variant: 'muted' },
    // Eligibility
    PENDING: { label: 'Pending evaluation', variant: 'warning' },
    ELIGIBLE: { label: 'Eligible', variant: 'success' },
    INELIGIBLE: { label: 'Ineligible', variant: 'danger' },
    NOT_REQUIRED: { label: 'Not required', variant: 'neutral' },
    // StaffWall staff status (prefixed to keep it distinct)
    STAFF_ACTIVE: { label: 'Active', variant: 'success' },
    STAFF_INACTIVE: { label: 'Inactive', variant: 'muted' },
    STAFF_RETIRED: { label: 'Retired', variant: 'muted' },
    STAFF_RESIGNED: { label: 'Resigned', variant: 'muted' },
    STAFF_TERMINATED: { label: 'Terminated', variant: 'danger' },
    STAFF_DECEASED: { label: 'Deceased', variant: 'muted' },
    // Eligibility lists (list status, and an entry's final status)
    AWAITING_APPROVAL: { label: 'Awaiting approval', variant: 'warning' },
    EXCLUDED: { label: 'Excluded', variant: 'muted' },
    OUT_OF_SCOPE: { label: 'Out of scope', variant: 'muted' },
    // Results
    PASS: { label: 'Passed', variant: 'success' },
    FAIL: { label: 'Failed', variant: 'danger' },
    // Attempts and parts
    NOT_STARTED: { label: 'Not started', variant: 'neutral' },
    IN_PROGRESS: { label: 'In progress', variant: 'primary' },
    COMPLETED: { label: 'Completed', variant: 'success' },
    SUBMITTED: { label: 'Submitted', variant: 'success' },
    TERMINATED: { label: 'Ended for violations', variant: 'danger' },
    EXPIRED: { label: 'Time ran out', variant: 'warning' },
};

function StatusBadge({ status, label }) {
    const config = VARIANTS[status] || { label: label || status || 'Unknown', variant: 'neutral' };
    return (
        <span className={`status-badge status-badge--${config.variant}`}>
            <span className="status-badge__dot" aria-hidden="true" />
            {label || config.label}
        </span>
    );
}

export default StatusBadge;
