import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiPlayCircle } from 'react-icons/fi';

import { resumeAttempt } from '../../api/attempts';
import { normalizeError } from '../../api/client';
import ConfirmDialog from '../../components/ConfirmDialog';
import useToast from '../../components/toast/useToast';
import routePaths from '../../routes/routePaths';
import { readExamSession, saveExamSession } from '../../utils/examSession';
import { activeAttemptOf } from './examAvailability';

/**
 * Continue an attempt in progress.
 * - This tab still holds the attempt's session: just reopen the exam screen.
 * - Otherwise (tab closed, crash, another device): resume through the backend.
 *   That issues a new session key, stops the old window, and counts as one
 *   violation (confirmed 2026-11-30), so the candidate is told first.
 */
function ContinueExamButton({ registration, className = 'btn btn-primary' }) {
    const navigate = useNavigate();
    const toast = useToast();
    const [confirming, setConfirming] = useState(false);
    const [working, setWorking] = useState(false);

    const active = activeAttemptOf(registration);
    if (!active) return null;

    if (readExamSession(active.id)?.sessionKey) {
        return (
            <Link to={routePaths.candidate.attempt(active.id)} className={className}>
                <FiPlayCircle aria-hidden="true" className="me-2" />
                Continue examination
            </Link>
        );
    }

    const slug = registration.institution.slug;
    const limit = registration.examination.max_violations;
    const used = active.violation_count ?? 0;
    const after = used + 1;

    const resume = async () => {
        setWorking(true);
        try {
            const result = await resumeAttempt(slug, registration.id);
            if (result.ended) {
                // Time ran out meanwhile, or this resume reached the limit: show the result.
                navigate(routePaths.candidate.attempt(active.id), {
                    replace: true,
                    state: { outcome: result.outcome, slug },
                });
                return;
            }
            saveExamSession(result.session.attempt_id, {
                sessionKey: result.session.session_key,
                slug,
                registrationId: registration.id,
            });
            navigate(routePaths.candidate.attempt(result.session.attempt_id), { replace: true });
        } catch (err) {
            toast.error(normalizeError(err).message);
            setWorking(false);
            setConfirming(false);
        }
    };

    return (
        <>
            <button type="button" className={className} onClick={() => setConfirming(true)} disabled={working}>
                <FiPlayCircle aria-hidden="true" className="me-2" />
                Resume examination
            </button>
            <ConfirmDialog
                open={confirming}
                title="Resume your examination?"
                message={
                    <>
                        <p>
                            Your examination was left open in another window or tab. Resuming here continues it in this
                            window and closes it everywhere else.
                        </p>
                        <p>
                            <strong>
                                This counts as one violation ({after} of {limit}).
                            </strong>{' '}
                            {after >= limit
                                ? 'This is your last allowed violation: resuming will end your examination and grade the answers you saved.'
                                : `On violation ${limit} your examination ends and is graded.`}
                        </p>
                        <p className="mb-0">The timer has kept running while you were away.</p>
                    </>
                }
                confirmLabel={after >= limit ? 'Resume and end examination' : 'Resume examination'}
                tone={after >= limit ? 'danger' : 'primary'}
                busy={working}
                onConfirm={resume}
                onCancel={() => !working && setConfirming(false)}
            />
        </>
    );
}

export default ContinueExamButton;
