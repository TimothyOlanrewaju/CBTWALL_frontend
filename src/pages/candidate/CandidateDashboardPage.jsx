import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { FiAward, FiBookOpen, FiCalendar, FiClipboard, FiClock, FiRepeat } from 'react-icons/fi';

import { listMyRegistrations } from '../../api/attempts';
import { getMyEligibility, getNoticeBoard } from '../../api/staff';
import { displayName } from '../../auth/access';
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
import ContinueExamButton from './ContinueExamButton';
import { activeAttemptOf, availabilityOf, endedAttemptsOf } from './examAvailability';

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
                    {registration.exam_class ? ` · ${registration.exam_class.label}` : ''}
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
                    {registration.eligibility.reason || 'You do not meet the eligibility requirements.'}
                </p>
            )}
            {registration.status === 'REJECTED' && registration.review_note && (
                <p className="exam-card__note">Review note: {registration.review_note}</p>
            )}
            <div className="exam-card__actions">
                {active ? (
                    <ContinueExamButton registration={registration} />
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

/**
 * Staff only: their own status on the institution's published eligibility lists,
 * and a plain statement for each published list they are not on (their grade is
 * not in that examination's classes), so "not on the list" is never mistaken for
 * "the list is not out yet".
 */
function MyEligibility({ slug }) {
    const request = useCallback(
        () =>
            Promise.all([getMyEligibility(slug), getNoticeBoard(slug)]).then(([rows, board]) => ({
                rows,
                notOn: (board.eligibility_lists ?? []).filter(
                    (lst) => !rows.some((row) => row.examination.title === lst.examination && row.examination.year === lst.year),
                ),
            })),
        [slug],
    );
    const { loading, data: result, error, reload } = useApi(request);
    const data = result?.rows;

    return (
        <section className="cbt-card mb-4" aria-labelledby="eligibility-heading">
            <div className="cbt-card__header">
                <h2 id="eligibility-heading" className="cbt-card__title">
                    My promotion eligibility
                </h2>
                <Link to={routePaths.candidate.noticeBoard} className="btn btn-sm btn-outline-primary">
                    <FiClipboard aria-hidden="true" className="me-1" />
                    Notice board
                </Link>
            </div>
            {loading && <LoadingSpinner label="Loading your eligibility…" />}
            {error && <ErrorState error={error} onRetry={reload} title="Could not load your eligibility" />}
            {result && result.rows.length === 0 && result.notOn.length === 0 && (
                <EmptyState
                    icon={FiClipboard}
                    title="No eligibility list has been published yet"
                    message="When the examination office publishes one, your status will appear here."
                />
            )}
            {result && result.notOn.length > 0 && (
                <div className="cbt-card__body pb-0">
                    {result.notOn.map((lst) => (
                        <div key={lst.id} className="alert alert-secondary mb-3" role="status">
                            <strong>Not on the list for {lst.examination} ({lst.year}).</strong> You will not sit this
                            examination. If you think this is wrong, contact the examination office.
                        </div>
                    ))}
                </div>
            )}
            {data && data.length > 0 && (
                <DataTable
                    caption="My status on published eligibility lists"
                    rowKey={(row) => `${row.examination.id}`}
                    rows={data}
                    columns={[
                        {
                            key: 'exam',
                            header: 'Examination',
                            render: (row) => `${row.examination.title} (${row.examination.year})`,
                        },
                        { key: 'class', header: 'Class', render: (row) => row.class ?? '—' },
                        {
                            key: 'eligible',
                            header: 'Status',
                            render: (row) => (
                                <StatusBadge status={row.eligible ? 'ELIGIBLE' : 'INELIGIBLE'} />
                            ),
                        },
                        { key: 'reason', header: 'Reason', render: (row) => row.reason || '—' },
                        { key: 'enrolled', header: 'Enrolled', render: (row) => (row.enrolled ? 'Yes' : 'Not yet') },
                    ]}
                />
            )}
        </section>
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
    const results = useMemo(
        () =>
            registrations
                .flatMap((r) => endedAttemptsOf(r).map((a) => ({ ...a, examTitle: r.examination.title })))
                .sort((a, b) => Date.parse(b.started_at) - Date.parse(a.started_at)),
        [registrations],
    );
    const staffSlug = user?.account_type === 'STAFF' ? user.staff_identities?.[0]?.institution_slug : null;

    return (
        <>
            <PageHeader
                title={`Welcome, ${displayName(user)}`}
                subtitle="Your examinations, their status and your results."
            />

            {loading && <LoadingSpinner label="Loading your examinations…" />}
            {error && <ErrorState error={error} onRetry={reload} title="Could not load your examinations" />}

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

            {!loading && !error && (
                <section className="mb-4" aria-labelledby="exams-heading">
                    <h2 id="exams-heading" className="h5 fw-bold mb-3">
                        My examinations
                    </h2>
                    {others.length > 0 ? (
                        <div className="exam-cards">
                            {others.map((r) => (
                                <RegistrationCard key={r.id} registration={r} now={now} />
                            ))}
                        </div>
                    ) : (
                        inProgress.length === 0 && (
                            <div className="cbt-card">
                                <EmptyState
                                    icon={FiBookOpen}
                                    title="No examinations yet"
                                    message="Examinations appear here once you are registered or enrolled for one."
                                />
                            </div>
                        )
                    )}
                </section>
            )}

            {results.length > 0 && (
                <section className="cbt-card mb-4" aria-labelledby="results-heading">
                    <div className="cbt-card__header">
                        <h2 id="results-heading" className="cbt-card__title">
                            <FiAward aria-hidden="true" className="me-2" />
                            My results
                        </h2>
                    </div>
                    <DataTable
                        caption="My results"
                        rowKey={(a) => a.id}
                        rows={results}
                        columns={[
                            { key: 'exam', header: 'Examination', render: (a) => a.examTitle },
                            { key: 'number', header: 'Attempt', render: (a) => `#${a.attempt_number}` },
                            { key: 'status', header: 'How it ended', render: (a) => <StatusBadge status={a.status} /> },
                            {
                                key: 'score',
                                header: 'Score',
                                render: (a) => (a.score != null ? `${a.score} / ${a.total_marks}` : '—'),
                            },
                            {
                                key: 'percentage',
                                header: 'Percentage',
                                render: (a) => (a.percentage != null ? <strong>{a.percentage}%</strong> : '—'),
                            },
                            {
                                key: 'submitted',
                                header: 'Finished',
                                render: (a) => (a.submitted_at ? formatDateTime(a.submitted_at) : '—'),
                            },
                        ]}
                    />
                </section>
            )}

            {staffSlug && <MyEligibility slug={staffSlug} />}
        </>
    );
}

export default CandidateDashboardPage;
