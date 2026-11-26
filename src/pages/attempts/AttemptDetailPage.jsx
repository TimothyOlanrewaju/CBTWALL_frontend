import { useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';

import { getAttemptRecord } from '../../api/attempts';
import Breadcrumbs from '../../components/Breadcrumbs';
import DataTable from '../../components/DataTable';
import ErrorState from '../../components/ErrorState';
import InstitutionGate from '../../components/InstitutionGate';
import LoadingSpinner from '../../components/LoadingSpinner';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import useApi from '../../hooks/useApi';
import useSelectedInstitution from '../../hooks/useSelectedInstitution';
import routePaths from '../../routes/routePaths';
import { formatDateTime } from '../../utils/format';

function AttemptDetail({ slug, id }) {
    const { loading, data: attempt, error, reload } = useApi(useCallback(() => getAttemptRecord(slug, id), [slug, id]));

    if (loading) return <LoadingSpinner label="Loading attempt…" />;
    if (error) return <ErrorState error={error} onRetry={reload} title="Could not load the attempt" />;

    const finalised = attempt.score != null;

    return (
        <>
            <PageHeader
                title={attempt.candidate_name}
                subtitle={`${attempt.examination_title} — attempt #${attempt.attempt_number}`}
            />
            <section className="cbt-card mb-4">
                <div className="cbt-card__header">
                    <h2 className="cbt-card__title">Attempt</h2>
                    <StatusBadge status={attempt.status} />
                </div>
                <div className="cbt-card__body">
                    <dl className="detail-list">
                        <div>
                            <dt>Candidate</dt>
                            <dd>
                                <Link to={routePaths.admin.candidateDetail(attempt.candidate_id)}>{attempt.candidate_name}</Link>{' '}
                                <span className="cell-subtext">({attempt.candidate_type === 'STAFF' ? 'Staff' : 'External'})</span>
                            </dd>
                        </div>
                        <div>
                            <dt>Examination</dt>
                            <dd>
                                <Link to={routePaths.admin.examinationDetail(attempt.examination_id)}>{attempt.examination_title}</Link>
                            </dd>
                        </div>
                        <div>
                            <dt>Started</dt>
                            <dd>{formatDateTime(attempt.started_at)}</dd>
                        </div>
                        <div>
                            <dt>Deadline</dt>
                            <dd>{formatDateTime(attempt.expires_at)}</dd>
                        </div>
                        <div>
                            <dt>Submitted</dt>
                            <dd>{attempt.submitted_at ? formatDateTime(attempt.submitted_at) : 'Not submitted'}</dd>
                        </div>
                        <div>
                            <dt>Violations recorded</dt>
                            <dd>
                                {attempt.violation_count}
                                {attempt.last_violation_at && (
                                    <span className="cell-subtext"> (last {formatDateTime(attempt.last_violation_at)})</span>
                                )}
                            </dd>
                        </div>
                        <div>
                            <dt>Score</dt>
                            <dd>{finalised ? `${attempt.score} of ${attempt.total_marks}` : 'Not graded yet'}</dd>
                        </div>
                        <div>
                            <dt>Result</dt>
                            <dd>
                                {attempt.result ? (
                                    <span className="d-inline-flex flex-wrap align-items-center gap-2">
                                        <span className="fw-semibold">{attempt.result.percentage}%</span>
                                        <StatusBadge status={attempt.result.outcome} />
                                        <Link
                                            to={`${routePaths.admin.results}?examination=${attempt.examination_id}`}
                                        >
                                            View examination results
                                        </Link>
                                    </span>
                                ) : (
                                    'No result yet'
                                )}
                            </dd>
                        </div>
                        <div>
                            <dt>Registration</dt>
                            <dd>
                                <Link to={routePaths.admin.registrationDetail(attempt.registration_id)}>View registration</Link>
                            </dd>
                        </div>
                    </dl>
                </div>
            </section>

            <section className="cbt-card">
                <div className="cbt-card__header">
                    <h2 className="cbt-card__title">Parts</h2>
                </div>
                <DataTable
                    caption="Part attempts"
                    rowKey={(p) => p.id}
                    rows={attempt.part_attempts}
                    columns={[
                        { key: 'part', header: 'Part', render: (p) => p.part_name },
                        { key: 'status', header: 'Status', render: (p) => <StatusBadge status={p.status} /> },
                        {
                            key: 'answered',
                            header: 'Answered',
                            render: (p) => `${p.questions_answered} of ${p.questions_total}`,
                        },
                        { key: 'started', header: 'Started', render: (p) => (p.started_at ? formatDateTime(p.started_at) : '—') },
                        {
                            key: 'completed',
                            header: 'Completed',
                            render: (p) => (p.completed_at ? formatDateTime(p.completed_at) : '—'),
                        },
                    ]}
                />
                <p className="card-note">Individual answers and answer keys are not shown here.</p>
            </section>
        </>
    );
}

function AttemptDetailPage() {
    const { id } = useParams();
    const selection = useSelectedInstitution();
    return (
        <>
            <Breadcrumbs
                items={[
                    { label: 'Dashboard', to: routePaths.admin.dashboard },
                    { label: 'Attempts', to: routePaths.admin.attempts },
                    { label: 'Attempt' },
                ]}
            />
            <InstitutionGate selection={selection}>{(slug) => <AttemptDetail key={slug} slug={slug} id={id} />}</InstitutionGate>
        </>
    );
}

export default AttemptDetailPage;
