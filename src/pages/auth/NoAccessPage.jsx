import { useNavigate } from 'react-router-dom';
import { FiLock, FiLogOut } from 'react-icons/fi';

import { displayName } from '../../auth/access';
import useAuth from '../../auth/useAuth';
import routePaths from '../../routes/routePaths';

import './auth.css';

/** A signed-in account with no role in any institution and no examinations. */
function NoAccessPage() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    return (
        <main className="auth-page">
            <div className="auth-card text-center">
                <FiLock aria-hidden="true" size={32} className="mb-3" />
                <h1 className="auth-title">Nothing to show yet</h1>
                <p className="auth-subtitle">
                    You are signed in as <strong>{displayName(user)}</strong>, but this account has no role in any
                    institution and no examinations. Ask your Institution Administrator to give you access.
                </p>
                <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={async () => {
                        await logout();
                        navigate(routePaths.auth.login, { replace: true });
                    }}
                >
                    <FiLogOut aria-hidden="true" className="me-2" />
                    Sign out
                </button>
            </div>
        </main>
    );
}

export default NoAccessPage;
