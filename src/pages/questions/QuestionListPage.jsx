import { useMemo, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { FiAlertTriangle, FiArrowRight, FiBookOpen, FiHelpCircle, FiInbox, FiLayers, FiPlus } from 'react-icons/fi';

import AssignmentChips from '../../components/AssignmentChips';
import Breadcrumbs from '../../components/Breadcrumbs';
import EmptyState from '../../components/EmptyState';
import ErrorState from '../../components/ErrorState';
import LoadingSpinner from '../../components/LoadingSpinner';
import PageHeader from '../../components/PageHeader';
import SearchInput from '../../components/SearchInput';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import withInstitution from '../../components/withInstitution';
import routePaths from '../../routes/routePaths';
import useQuestionBank from './useQuestionBank';

import './questions.css';

const SEARCH_LIMIT = 50;

/** One examination in the bank: its parts and how many questions each holds. */
function ExamGroupCard({ exam, bank }) {
    const parts = [...(exam.parts ?? [])].sort((a, b) => a.order - b.order);
    const questionIds = new Set();
    const partRows = parts.map((part) => {
        const list = bank.assignmentsByPart.get(part.id) ?? [];
        list.forEach((pq) => questionIds.add(pq.question));
        const ready = list.filter((pq) => pq.is_active && bank.questionsById.get(pq.question)?.is_active).length;
        return { part, total: list.length, ready };
    });
    const short = partRows.some((r) => r.part.is_active && r.ready < r.part.question_count);

    return (
        <Link to={routePaths.admin.questionsByExam(exam.id)} className="bank-group">
            <div className="bank-group__head">
                <div className="bank-group__title">
                    <span className="bank-group__name">{exam.title}</span>
                    <span className="bank-group__year">{exam.year}</span>
                </div>
                <StatusBadge status={exam.status} />
            </div>
            <div className="bank-group__count">
                <span className="bank-group__number">{questionIds.size}</span> question{questionIds.size === 1 ? '' : 's'}
            </div>
            {partRows.length === 0 ? (
                <p className="bank-group__note">No parts yet.</p>
            ) : (
                <ul className="bank-group__parts">
                    {partRows.map(({ part, total, ready }) => (
                        <li key={part.id}>
                            <span>{part.name}</span>
                            <span className={ready < part.question_count ? 'fw-semibold' : undefined}>
                                {ready} / {part.question_count} ready
                                {total > ready ? ` · ${total} assigned` : ''}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
            <div className="bank-group__footer">
                {short ? (
                    <span className="short-warning">
                        <FiAlertTriangle aria-hidden="true" /> Needs more questions
                    </span>
                ) : (
                    <span />
                )}
                <span className="bank-group__open">
                    Open <FiArrowRight aria-hidden="true" />
                </span>
            </div>
        </Link>
    );
}

function QuestionListPage({ slug }) {
    const [params] = useSearchParams();
    const bank = useQuestionBank(slug);
    const [search, setSearch] = useState('');

    const unassigned = useMemo(
        () => bank.questions.filter((q) => !bank.assignmentsByQuestion.has(q.id)),
        [bank.questions, bank.assignmentsByQuestion],
    );
    const exams = useMemo(
        () => [...bank.exams].sort((a, b) => b.year - a.year || a.title.localeCompare(b.title)),
        [bank.exams],
    );
    const term = search.trim().toLowerCase();
    const matches = useMemo(
        () =>
            term
                ? bank.questions.filter(
                      (q) =>
                          q.text.toLowerCase().includes(term) ||
                          (q.options ?? []).some((o) => o.text.toLowerCase().includes(term)),
                  )
                : [],
        [bank.questions, term],
    );

    // Links from elsewhere (?examination=&part=, ?assigned=no) open the grouped pages.
    const examination = params.get('examination');
    if (examination) {
        const part = params.get('part');
        return <Navigate replace to={`${routePaths.admin.questionsByExam(examination)}${part ? `?part=${part}` : ''}`} />;
    }
    if (params.get('assigned') === 'no') return <Navigate replace to={routePaths.admin.questionsUnassigned} />;

    const ready = !bank.loading && !bank.error;
    const used = bank.questions.length - unassigned.length;

    return (
        <>
            <Breadcrumbs items={[{ label: 'Home', to: routePaths.admin.root }, { label: 'Question Bank' }]} />
            <PageHeader
                title="Question Bank"
                subtitle="Questions grouped by the examination they belong to. Open an examination to read and manage its questions."
                actions={
                    <Link to={routePaths.admin.questionCreate} className="btn btn-primary">
                        <FiPlus aria-hidden="true" className="me-2" />
                        Create question
                    </Link>
                }
            />

            <div className="row g-3 mb-4">
                <div className="col-sm-4">
                    <StatCard icon={FiHelpCircle} label="Questions" value={ready ? bank.questions.length : null} />
                </div>
                <div className="col-sm-4">
                    <StatCard icon={FiLayers} tone="success" label="Used in an examination" value={ready ? used : null} />
                </div>
                <div className="col-sm-4">
                    <StatCard icon={FiInbox} tone="neutral" label="Not yet assigned" value={ready ? unassigned.length : null} />
                </div>
            </div>

            <section className="cbt-card mb-4">
                <div className="filter-bar" role="search">
                    <div className="filter-bar__search">
                        <SearchInput
                            id="bank-search"
                            label="Search all questions"
                            placeholder="Search question or option text…"
                            value={search}
                            onChange={setSearch}
                        />
                    </div>
                </div>
                {term && ready && (
                    <div className="bank-search">
                        {matches.length === 0 ? (
                            <EmptyState title="No matching questions" message="No question or option contains that text." />
                        ) : (
                            <>
                                <p className="bank-search__summary">
                                    {matches.length} matching question{matches.length === 1 ? '' : 's'}
                                    {matches.length > SEARCH_LIMIT ? ` — showing the first ${SEARCH_LIMIT}` : ''}
                                </p>
                                <ul className="bank-search__list">
                                    {matches.slice(0, SEARCH_LIMIT).map((q) => (
                                        <li key={q.id}>
                                            <Link to={routePaths.admin.questionDetail(q.id)} className="bank-search__text">
                                                <span className="bank-search__id">#{q.id}</span> {q.text}
                                            </Link>
                                            <AssignmentChips
                                                assignments={bank.assignmentsByQuestion.get(q.id) ?? []}
                                                partsById={bank.partsById}
                                                emptyLabel="Not assigned"
                                            />
                                        </li>
                                    ))}
                                </ul>
                            </>
                        )}
                    </div>
                )}
            </section>

            {bank.loading && (
                <div className="cbt-card">
                    <LoadingSpinner label="Loading the question bank…" />
                </div>
            )}
            {bank.error && (
                <div className="cbt-card">
                    <ErrorState error={bank.error} onRetry={bank.reload} title="Could not load the question bank" />
                </div>
            )}

            {ready && !term && (
                <>
                    <h2 className="h5 fw-bold mb-3">Examinations</h2>
                    {exams.length === 0 ? (
                        <div className="cbt-card mb-4">
                            <EmptyState
                                icon={FiBookOpen}
                                title="No examinations yet"
                                message="Create an examination and its parts, then add questions to them."
                            />
                        </div>
                    ) : (
                        <div className="bank-groups">
                            {exams.map((exam) => (
                                <ExamGroupCard key={exam.id} exam={exam} bank={bank} />
                            ))}
                        </div>
                    )}

                </>
            )}
        </>
    );
}

export default withInstitution(QuestionListPage, 'Loading questions…');
