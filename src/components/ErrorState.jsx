import { Link, useLocation } from 'react-router-dom';
import { FiAlertTriangle, FiLock, FiLogIn, FiRefreshCw } from 'react-icons/fi';

import routePaths from '../routes/routePaths';

/** error: the normalised error from api/client.normalizeError */
function ErrorState({ error, onRetry, title = 'Something went wrong' }) {
    const location = useLocation();
    const needsSignIn = error?.status === 401;
    const denied = error?.status === 403;
    const loginTo = `${routePaths.auth.login}?next=${encodeURIComponent(location.pathname + location.search)}`;

    let heading = title;
    if (needsSignIn) heading = 'Sign-in required';
    else if (denied) heading = 'Access denied';

    return (
        <div className="state-block" role="alert">
            <span className="state-block__icon state-block__icon--danger" aria-hidden="true">
                {denied ? <FiLock /> : <FiAlertTriangle />}
            </span>
            <h2 className="state-block__title">{heading}</h2>
            <p className="state-block__text">{error?.message || 'Please try again.'}</p>
            <div className="d-flex flex-wrap gap-2 justify-content-center">
                {needsSignIn && (
                    <Link className="btn btn-primary" to={loginTo}>
                        <FiLogIn aria-hidden="true" className="me-2" />
                        Sign in
                    </Link>
                )}
                {onRetry && !needsSignIn && (
                    <button type="button" className="btn btn-outline-primary" onClick={onRetry}>
                        <FiRefreshCw aria-hidden="true" className="me-2" />
                        Try again
                    </button>
                )}
            </div>
        </div>
    );
}

export default ErrorState;
