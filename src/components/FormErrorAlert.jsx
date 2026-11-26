import { Link, useLocation } from 'react-router-dom';
import { FiLogIn } from 'react-icons/fi';

import routePaths from '../routes/routePaths';

/** Form-level error banner. Offers a sign-in link when the session has ended (401). */
function FormErrorAlert({ message, status }) {
    const location = useLocation();
    if (!message) return null;
    const needsSignIn = status === 401;
    const loginTo = `${routePaths.auth.login}?next=${encodeURIComponent(location.pathname)}`;

    return (
        <div className="alert alert-danger d-flex flex-wrap align-items-center gap-3" role="alert">
            <span className="flex-grow-1">{message}</span>
            {needsSignIn && (
                <Link className="btn btn-sm btn-primary" to={loginTo}>
                    <FiLogIn aria-hidden="true" className="me-2" />
                    Sign in
                </Link>
            )}
        </div>
    );
}

export default FormErrorAlert;
