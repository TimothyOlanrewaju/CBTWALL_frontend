import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FiLogIn, FiLogOut, FiMonitor } from 'react-icons/fi';

import { normalizeError } from '../../api/client';
import homePathFor from '../../auth/homePath';
import useAuth from '../../auth/useAuth';
import FormErrorAlert from '../../components/FormErrorAlert';
import FormField from '../../components/FormField';
import LoadingSpinner from '../../components/LoadingSpinner';
import routePaths from '../../routes/routePaths';

import './auth.css';

/** Only follow same-app relative paths after sign-in. */
function safeNext(next) {
    return next && next.startsWith('/') && !next.startsWith('//') ? next : null;
}

const MODES = {
    staff: {
        tab: 'Staff',
        subtitle: 'Sign in with your staff file number to take your examination.',
        idLabel: 'File number',
        idHint: 'As recorded by Registry, e.g. FMC/KF/3452.',
        idRequired: 'Enter your file number.',
        autoComplete: 'username',
        invalid: 'Incorrect file number or password.',
    },
    admin: {
        tab: 'Administrator',
        subtitle: 'Sign in with the CBTWall administrator account issued to you.',
        idLabel: 'Username',
        idHint: undefined,
        idRequired: 'Enter your username.',
        autoComplete: 'username',
        invalid: 'Incorrect username or password, or the account is inactive.',
    },
};

function SignedInPanel({ user, next, logout }) {
    const [signingOut, setSigningOut] = useState(false);
    const name = user.display_name || user.username;
    return (
        <main className="auth-page">
            <div className="auth-card">
                <h1 className="auth-title">You are signed in</h1>
                <p className="auth-subtitle">
                    Signed in as <strong>{name}</strong>
                    {user.is_staff ? ' (administrator)' : ''}.
                </p>
                <div className="d-flex flex-column gap-2">
                    <Link to={next || homePathFor(user)} className="btn btn-primary">
                        Continue as {name}
                    </Link>
                    <button
                        type="button"
                        className="btn btn-outline-secondary"
                        disabled={signingOut}
                        onClick={async () => {
                            setSigningOut(true);
                            await logout();
                            setSigningOut(false);
                        }}
                    >
                        <FiLogOut aria-hidden="true" className="me-2" />
                        {signingOut ? 'Signing out…' : 'Sign out and use another account'}
                    </button>
                </div>
            </div>
        </main>
    );
}

function LoginPage() {
    const { status, user, login, logout } = useAuth();
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const next = safeNext(params.get('next'));

    const [mode, setMode] = useState(params.get('as') === 'admin' ? 'admin' : 'staff');
    const [values, setValues] = useState({ identifier: '', password: '' });
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    if (status === 'loading') return <LoadingSpinner label="Checking your session…" />;

    // Already signed in: offer to continue or to switch accounts, rather than
    // redirecting (which made it impossible to sign in as someone else).
    if (status === 'authenticated' && !submitting) {
        return <SignedInPanel user={user} next={next} logout={logout} />;
    }

    const copy = MODES[mode];

    const switchMode = (nextMode) => {
        if (nextMode === mode || submitting) return;
        setMode(nextMode);
        setValues({ identifier: '', password: '' });
        setErrors({});
        setFormError(null);
    };

    const change = (name) => (e) => {
        setValues((v) => ({ ...v, [name]: e.target.value }));
        setErrors((er) => ({ ...er, [name]: undefined }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (submitting) return;
        const clientErrors = {};
        if (!values.identifier.trim()) clientErrors.identifier = copy.idRequired;
        if (!values.password) clientErrors.password = 'Enter your password.';
        setErrors(clientErrors);
        setFormError(null);
        if (Object.keys(clientErrors).length) return;

        setSubmitting(true);
        try {
            const signedIn = await login(values.identifier.trim(), values.password, mode);
            navigate(next || homePathFor(signedIn), { replace: true });
        } catch (err) {
            const normalized = normalizeError(err);
            const rejected = normalized.status === 401 || normalized.status === 400;
            setFormError({ message: rejected ? copy.invalid : normalized.message });
            setValues((v) => ({ ...v, password: '' }));
            setSubmitting(false);
        }
    };

    return (
        <main className="auth-page">
            <div className="auth-card">
                <Link to={routePaths.public.home} className="auth-brand">
                    <span className="auth-brand__logo" aria-hidden="true">
                        <FiMonitor />
                    </span>
                    CBT<span>Wall</span>
                </Link>
                <h1 className="auth-title">Sign in</h1>

                <div className="auth-tabs" role="tablist" aria-label="Account type">
                    {Object.entries(MODES).map(([key, m]) => (
                        <button
                            key={key}
                            type="button"
                            role="tab"
                            id={`login-tab-${key}`}
                            aria-selected={mode === key}
                            aria-controls="login-panel"
                            className={`auth-tabs__tab${mode === key ? ' is-active' : ''}`}
                            onClick={() => switchMode(key)}
                        >
                            {m.tab}
                        </button>
                    ))}
                </div>

                <div id="login-panel" role="tabpanel" aria-labelledby={`login-tab-${mode}`}>
                    <p className="auth-subtitle">{copy.subtitle}</p>
                    <form noValidate onSubmit={handleSubmit} aria-busy={submitting}>
                        <FormErrorAlert message={formError?.message} />
                        <div className="d-flex flex-column gap-3">
                            <FormField
                                id="login-identifier"
                                label={copy.idLabel}
                                hint={copy.idHint}
                                required
                                autoComplete={copy.autoComplete}
                                value={values.identifier}
                                error={errors.identifier}
                                onChange={change('identifier')}
                                disabled={submitting}
                            />
                            <FormField
                                id="login-password"
                                label="Password"
                                type="password"
                                required
                                autoComplete="current-password"
                                value={values.password}
                                error={errors.password}
                                onChange={change('password')}
                                disabled={submitting}
                            />
                        </div>
                        <button type="submit" className="btn btn-primary w-100 mt-4" disabled={submitting}>
                            {submitting ? (
                                <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                            ) : (
                                <FiLogIn aria-hidden="true" className="me-2" />
                            )}
                            {submitting ? 'Signing in…' : 'Sign in'}
                        </button>
                    </form>
                </div>
            </div>
        </main>
    );
}

export default LoginPage;
