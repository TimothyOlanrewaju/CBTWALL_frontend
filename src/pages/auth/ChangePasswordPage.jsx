import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiKey, FiLogOut } from 'react-icons/fi';

import { normalizeError } from '../../api/client';
import { displayName, homePathFor } from '../../auth/access';
import useAuth from '../../auth/useAuth';
import FormErrorAlert from '../../components/FormErrorAlert';
import FormField from '../../components/FormField';
import useToast from '../../components/toast/useToast';
import routePaths from '../../routes/routePaths';

import './auth.css';

/**
 * Replace a password (ADMIN and EXTERNAL accounts). Required before anything
 * else while the account still has a temporary password. Staff passwords are
 * changed in StaffWall, never here.
 */
function ChangePasswordPage() {
    const { user, changePassword, logout } = useAuth();
    const navigate = useNavigate();
    const toast = useToast();
    const [values, setValues] = useState({ oldPassword: '', newPassword: '', confirm: '' });
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const temporary = Boolean(user?.must_change_password);

    if (user?.account_type === 'STAFF') {
        return (
            <main className="auth-page">
                <div className="auth-card">
                    <h1 className="auth-title">Change your password</h1>
                    <p className="auth-subtitle">
                        Your staff password is your WALL password. It is managed in StaffWall: change it there, and use
                        the new password here.
                    </p>
                    <Link to={homePathFor(user)} className="btn btn-primary w-100">
                        Back
                    </Link>
                </div>
            </main>
        );
    }

    const change = (name) => (e) => {
        setValues((v) => ({ ...v, [name]: e.target.value }));
        setErrors((er) => ({ ...er, [name]: undefined }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (submitting) return;
        const clientErrors = {};
        if (!values.oldPassword) clientErrors.oldPassword = 'Enter your current password.';
        if (!values.newPassword) clientErrors.newPassword = 'Choose a new password.';
        if (values.newPassword && values.confirm !== values.newPassword) {
            clientErrors.confirm = 'The two new passwords do not match.';
        }
        setErrors(clientErrors);
        setFormError(null);
        if (Object.keys(clientErrors).length) return;

        setSubmitting(true);
        try {
            const updated = await changePassword(values.oldPassword, values.newPassword);
            toast.success('Your password has been changed.');
            navigate(homePathFor(updated), { replace: true });
        } catch (err) {
            const normalized = normalizeError(err);
            setErrors({
                oldPassword: normalized.fieldErrors.old_password,
                newPassword: normalized.fieldErrors.new_password,
            });
            setFormError({ message: normalized.message });
            setSubmitting(false);
        }
    };

    return (
        <main className="auth-page">
            <div className="auth-card">
                <h1 className="auth-title">{temporary ? 'Set your own password' : 'Change your password'}</h1>
                <p className="auth-subtitle">Signed in as {displayName(user)}.</p>
                {temporary && (
                    <p className="auth-notice" role="status">
                        You signed in with a temporary password. Choose your own password to continue. You will use it
                        from now on.
                    </p>
                )}
                <form noValidate onSubmit={handleSubmit} aria-busy={submitting}>
                    <FormErrorAlert message={formError?.message} />
                    <div className="d-flex flex-column gap-3">
                        <FormField
                            id="old-password"
                            name="old_password"
                            label={temporary ? 'Temporary password' : 'Current password'}
                            type="password"
                            required
                            autoComplete="current-password"
                            value={values.oldPassword}
                            error={errors.oldPassword}
                            onChange={change('oldPassword')}
                            disabled={submitting}
                        />
                        <FormField
                            id="new-password"
                            name="new_password"
                            label="New password"
                            type="password"
                            required
                            autoComplete="new-password"
                            hint="At least 8 characters. Avoid common words and anything based on your name or email."
                            value={values.newPassword}
                            error={errors.newPassword}
                            onChange={change('newPassword')}
                            disabled={submitting}
                        />
                        <FormField
                            id="confirm-password"
                            name="confirm_password"
                            label="Confirm new password"
                            type="password"
                            required
                            autoComplete="new-password"
                            value={values.confirm}
                            error={errors.confirm}
                            onChange={change('confirm')}
                            disabled={submitting}
                        />
                    </div>
                    <button type="submit" className="btn btn-primary w-100 mt-4" disabled={submitting}>
                        {submitting ? (
                            <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                        ) : (
                            <FiKey aria-hidden="true" className="me-2" />
                        )}
                        {submitting ? 'Saving…' : 'Save new password'}
                    </button>
                </form>
                <div className="d-flex justify-content-between mt-3">
                    {!temporary ? (
                        <Link to={homePathFor(user)} className="btn btn-link px-0">
                            Cancel
                        </Link>
                    ) : (
                        <span />
                    )}
                    <button
                        type="button"
                        className="btn btn-link px-0"
                        onClick={async () => {
                            await logout();
                            navigate(routePaths.auth.login, { replace: true });
                        }}
                    >
                        <FiLogOut aria-hidden="true" className="me-1" />
                        Sign out
                    </button>
                </div>
            </div>
        </main>
    );
}

export default ChangePasswordPage;
