import { FiHome } from 'react-icons/fi';

import EmptyState from './EmptyState';
import ErrorState from './ErrorState';
import LoadingSpinner from './LoadingSpinner';

/**
 * Renders children(slug, institution) once an institution is resolved;
 * otherwise the loading / error / "no institutions" state.
 * loadingLabel: the page's own loading text, so the spinner reads the same
 * while the institution resolves and while the page's data loads.
 */
function InstitutionGate({ selection, children, loadingLabel = 'Loading…' }) {
    if (selection.loading) return <LoadingSpinner label={loadingLabel} />;
    if (selection.error) return <ErrorState error={selection.error} title="Could not load institutions" />;
    if (!selection.institution) {
        return (
            <EmptyState
                icon={FiHome}
                title="No institution to manage"
                message="Your account has no role in any active institution. Ask your Institution Administrator to assign one."
            />
        );
    }
    return children(selection.slug, selection.institution);
}

export default InstitutionGate;
