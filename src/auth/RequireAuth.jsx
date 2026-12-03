import { Navigate, useLocation } from 'react-router-dom';

import LoadingSpinner from '../components/LoadingSpinner';
import routePaths from '../routes/routePaths';
import { homePathFor, isAdmin, isCandidateArea, mustChangePassword } from './access';
import useAuth from './useAuth';

/**
 * Route guard. area: 'admin' | 'candidate' | 'any' (any signed-in user).
 * Shows nothing protected while the session is being resolved. A user who
 * opens the other area is sent to their own: a person is either an officer
 * or a candidate, never both. The backend enforces every permission anyway.
 */
function RequireAuth({ area = 'any', children }) {
    const { status, user } = useAuth();
    const location = useLocation();

    if (status === 'loading') {
        return <LoadingSpinner label="Checking your session…" />;
    }

    if (status !== 'authenticated') {
        const next = encodeURIComponent(location.pathname + location.search);
        return <Navigate to={`${routePaths.auth.login}?next=${next}`} replace />;
    }

    // A temporary password must be replaced before anything else.
    if (mustChangePassword(user) && location.pathname !== routePaths.account.changePassword) {
        return <Navigate to={routePaths.account.changePassword} replace />;
    }

    const allowed = area === 'admin' ? isAdmin(user) : area === 'candidate' ? isCandidateArea(user) : true;
    if (!allowed) {
        return <Navigate to={homePathFor(user)} replace />;
    }

    return children;
}

export default RequireAuth;
