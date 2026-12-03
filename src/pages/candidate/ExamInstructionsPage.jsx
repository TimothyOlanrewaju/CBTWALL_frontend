import { useCallback, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FiAlertCircle, FiArrowLeft, FiCheckCircle } from 'react-icons/fi';

import { listMyRegistrations, startAttempt } from '../../api/attempts';
import { normalizeError } from '../../api/client';
import Breadcrumbs from '../../components/Breadcrumbs';
import DataTable from '../../components/DataTable';
import EmptyState from '../../components/EmptyState';
import ErrorState from '../../components/ErrorState';
import FormErrorAlert from '../../components/FormErrorAlert';
import LoadingSpinner from '../../components/LoadingSpinner';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import useApi from '../../hooks/useApi';
import routePaths from '../../routes/routePaths';
import { saveExamSession } from '../../utils/examSession';
import { formatDateTime, formatMinutes } from '../../utils/format';
import ContinueExamButton from './ContinueExamButton';
import { activeAttemptOf } from './examAvailability';

/** Rules communicated to the candidate, from the backend's configuration (confirmed 2026-11-30). */
function rulesFor(exam) {
    const limit = exam.max_violations;
    return [
        `You have ${formatMinutes(exam.duration_minutes)} from the moment you start. The time is kept by the server and keeps running even if you close or reload the page.`,
        'All parts are open from the start. Move freely between questions, answer them in any order, and change or clear an answer at any time until you submit.',
        'Select one answer for each question. An answer counts only once it shows as saved.',
        'Use "Flag for review" to mark questions you want to come back to. Flags do not affect your score.',
        `The examination runs in full screen. Leaving it (switching tab or window, minimising, or leaving full screen) is a violation, and you are warned each time. On violation ${limit} your examination ends at once and the answers you have saved are graded.`,
        'If your window closes or your device fails, sign in again and choose Resume. Resuming counts as one violation, and the timer keeps running meanwhile.',
        'Submitting is final. When the time runs out, the answers you have saved are graded automatically.',
        'When your examination ends you see your score and percentage.',
    ];
}

