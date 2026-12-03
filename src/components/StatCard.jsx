/**
 * tone: 'primary' | 'success' | 'neutral' | 'navy' — tints the icon tile only.
 * value: null/undefined renders "—" (never a placeholder number).
 * hint: optional supporting line under the label (real data only).
 */
function StatCard({ icon: Icon, label, value, tone = 'primary', hint }) {
    return (
        <div className={`stat-card stat-card--${tone}`}>
            {Icon && (
                <span className="stat-card__icon" aria-hidden="true">
                    <Icon />
                </span>
            )}
            <div>
                <div className="stat-card__value">{value ?? '—'}</div>
                <div className="stat-card__label">{label}</div>
                {hint && <div className="stat-card__hint">{hint}</div>}
            </div>
        </div>
    );
}

export default StatCard;
