/**
 * Institution switcher for institution-scoped admin pages.
 * selection: result of useSelectedInstitution()
 */
function InstitutionSelect({ selection, id = 'institution-select' }) {
    const { loading, institutions, slug, select } = selection;
    if (!loading && institutions.length <= 1) return null;

    return (
        <div className="institution-select">
            <label htmlFor={id} className="form-label mb-0">
                Institution
            </label>
            <select
                id={id}
                className="form-select"
                value={slug ?? ''}
                disabled={loading}
                onChange={(e) => select(e.target.value)}
            >
                {loading && <option value="">Loading…</option>}
                {institutions.map((i) => (
                    <option key={i.slug} value={i.slug}>
                        {i.name} ({i.code})
                    </option>
                ))}
            </select>
        </div>
    );
}

export default InstitutionSelect;
