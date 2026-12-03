import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FiLogIn, FiLogOut, FiMonitor } from 'react-icons/fi';

import { normalizeError } from '../../api/client';
import { destinationAfterSignIn, displayName } from '../../auth/access';
import useAuth from '../../auth/useAuth';
import FormErrorAlert from '../../components/FormErrorAlert';
import FormField from '../../components/FormField';
import LoadingSpinner from '../../components/LoadingSpinner';
import appConfig from '../../config/app';
import routePaths from '../../routes/routePaths';

import './auth.css';

/** Only follow same-app relative paths after sign-in. */
function safeNext(next) {
    return next && next.startsWith('/') && !next.startsWith('//') ? next : null;
}

const MODE_KEY = 'cbt.login.mode';

// Staff type only their file number and password: the server knows its
// institution (confirmed 2026-11-30). External candidates use their email.
const MODES = {
    staff: {
        tab: 'Staff',
        subtitle: 'Sign in with your staff file number and your WALL (StaffWall) password.',
        idLabel: 'File number',
        idRequired: 'Enter your file number.',
        inputType: 'text',
        autoComplete: 'username',
        invalid: 'Incorrect file number or password.',
    },
    candidate: {
        tab: 'Candidate',
        subtitle: 'External candidates: sign in with the email address you registered with.',
        idLabel: 'Email address',
        idRequired: 'Enter your email address.',
        inputType: 'email',
        autoComplete: 'email',
        invalid: 'Incorrect email or password.',
    },
    admin: {
        tab: 'Administrator',
        subtitle: 'Sign in with the CBTWall administrator account issued to you.',
        idLabel: 'Username',
        idRequired: 'Enter your username.',
        inputType: 'text',
        autoComplete: 'username',
        invalid: 'Incorrect username or password.',
    },
};

/** The tab used last time in this browser (a convenience only). */
function readLastMode() {
    try {
        const stored = window.localStorage.getItem(MODE_KEY);
        return stored in MODES ? stored : 'staff';
    } catch {
        return 'staff';
    }
}

function rememberMode(mode) {
    try {
        window.localStorage.setItem(MODE_KEY, mode);
    } catch {
        /* not persisted */
    }
}

/** A readable message for every way sign-in can be refused. */
function signInMessage(normalized, copy) {
    switch (normalized.code) {
        case 'invalid_credentials':
            return copy.invalid;
        case 'password_change_required_in_staffwall':
            return `You are still using your starting password. Go to StaffWall (${appConfig.staffWallUrl}), sign in with your file number and the starting password, and choose your own password. Then sign in here with your new password.`;
        case 'staffwall_unavailable':
            return 'Staff sign-in is temporarily unavailable because StaffWall cannot be reached. Please try again shortly.';
        case 'staff_signin_not_configured':
        case 'staffwall_bad_response':
            return 'Staff sign-in is not working on this server. Please contact an administrator.';
        case 'throttled':
            return 'Too many sign-in attempts. Please wait a moment and try again.';
        default:
            return normalized.status === 400 ? copy.invalid : normalized.message;
    }
}

function SignedInPanel({ user, next, logout }) {
    const [signingOut, setSigningOut] = useState(false);
    const name = displayName(user);
    return (
        <main className="auth-page">
            <div className="auth-card">
                <h1 className="auth-title">You are signed in</h1>
                <p className="auth-subtitle">
                    Signed in as <strong>{name}</strong>.
                </p>
                <div className="d-flex flex-column gap-2">
                    <Link to={destinationAfterSignIn(user, next)} className="btn btn-primary">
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

    const [mode, setMode] = useState(() => (params.get('as') in MODES ? params.get('as') : readLastMode()));
    const [values, setValues] = useState({ identifier: '', password: '' });
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    if (status === 'loading') return <LoadingSpinner label="Checking your session…" />;

    // Already signed in: offer to continue or to switch accounts.
    if (status === 'authenticated' && !submitting) {
        return <SignedInPanel user={user} next={next} logout={logout} />;
    }

    const copy = MODES[mode];

    const switchMode = (nextMode) => {
        if (nextMode === mode || submitting) return;
        setMode(nextMode);
        rememberMode(nextMode);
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
            const signedIn = await login(mode, values.identifier.trim(), values.password);
            rememberMode(mode);
            navigate(destinationAfterSignIn(signedIn, next), { replace: true });
        } catch (err) {
            setFormError({ message: signInMessage(normalizeError(err), copy) });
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
                                key={`${mode}-identifier`}
                                id={`login-${mode}-identifier`}
                                name={{ staff: 'file_number', candidate: 'email', admin: 'username' }[mode]}
                                label={copy.idLabel}
                                type={copy.inputType}
                                required
                                autoComplete={copy.autoComplete}
                                value={values.identifier}
                                error={errors.identifier}
                                onChange={change('identifier')}
                                disabled={submitting}
                            />
                            <FormField
                                key={`${mode}-password`}
                                id={`login-${mode}-password`}
                                name="password"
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
                    {mode === 'staff' && (
                        <p className="auth-footnote">
                            First time? Your starting password is given to you when your account is created; choose your own in
                            StaffWall before signing in here. Forgotten your password? Ask StaffWall support to reset it.
                        </p>
                    )}
                    {mode === 'candidate' && (
                        <p className="auth-footnote">
                            Forgotten your password? Ask the examination office that registered you to reset it.
                        </p>
                    )}
                </div>
            </div>
        </main>
    );
}

export default LoginPage;
