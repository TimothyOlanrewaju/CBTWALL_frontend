import { useState } from 'react';
import { FiCheck, FiCopy, FiKey } from 'react-icons/fi';

import { formatDateTime } from '../../utils/format';

/**
 * A one-time temporary password, shown once (the backend never shows it again
 * and sends it with Cache-Control: no-store). The candidate must replace it at
 * first sign-in, before it expires.
 */
function TemporaryPasswordNotice({ email, password, expiresAt }) {
    const [copied, setCopied] = useState(false);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(password);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 3000);
        } catch {
            /* clipboard blocked: the password is visible to copy by hand */
        }
    };

    return (
        <div className="temp-password" role="status">
            <div className="temp-password__head">
                <FiKey aria-hidden="true" />
                <strong>Temporary password: shown only once</strong>
            </div>
            <p className="mb-2">
                Give it to the candidate privately. {email ? <>They sign in with <strong>{email}</strong> and </> : 'They '}
                must choose their own password at first sign-in.
                {expiresAt ? ` It expires ${formatDateTime(expiresAt)}.` : ''}
            </p>
            <div className="temp-password__value">
                <code aria-label="Temporary password">{password}</code>
                <button type="button" className="btn btn-sm btn-outline-primary" onClick={copy}>
                    {copied ? <FiCheck aria-hidden="true" className="me-1" /> : <FiCopy aria-hidden="true" className="me-1" />}
                    {copied ? 'Copied' : 'Copy'}
                </button>
            </div>
        </div>
    );
}

export default TemporaryPasswordNotice;
