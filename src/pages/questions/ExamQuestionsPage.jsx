import { useMemo, useState } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { FiAlertTriangle, FiArrowLeft, FiHelpCircle, FiInbox, FiPlus } from 'react-icons/fi';

import Breadcrumbs from '../../components/Breadcrumbs';
import EmptyState from '../../components/EmptyState';
import ErrorState from '../../components/ErrorState';
import LoadingSpinner from '../../components/LoadingSpinner';
import PageHeader from '../../components/PageHeader';
import SearchInput from '../../components/SearchInput';
import StatusBadge from '../../components/StatusBadge';
import { DIFFICULTY } from '../../constants/questions';
import useCatalogue from '../../hooks/useCatalogue';
import withInstitution from '../../components/withInstitution';
import routePaths from '../../routes/routePaths';
import AudienceRulesModal from './AudienceRulesModal';
import QuestionCard from './QuestionCard';
import useQuestionBank from './useQuestionBank';

import './questions.css';

const STEP = 10; // questions rendered per section before "Show more"

function matchesFilters(question, term, difficulty) {
    if (difficulty && question.difficulty !== difficulty) return false;
    if (!term) return true;
    return (
        question.text.toLowerCase().includes(term) ||
        (question.options ?? []).some((o) => o.text.toLowerCase().includes(term))
    );
}

/** A titled list of full question cards, revealed STEP at a time. */
function QuestionSection({ title, subtitle, warning, action, items, returnState, emptyMessage, onAudience }) {
    const [visible, setVisible] = useState(STEP);
    const shown = items.slice(0, visible);

    return (
        <section className="question-section" aria-label={title}>
            <div className="question-section__header">
                <div>
                    <h2 className="question-section__title">{title}</h2>
                    {subtitle && <p className="question-section__subtitle">{subtitle}</p>}
                    {warning && (
                        <span className="short-warning">
                            <FiAlertTriangle aria-hidden="true" /> {warning}
                        </span>
                    )}
                </div>
                {action}
            </div>
            {items.length === 0 ? (
                <p className="question-section__empty">{emptyMessage}</p>
            ) : (
                <div className="question-section__list">
                    {shown.map((item) => (
                        <QuestionCard
                            key={`${item.question.id}-${item.assignment?.id ?? 'none'}`}
                            question={item.question}
                            number={item.number}
                            marks={item.marks}
                            assignment={item.assignment}
                            returnState={returnState}
                            onAudience={onAudience}
                        />
                    ))}
                </div>
            )}
            {items.length > visible && (
                <button type="button" className="btn btn-outline-primary w-100 mt-3" onClick={() => setVisible((v) => v + STEP)}>
                    Show {Math.min(STEP, items.length - visible)} more of {items.length - visible} remaining
                </button>
            )}
        </section>
    );
}

