import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { FiBookOpen, FiCalendar, FiClock, FiPlayCircle, FiRepeat } from 'react-icons/fi';

import { listMyRegistrations } from '../../api/attempts';
import useAuth from '../../auth/useAuth';
import DataTable from '../../components/DataTable';
import EmptyState from '../../components/EmptyState';
import ErrorState from '../../components/ErrorState';
import LoadingSpinner from '../../components/LoadingSpinner';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import useApi from '../../hooks/useApi';
import useServerClock from '../../hooks/useServerClock';
import routePaths from '../../routes/routePaths';
import { formatDateTime, formatMinutes } from '../../utils/format';
import { activeAttemptOf, availabilityOf } from './examAvailability';

function RegistrationCard({ registration, now }) {
    const exam = registration.examination;
    const active = activeAttemptOf(registration);
    const availability = availabilityOf(exam, now);
    const used = registration.attempts?.length ?? 0;

    return (
        <article className={`exam-card${active ? ' exam-card--active' : ''}`} aria-labelledby={`exam-${registration.id}`}>
            <div>
                <h3 id={`exam-${registration.id}`} className="exam-card__title">
                    {exam.title}
                </h3>
                <div className="cell-subtext">
                    {registration.institution.name} · {exam.year}
                </div>
            </div>
            <div className="exam-card__badges">
                <StatusBadge status={availability.status} label={availability.label} />
                <StatusBadge status={registration.status} />
                {registration.eligibility ? (
                    <StatusBadge status={registration.eligibility.decision} />
                ) : (
                    <StatusBadge status="PENDING" label="Eligibility not decided" />
                )}
            </div>
            <ul className="exam-card__meta">
                <li>
                    <FiCalendar aria-hidden="true" />
                    {exam.scheduled_start
                        ? `${formatDateTime(exam.scheduled_start)} – ${formatDateTime(exam.scheduled_end) || 'no end set'}`
                        : 'Not scheduled'}
                </li>
                <li>
                    <FiClock aria-hidden="true" />
                    {formatMinutes(exam.duration_minutes)}
                </li>
                <li>
                    <FiRepeat aria-hidden="true" />
                    {used} of {exam.max_attempts} attempt{exam.max_attempts === 1 ? '' : 's'} used
                </li>
            </ul>
            {registration.eligibility?.decision === 'INELIGIBLE' && (
                <p className="exam-card__note">
                    <strong>Not eligible:</strong>{' '}
                    {registration.eligibility.reason || 'You do not meet the eligibility requirements.'} If you
                    believe your staff record is wrong, contact Registry.
                </p>
            )}
            {registration.status === 'REJECTED' && registration.review_note && (
                <p className="exam-card__note">Review note: {registration.review_note}</p>
            )}
            <div className="exam-card__actions">
                {active ? (
                    <Link to={routePaths.candidate.attempt(active.id)} className="btn btn-primary">
                        <FiPlayCircle aria-hidden="true" className="me-2" />
                        Resume examination
                    </Link>
                ) : (
                    <Link to={routePaths.candidate.instructions(registration.id)} className="btn btn-outline-primary">
                        <FiBookOpen aria-hidden="true" className="me-2" />
                        View instructions
                    </Link>
                )}
            </div>
        </article>
    );
}

function CandidateDashboardPage() {
    const { user } = useAuth();
    const { now, sync } = useServerClock(30000);
    const request = useCallback(
        () =>
            listMyRegistrations().then((result) => {
                sync(result.serverTime);
                return result;
            }),
        [sync],
    );
    const { loading, data, error, reload } = useApi(request);

    const registrations = useMemo(() => data?.data ?? [], [data]);
    const inProgress = registrations.filter((r) => activeAttemptOf(r));
    const others = registrations.filter((r) => !activeAttemptOf(r));
    const history = useMemo(
        () =>
            registrations
                .flatMap((r) => (r.attempts ?? []).map((a) => ({ ...a, examTitle: r.examination.title })))
                .filter((a) => a.status !== 'IN_PROGRESS')
                .sort((a, b) => Date.parse(b.started_at) - Date.parse(a.started_at)),
        [registrations],
    );

    return (
        <>
            <PageHeader
                title={`Welcome${user?.display_name ? `, ${user.display_name}` : ''}`}
                subtitle="Your examination registrations, their status and your attempts."
            />

            {loading && <LoadingSpinner label="Loading your examinations…" />}
            {error && <ErrorState error={error} onRetry={reload} title="Could not load your examinations" />}

            {!loading && !error && registrations.length === 0 && (
                <div className="cbt-card">
                    <EmptyState
                        icon={FiBookOpen}
                        title="No examinations yet"
                        message="No examination is available to you right now. Examinations appear here once they are published and you meet the eligibility requirements."
                    />
                </div>
            )}

            {inProgress.length > 0 && (
                <section className="mb-4" aria-labelledby="in-progress-heading">
                    <h2 id="in-progress-heading" className="h5 fw-bold mb-3">
                        In progress
                    </h2>
                    <div className="exam-cards">
                        {inProgress.map((r) => (
                            <RegistrationCard key={r.id} registration={r} now={now} />
                        ))}
                    </div>
                </section>
            )}

            {others.length > 0 && (
                <section className="mb-4" aria-labelledby="exams-heading">
                    <h2 id="exams-heading" className="h5 fw-bold mb-3">
                        My examinations
                    </h2>
                    <div className="exam-cards">
                        {others.map((r) => (
                            <RegistrationCard key={r.id} registration={r} now={now} />
                        ))}
                    </div>
                </section>
            )}

            {history.length > 0 && (
                <section className="cbt-card" aria-labelledby="history-heading">
                    <div className="cbt-card__header">
                        <h2 id="history-heading" className="cbt-card__title">
                            Attempt history
                        </h2>
                    </div>
                    <DataTable
                        caption="Attempt history"
                        rowKey={(a) => a.id}
                        rows={history}
                        columns={[
                            { key: 'exam', header: 'Examination', render: (a) => a.examTitle },
                            { key: 'number', header: 'Attempt', render: (a) => `#${a.attempt_number}` },
                            { key: 'status', header: 'Status', render: (a) => <StatusBadge status={a.status} /> },
                            { key: 'started', header: 'Started', render: (a) => formatDateTime(a.started_at) },
                            {
                                key: 'submitted',
                                header: 'Finished',
                                render: (a) => (a.submitted_at ? formatDateTime(a.submitted_at) : '—'),
                            },
                        ]}
                    />
                </section>
            )}
        </>
    );
}

export default CandidateDashboardPage;