function Instructions({ registration }) {
    const navigate = useNavigate();
    const exam = registration.examination;
    const active = activeAttemptOf(registration);
    const [confirmed, setConfirmed] = useState(false);
    const [starting, setStarting] = useState(false);
    const [startError, setStartError] = useState(null);
    const used = registration.attempts?.length ?? 0;

    const start = async () => {
        if (starting) return;
        setStarting(true);
        setStartError(null);
        try {
            const session = await startAttempt(registration.institution.slug, registration.id);
            saveExamSession(session.attempt_id, {
                sessionKey: session.session_key,
                slug: registration.institution.slug,
                registrationId: registration.id,
            });
            navigate(routePaths.candidate.attempt(session.attempt_id), { replace: true });
        } catch (err) {
            const normalized = normalizeError(err);
            setStartError({ message: normalized.message, status: normalized.status, code: normalized.code });
            setStarting(false);
        }
    };

    return (
        <>
            <PageHeader title={exam.title} subtitle={`${registration.institution.name} · ${exam.year}`} />

            <div className="row g-4">
                <div className="col-lg-8">
                    <section className="cbt-card mb-4">
                        <div className="cbt-card__header">
                            <h2 className="cbt-card__title">About this examination</h2>
                        </div>
                        <div className="cbt-card__body">
                            {exam.description && <p className="detail-list__prose text-body mb-4">{exam.description}</p>}
                            <dl className="detail-list">
                                <div>
                                    <dt>Duration</dt>
                                    <dd>{formatMinutes(exam.duration_minutes)}</dd>
                                </div>
                                <div>
                                    <dt>Questions</dt>
                                    <dd>{exam.parts.reduce((sum, p) => sum + (p.question_count || 0), 0)}</dd>
                                </div>
                                <div>
                                    <dt>Window</dt>
                                    <dd>
                                        {exam.scheduled_start
                                            ? `${formatDateTime(exam.scheduled_start)} – ${formatDateTime(exam.scheduled_end) || 'no end set'}`
                                            : 'Not scheduled'}
                                    </dd>
                                </div>
                                <div>
                                    <dt>Attempts</dt>
                                    <dd>
                                        {used} of {exam.max_attempts} used
                                    </dd>
                                </div>
                                <div>
                                    <dt>Leaving the exam</dt>
                                    <dd>Ends the examination on violation {exam.max_violations}</dd>
                                </div>
                            </dl>
                        </div>
                    </section>

                    <section className="cbt-card mb-4">
                        <div className="cbt-card__header">
                            <h2 className="cbt-card__title">Parts</h2>
                        </div>
                        <DataTable
                            caption="Examination parts"
                            rowKey={(p) => p.id}
                            rows={exam.parts}
                            columns={[
                                {
                                    key: 'name',
                                    header: 'Part',
                                    render: (p) => (
                                        <div>
                                            <div className="fw-semibold">{p.name}</div>
                                            {p.description && <div className="cell-subtext">{p.description}</div>}
                                        </div>
                                    ),
                                },
                                { key: 'questions', header: 'Questions', render: (p) => p.question_count },
                            ]}
                        />
                    </section>

                    <section className="cbt-card">
                        <div className="cbt-card__header">
                            <h2 className="cbt-card__title">Rules</h2>
                        </div>
                        <div className="cbt-card__body">
                            <ul className="rules-list">
                                {rulesFor(exam).map((rule) => (
                                    <li key={rule}>
                                        <FiAlertCircle aria-hidden="true" />
                                        <span>{rule}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </section>
                </div>

                <div className="col-lg-4">
                    <section className="start-panel" aria-labelledby="start-heading">
                        <h2 id="start-heading" className="h5 fw-bold">
                            {active ? 'Attempt in progress' : 'Ready to begin?'}
                        </h2>
                        <div className="d-flex flex-wrap gap-2 my-3">
                            <StatusBadge status={registration.status} />
                            {registration.eligibility ? (
                                <StatusBadge status={registration.eligibility.decision} />
                            ) : (
                                <StatusBadge status="PENDING" label="Eligibility not decided" />
                            )}
                        </div>

                        {active ? (
                            <>
                                <p>Your attempt started {formatDateTime(active.started_at)}. The timer is still running.</p>
                                <ContinueExamButton registration={registration} className="btn btn-primary w-100" />
                            </>
                        ) : (
                            <>
                                <p className="mb-3">
                                    Starting creates your attempt and starts the timer immediately. The server checks your
                                    approval, eligibility and the examination window when you start.
                                </p>
                                <FormErrorAlert message={startError?.message} status={startError?.status} />
                                {startError?.code === 'attempt_already_active' && (
                                    <p className="small">Reload this page to resume the attempt you already started.</p>
                                )}
                                <div className="form-check mb-3">
                                    <input
                                        id="confirm-instructions"
                                        type="checkbox"
                                        className="form-check-input"
                                        checked={confirmed}
                                        onChange={(e) => setConfirmed(e.target.checked)}
                                        disabled={starting}
                                    />
                                    <label htmlFor="confirm-instructions" className="form-check-label">
                                        I have read and understood the instructions and rules.
                                    </label>
                                </div>
                                <button
                                    type="button"
                                    className="btn btn-primary w-100"
                                    onClick={start}
                                    disabled={!confirmed || starting}
                                >
                                    {starting ? (
                                        <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                                    ) : (
                                        <FiCheckCircle aria-hidden="true" className="me-2" />
                                    )}
                                    {starting ? 'Starting…' : 'Start examination'}
                                </button>
                            </>
                        )}
                    </section>
                </div>
            </div>
        </>
    );
}

function ExamInstructionsPage() {
    const { registrationId } = useParams();
    const { loading, data, error, reload } = useApi(useCallback(() => listMyRegistrations(), []));
    const registration = useMemo(() => (data?.data ?? []).find((r) => r.id === registrationId), [data, registrationId]);

    return (
        <>
            <Breadcrumbs
                items={[
                    { label: 'My examinations', to: routePaths.candidate.dashboard },
                    { label: registration ? registration.examination.title : 'Instructions' },
                ]}
            />
            {loading && <LoadingSpinner label="Loading examination…" />}
            {error && <ErrorState error={error} onRetry={reload} title="Could not load the examination" />}
            {data && !registration && (
                <div className="cbt-card">
                    <EmptyState
                        title="Examination not found"
                        message="This registration does not exist or does not belong to your account."
                        action={
                            <Link to={routePaths.candidate.dashboard} className="btn btn-outline-primary">
                                <FiArrowLeft aria-hidden="true" className="me-2" />
                                Back to my examinations
                            </Link>
                        }
                    />
                </div>
            )}
            {registration && <Instructions registration={registration} />}
        </>
    );
}

export default ExamInstructionsPage;
