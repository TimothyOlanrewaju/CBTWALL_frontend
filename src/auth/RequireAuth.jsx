import { Link, Navigate, useLocation } from 'react-router-dom';
import { FiLock } from 'react-icons/fi';

import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import routePaths from '../routes/routePaths';
import homePathFor from './homePath';
import useAuth from './useAuth';

/**
 * Route guard. role: 'staff' | 'candidate'.
 * Shows nothing protected while the session is being resolved.
 */
function RequireAuth({ role, children }) {
    const { status, user } = useAuth();
    const location = useLocation();

    if (status === 'loading') {
        return <LoadingSpinner label="Checking your session…" />;
    }

    if (status !== 'authenticated') {
        const next = encodeURIComponent(location.pathname + location.search);
        return <Navigate to={`${routePaths.auth.login}?next=${next}`} replace />;
    }

    const allowed = role === 'staff' ? user.is_staff : Boolean(user.candidate);
    if (!allowed) {
        return (
            <div className="container py-5">
                <EmptyState
                    icon={FiLock}
                    title="Access denied"
                    message={
                        role === 'staff'
                            ? 'This area is for authorised staff only.'
                            : 'Your account is not linked to a candidate profile.'
                    }
                    action={
                        <Link className="btn btn-primary" to={homePathFor(user)}>
                            Go to my area
                        </Link>
                    }
                />
            </div>
        );
    }

    return children;
}

export default RequireAuth;
