import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { FiKey, FiLogOut, FiMonitor } from 'react-icons/fi';

import { displayName } from '../auth/access';
import useAuth from '../auth/useAuth';
import routePaths from '../routes/routePaths';

import './candidate.css';

/** Candidate pages outside an active examination: simple nav, profile, no admin sidebar. */
function CandidateLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [signingOut, setSigningOut] = useState(false);

    const handleLogout = async () => {
        setSigningOut(true);
        await logout();
        navigate(routePaths.auth.login, { replace: true });
    };

    return (
        <div className="candidate-shell">
            <header className="candidate-header">
                <div className="candidate-header__inner">
                    <Link to={routePaths.candidate.dashboard} className="candidate-brand">
                        <span className="candidate-brand__logo" aria-hidden="true">
                            <FiMonitor />
                        </span>
                        CBT<span>Wall</span>
                    </Link>
                    <nav aria-label="Candidate navigation" className="candidate-nav">
                        <NavLink to={routePaths.candidate.dashboard}>My examinations</NavLink>
                        {user?.account_type === 'STAFF' && (
                            <NavLink to={routePaths.candidate.noticeBoard}>Notice board</NavLink>
                        )}
                    </nav>
                    <div className="candidate-user">
                        <span className="candidate-user__name">{displayName(user)}</span>
                        {user?.account_type === 'EXTERNAL' && (
                            <Link to={routePaths.account.changePassword} className="btn btn-sm btn-outline-secondary">
                                <FiKey aria-hidden="true" className="me-1" />
                                Change password
                            </Link>
                        )}
                        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={handleLogout} disabled={signingOut}>
                            <FiLogOut aria-hidden="true" className="me-1" />
                            Sign out
                        </button>
                    </div>
                </div>
            </header>
            <main className="candidate-main">
                <Outlet />
            </main>
        </div>
    );
}

export default CandidateLayout;
