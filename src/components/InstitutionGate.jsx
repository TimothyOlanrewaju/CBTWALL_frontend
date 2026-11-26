import { FiHome } from 'react-icons/fi';

import EmptyState from './EmptyState';
import ErrorState from './ErrorState';
import LoadingSpinner from './LoadingSpinner';

/**
 * Renders children(slug, institution) once an institution is resolved;
 * otherwise the loading / error / "no institutions" state.
 */
function InstitutionGate({ selection, children }) {
    if (selection.loading) return <LoadingSpinner label="Loading institutions…" />;
    if (selection.error) return <ErrorState error={selection.error} title="Could not load institutions" />;
    if (!selection.institution) {
        return (
            <EmptyState
                icon={FiHome}
                title="No institutions"
                message="No active institutions exist yet. An administrator must create one in Django admin."
            />
        );
    }
    return children(selection.slug, selection.institution);
}

export default InstitutionGate;
