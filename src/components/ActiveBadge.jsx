/** Text + colour + shape badge for a backend `is_active` flag. */
function ActiveBadge({ active, activeLabel = 'Active', inactiveLabel = 'Inactive' }) {
    return (
        <span className={`status-badge status-badge--${active ? 'success' : 'muted'}`}>
            <span className="status-badge__dot" aria-hidden="true" />
            {active ? activeLabel : inactiveLabel}
        </span>
    );
}

export default ActiveBadge;