function ExamQuestionsPage({ slug, unassigned = false }) {
    const { examId } = useParams();
    const location = useLocation();
    const [params, setParams] = useSearchParams();
    const bank = useQuestionBank(slug);
    const catalogue = useCatalogue(slug);
    const [audienceFor, setAudienceFor] = useState(null); // { assignment, key }
    const [search, setSearch] = useState('');
    const [difficulty, setDifficulty] = useState('');

    const exam = unassigned ? null : bank.exams.find((e) => String(e.id) === String(examId));
    const parts = useMemo(
        () => [...(exam?.parts ?? [])].sort((a, b) => a.order - b.order),
        [exam],
    );
    const selectedPart = params.get('part') ?? '';
    const term = search.trim().toLowerCase();

    const returnState = {
        returnTo: `${location.pathname}${location.search}`,
        returnLabel: unassigned ? 'Back to unassigned questions' : `Back to ${exam?.title ?? 'the examination'}`,
    };

    // Each part's questions in their assigned order, filtered.
    const sections = useMemo(
        () =>
            parts.map((part) => {
                const list = bank.assignmentsByPart.get(part.id) ?? [];
                const items = list
                    .map((pq, index) => ({
                        assignment: pq,
                        question: bank.questionsById.get(pq.question),
                        number: index + 1,
                        marks: pq.marks_override ?? part.marks_per_question,
                    }))
                    .filter((item) => item.question && matchesFilters(item.question, term, difficulty));
                return { part, items, total: list.length };
            }),
        [parts, bank.assignmentsByPart, bank.questionsById, term, difficulty],
    );

    const unassignedItems = useMemo(
        () =>
            bank.questions
                .filter((q) => !bank.assignmentsByQuestion.has(q.id) && matchesFilters(q, term, difficulty))
                .map((q, i) => ({ question: q, number: i + 1, marks: q.default_marks, assignment: null })),
        [bank.questions, bank.assignmentsByQuestion, term, difficulty],
    );

    const setPart = (value) => {
        const next = new URLSearchParams(params);
        if (value) next.set('part', value);
        else next.delete('part');
        setParams(next, { replace: true });
    };

    const ready = !bank.loading && !bank.error;
    const title = unassigned ? 'Questions not in any examination' : exam?.title ?? 'Examination questions';
    const addTo = (part) =>
        `${routePaths.admin.questionCreate}?examination=${exam.id}${part ? `&part=${part.id}` : ''}`;
    const visibleSections = selectedPart ? sections.filter((s) => String(s.part.id) === selectedPart) : sections;

    return (
        <>
            <Breadcrumbs
                items={[
                    { label: 'Home', to: routePaths.admin.root },
                    { label: 'Question Bank', to: routePaths.admin.questions },
                    { label: title },
                ]}
            />
            <PageHeader
                title={title}
                subtitle={
                    unassigned
                        ? 'Questions written for the bank but not attached to an examination part. Open one to assign it.'
                        : exam
                          ? `Examination year ${exam.year} · every question in full, part by part`
                          : undefined
                }
                actions={
                    <>
                        <Link to={routePaths.admin.questions} className="btn btn-outline-secondary">
                            <FiArrowLeft aria-hidden="true" className="me-2" />
                            Question Bank
                        </Link>
                        {!unassigned && exam && (
                            <Link
                                to={addTo(parts.find((p) => String(p.id) === selectedPart))}
                                className="btn btn-primary"
                            >
                                <FiPlus aria-hidden="true" className="me-2" />
                                Add questions
                            </Link>
                        )}
                        {unassigned && (
                            <Link to={routePaths.admin.questionCreate} className="btn btn-primary">
                                <FiPlus aria-hidden="true" className="me-2" />
                                Create question
                            </Link>
                        )}
                    </>
                }
            />

            {bank.loading && (
                <div className="cbt-card">
                    <LoadingSpinner label="Loading questions…" />
                </div>
            )}
            {bank.error && (
                <div className="cbt-card">
                    <ErrorState error={bank.error} onRetry={bank.reload} title="Could not load the questions" />
                </div>
            )}
            {ready && !unassigned && !exam && (
                <div className="cbt-card">
                    <EmptyState
                        icon={FiHelpCircle}
                        title="Examination not found"
                        message="This examination does not exist. Return to the question bank and choose another."
                    />
                </div>
            )}

            {ready && (unassigned || exam) && (
                <>
                    <div className="cbt-card mb-4">
                        {!unassigned && exam && (
                            <div className="exam-question-summary">
                                <StatusBadge status={exam.status} />
                                <span>
                                    {parts.length} part{parts.length === 1 ? '' : 's'} ·{' '}
                                    {sections.reduce((n, s) => n + s.total, 0)} questions assigned
                                </span>
                                <Link to={routePaths.admin.examinationDetail(exam.id)}>Examination details</Link>
                            </div>
                        )}
                        {!unassigned && parts.length > 0 && (
                            <nav className="section-tabs part-tabs" aria-label="Examination parts">
                                <button
                                    type="button"
                                    className={!selectedPart ? 'active' : undefined}
                                    aria-current={!selectedPart ? 'true' : undefined}
                                    onClick={() => setPart('')}
                                >
                                    All parts
                                </button>
                                {sections.map(({ part, total }) => (
                                    <button
                                        key={part.id}
                                        type="button"
                                        className={selectedPart === String(part.id) ? 'active' : undefined}
                                        aria-current={selectedPart === String(part.id) ? 'true' : undefined}
                                        onClick={() => setPart(String(part.id))}
                                    >
                                        {part.name} <span className="count-pill">{total}</span>
                                    </button>
                                ))}
                            </nav>
                        )}
                        <div className="filter-bar" role="search">
                            <div className="filter-bar__search">
                                <SearchInput
                                    id="exam-question-search"
                                    label="Search these questions"
                                    placeholder="Search question or option text…"
                                    value={search}
                                    onChange={setSearch}
                                />
                            </div>
                            <div>
                                <label htmlFor="exam-question-difficulty" className="visually-hidden">
                                    Filter by difficulty
                                </label>
                                <select
                                    id="exam-question-difficulty"
                                    className="form-select"
                                    value={difficulty}
                                    onChange={(e) => setDifficulty(e.target.value)}
                                >
                                    <option value="">All difficulties</option>
                                    {DIFFICULTY.map((d) => (
                                        <option key={d.value} value={d.value}>
                                            {d.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {unassigned ? (
                        unassignedItems.length === 0 && !term && !difficulty ? (
                            <div className="cbt-card">
                                <EmptyState
                                    icon={FiInbox}
                                    title="Every question is assigned"
                                    message="All questions in the bank belong to at least one examination part."
                                />
                            </div>
                        ) : (
                            <QuestionSection
                                key={`unassigned-${term}-${difficulty}`}
                                title="Not assigned"
                                subtitle={`${unassignedItems.length} question${unassignedItems.length === 1 ? '' : 's'}`}
                                items={unassignedItems}
                                returnState={returnState}
                                emptyMessage="No questions match the search or filter."
                            />
                        )
                    ) : parts.length === 0 ? (
                        <div className="cbt-card">
                            <EmptyState
                                icon={FiHelpCircle}
                                title="No parts yet"
                                message="Add parts to this examination before adding questions."
                            />
                        </div>
                    ) : (
                        visibleSections.map(({ part, items, total }) => (
                            <QuestionSection
                                key={`${part.id}-${term}-${difficulty}`}
                                title={part.name}
                                subtitle={`${total} assigned · each candidate gets ${part.question_count} · ${part.marks_per_question} mark${Number(part.marks_per_question) === 1 ? '' : 's'} each. The examination page's readiness check shows whether every candidate group has enough.`}
                                onAudience={(assignment) => setAudienceFor({ assignment, key: `${assignment.id}-${Date.now()}` })}
                                action={
                                    <Link to={addTo(part)} className="btn btn-sm btn-outline-primary">
                                        <FiPlus aria-hidden="true" className="me-1" />
                                        Add to {part.name}
                                    </Link>
                                }
                                items={items}
                                returnState={returnState}
                                emptyMessage={
                                    total === 0 ? 'No questions in this part yet.' : 'No questions match the search or filter.'
                                }
                            />
                        ))
                    )}
                </>
            )}

            {audienceFor && (
                <AudienceRulesModal
                    key={audienceFor.key}
                    slug={slug}
                    assignment={audienceFor.assignment}
                    exam={exam}
                    catalogue={catalogue}
                    onClose={() => setAudienceFor(null)}
                    onChanged={bank.reload}
                />
            )}
        </>
    );
}

export default withInstitution(ExamQuestionsPage, 'Loading questions…');
