import { useCallback, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { FiCheckCircle, FiFlag, FiXCircle } from 'react-icons/fi';

import { getAttemptRecord } from '../../api/attempts';
import Breadcrumbs from '../../components/Breadcrumbs';
import ErrorState from '../../components/ErrorState';
import LoadingSpinner from '../../components/LoadingSpinner';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import withInstitution from '../../components/withInstitution';
import useApi from '../../hooks/useApi';
import routePaths from '../../routes/routePaths';
import { formatDateTime } from '../../utils/format';

import '../questions/questions.css';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** The facts that chose this attempt's questions, kept when it started. */
function AudienceFacts({ snapshot }) {
    const entries = Object.entries(snapshot ?? {}).filter(([, v]) => v != null && v !== '');
    if (!entries.length) return <p className="mb-0">None recorded.</p>;
    return (
        <dl className="detail-list">
            {entries.map(([key, value]) => (
                <div key={key}>
                    <dt>{key.replaceAll('_', ' ')}</dt>
                    <dd>{typeof value === 'object' ? JSON.stringify(value) : String(value)}</dd>
                </div>
            ))}
        </dl>
    );
}

/** One graded answer as recorded for the attempt (from its snapshots, not today's question bank). */
function AnswerRow({ answer, number }) {
    const options = [...(answer.options_snapshot ?? [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    const unanswered = answer.selected_option_snapshot_id == null;
    return (
        <article className="question-card mb-3" aria-label={`Question ${number}`}>
            <header className="question-card__header">
                <h3 className="question-card__number">
                    Question {number} <span className="cell-subtext">· {answer.part_name}</span>
                </h3>
                <div className="question-card__meta">
                    {answer.is_correct === true && <StatusBadge status="PASS" label={`Correct (${answer.marks_awarded})`} />}
                    {answer.is_correct === false && <StatusBadge status="FAIL" label={unanswered ? 'Not answered' : 'Wrong (0)'} />}
                    {answer.is_correct == null && <StatusBadge status={unanswered ? 'NOT_STARTED' : 'IN_PROGRESS'} label={unanswered ? 'Not answered yet' : 'Answered'} />}
                    {answer.is_flagged && (
                        <span className="question-chip">
                            <FiFlag aria-hidden="true" /> Flagged
                        </span>
                    )}
                </div>
            </header>
            <p className="question-text question-card__text">{answer.question_text}</p>
            <ol className="question-card__options">
                {options.map((option, i) => {
                    const chosen = option.source_option_id === answer.selected_option_snapshot_id;
                    return (
                        <li
                            key={option.source_option_id}
                            className={`question-card__option${option.is_correct ? ' question-card__option--correct' : ''}`}
                        >
                            <span className="question-card__letter" aria-hidden="true">
                                {LETTERS[i] ?? i + 1}
                            </span>
                            <span className="question-card__option-text">{option.text}</span>
                            {option.is_correct && (
                                <span className="question-card__correct">
                                    <FiCheckCircle aria-hidden="true" /> Correct answer
                                </span>
                            )}
                            {chosen && (
                                <span className="question-card__correct">
                                    {option.is_correct ? <FiCheckCircle aria-hidden="true" /> : <FiXCircle aria-hidden="true" />}{' '}
                                    Candidate's choice
                                </span>
                            )}
                        </li>
                    );
                })}
            </ol>
        </article>
    );
}

function AttemptDetailPage({ slug }) {
    const { id } = useParams();
    const { loading, data: attempt, error, reload } = useApi(useCallback(() => getAttemptRecord(slug, id), [slug, id]));
    const answers = useMemo(() => attempt?.answers ?? [], [attempt]);

    return (
        <>
            <Breadcrumbs
                items={[
                    { label: 'Home', to: routePaths.admin.root },
                    { label: 'Attempts', to: routePaths.admin.attempts },
                    { label: attempt ? attempt.candidate.name : 'Attempt' },
                ]}
            />
            {loading && <LoadingSpinner label="Loading the attempt…" />}
            {error && <ErrorState error={error} onRetry={reload} title="Could not load the attempt" />}
            {attempt && (
                <>
                    <PageHeader
                        title={attempt.candidate.name}
                        subtitle={`${attempt.examination_title} · attempt #${attempt.attempt_number}`}
                    />
                    <div className="row g-4 mb-4">
                        <div className="col-lg-7">
                            <section className="cbt-card h-100">
                                <div className="cbt-card__header">
                                    <h2 className="cbt-card__title">Attempt</h2>
                                    <StatusBadge status={attempt.status} />
                                </div>
                                <div className="cbt-card__body">
                                    <dl className="detail-list">
                                        <div>
                                            <dt>Candidate</dt>
                                            <dd>
                                                {attempt.candidate.identifier || '—'} ({attempt.candidate.candidate_type === 'STAFF' ? 'staff' : 'external'})
                                            </dd>
                                        </div>
                                        <div>
                                            <dt>Class / stream</dt>
                                            <dd>{attempt.exam_class?.label ?? '—'}</dd>
                                        </div>
                                        <div>
                                            <dt>Started</dt>
                                            <dd>{formatDateTime(attempt.started_at)}</dd>
                                        </div>
                                        <div>
                                            <dt>{attempt.submitted_at ? 'Ended' : 'Time ends'}</dt>
                                            <dd>{formatDateTime(attempt.submitted_at ?? attempt.expires_at)}</dd>
                                        </div>
                                        <div>
                                            <dt>Answered</dt>
                                            <dd>
                                                {attempt.answered_count} of {attempt.question_count}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt>Violations</dt>
                                            <dd>
                                                {attempt.violation_count} of {attempt.max_violations}
                                                {attempt.last_violation_at ? ` (last ${formatDateTime(attempt.last_violation_at)})` : ''}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt>Score</dt>
                                            <dd>
                                                {attempt.percentage != null
                                                    ? `${attempt.score} / ${attempt.total_marks} (${attempt.percentage}%)`
                                                    : 'Not graded yet'}
                                            </dd>
                                        </div>
                                    </dl>
                                </div>
                            </section>
                        </div>
                        <div className="col-lg-5">
                            <section className="cbt-card h-100">
                                <div className="cbt-card__header">
                                    <h2 className="cbt-card__title">Why these questions</h2>
                                </div>
                                <div className="cbt-card__body">
                                    <p className="cell-subtext">The candidate facts fixed when the attempt started:</p>
                                    <AudienceFacts snapshot={attempt.audience_snapshot} />
                                </div>
                            </section>
                        </div>
                    </div>

                    <section aria-labelledby="answers-heading">
                        <h2 id="answers-heading" className="h5 fw-bold mb-3">
                            Answers
                        </h2>
                        {answers.map((answer, i) => (
                            <AnswerRow key={answer.id} answer={answer} number={i + 1} />
                        ))}
                    </section>
                </>
            )}
        </>
    );
}

export default withInstitution(AttemptDetailPage, 'Loading the attempt…');
