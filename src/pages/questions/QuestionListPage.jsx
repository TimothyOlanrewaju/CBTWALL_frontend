import { useCallback, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FiEdit2, FiEye, FiHelpCircle, FiLayers, FiPlus, FiRotateCcw, FiTrash2, FiInbox } from 'react-icons/fi';

import { normalizeError } from '../../api/client';
import { deleteQuestion, listPartQuestions, listQuestions } from '../../api/questions';
import ActiveBadge from '../../components/ActiveBadge';
import AssignmentChips from '../../components/AssignmentChips';
import Breadcrumbs from '../../components/Breadcrumbs';
import ConfirmDialog from '../../components/ConfirmDialog';
import DataTable from '../../components/DataTable';
import EmptyState from '../../components/EmptyState';
import ErrorState from '../../components/ErrorState';
import LoadingSpinner from '../../components/LoadingSpinner';
import PageHeader from '../../components/PageHeader';
import Pagination from '../../components/Pagination';
import SearchInput from '../../components/SearchInput';
import StatCard from '../../components/StatCard';
import useToast from '../../components/toast/useToast';
import { labelFor } from '../../constants/examinations';
import { DIFFICULTY } from '../../constants/questions';
import useApi from '../../hooks/useApi';
import useExaminationParts from '../../hooks/useExaminationParts';
import routePaths from '../../routes/routePaths';

const PAGE_SIZE = 10;
const LOCAL_FILTERS = { search: '', difficulty: '', active: '' };
// Exam / part / assignment filters live in the URL so other pages can link here pre-filtered.
const URL_FILTERS = ['examination', 'part', 'assigned'];

const SORT_VALUES = {
    id: (q) => q.id,
    text: (q) => q.text.toLowerCase(),
    difficulty: (q) => DIFFICULTY.findIndex((d) => d.value === q.difficulty),
    options: (q) => q.options?.length ?? 0,
    default_marks: (q) => Number(q.default_marks),
};

function QuestionListPage() {
    const toast = useToast();
    const [params, setParams] = useSearchParams();
    const { loading, data, error, reload, setData } = useApi(useCallback(() => listQuestions(), []));
    const assignmentsApi = useApi(useCallback(() => listPartQuestions(), []));
    const examParts = useExaminationParts();
    const questions = useMemo(() => data ?? [], [data]);

    const [filters, setFilters] = useState(LOCAL_FILTERS);
    const [sort, setSort] = useState(null);
    const [page, setPage] = useState(1);
    const [toDelete, setToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const examination = params.get('examination') ?? '';
    const part = params.get('part') ?? '';
    const assigned = params.get('assigned') ?? '';

    const updateFilter = (name, value) => {
        setFilters((f) => ({ ...f, [name]: value }));
        setPage(1);
    };

    const setUrlFilter = (changes) => {
        const next = new URLSearchParams(params);
        Object.entries(changes).forEach(([name, value]) => (value ? next.set(name, value) : next.delete(name)));
        setParams(next, { replace: true });
        setPage(1);
    };

    // question id → its part assignments
    const assignmentsByQuestion = useMemo(() => {
        const map = new Map();
        (assignmentsApi.data ?? []).forEach((pq) => {
            if (!map.has(pq.question)) map.set(pq.question, []);
            map.get(pq.question).push(pq);
        });
        return map;
    }, [assignmentsApi.data]);

    const assignmentsOf = useCallback((q) => assignmentsByQuestion.get(q.id) ?? [], [assignmentsByQuestion]);

    const selectedExam = examParts.exams.find((e) => String(e.id) === examination);
    const examPartsSorted = [...(selectedExam?.parts ?? [])].sort((a, b) => a.order - b.order);

    const stats = useMemo(() => {
        const assignedCount = questions.filter((q) => assignmentsOf(q).length > 0).length;
        return { total: questions.length, assigned: assignedCount, unassigned: questions.length - assignedCount };
    }, [questions, assignmentsOf]);

    const filtered = useMemo(() => {
        const term = filters.search.trim().toLowerCase();
        const rows = questions.filter((q) => {
            const qa = assignmentsOf(q);
            const partIds = qa.map((a) => String(a.part));
            const examIds = qa.map((a) => String(examParts.partsById.get(a.part)?.examinationId ?? ''));
            return (
                (!term || q.text.toLowerCase().includes(term) || String(q.id) === term) &&
                (!filters.difficulty ||
                    (filters.difficulty === 'NONE' ? !q.difficulty : q.difficulty === filters.difficulty)) &&
                (!filters.active || String(q.is_active) === filters.active) &&
                (!examination || examIds.includes(examination)) &&
                (!part || partIds.includes(part)) &&
                (!assigned || (assigned === 'yes' ? qa.length > 0 : qa.length === 0))
            );
        });
        if (!sort) return rows;
        const value = SORT_VALUES[sort.key];
        const dir = sort.direction === 'asc' ? 1 : -1;
        return [...rows].sort((a, b) => (value(a) > value(b) ? dir : value(a) < value(b) ? -dir : 0));
    }, [questions, filters, sort, examination, part, assigned, assignmentsOf, examParts.partsById]);

    const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const currentPage = Math.min(page, pageCount);
    const pageRows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    const hasFilters = Object.values(filters).some(Boolean) || URL_FILTERS.some((k) => params.get(k));

    const resetFilters = () => {
        setFilters(LOCAL_FILTERS);
        setParams({}, { replace: true });
        setPage(1);
    };

    const handleDelete = async () => {
        setDeleting(true);
        try {
            await deleteQuestion(toDelete.id);
            setData((list) => list.filter((q) => q.id !== toDelete.id));
            toast.success(`Question #${toDelete.id} was deleted.`);
        } catch (err) {
            toast.error(normalizeError(err).message);
        } finally {
            setDeleting(false);
            setToDelete(null);
        }
    };

    const columns = [
        { key: 'id', header: 'ID', sortable: true, className: 'text-nowrap', render: (q) => `#${q.id}` },
        {
            key: 'text',
            header: 'Question',
            sortable: true,
            render: (q) => (
                <Link to={routePaths.admin.questionDetail(q.id)} className="title-cell__link clamp-2">
                    {q.text}
                </Link>
            ),
        },
        {
            key: 'used_in',
            header: 'Used in',
            render: (q) =>
                assignmentsApi.loading ? (
                    <span className="cell-subtext">Loading…</span>
                ) : assignmentsApi.error ? (
                    <span className="cell-subtext">Unavailable</span>
                ) : (
                    <AssignmentChips assignments={assignmentsOf(q)} partsById={examParts.partsById} />
                ),
        },
        {
            key: 'difficulty',
            header: 'Difficulty',
            sortable: true,
            render: (q) => (q.difficulty ? labelFor(DIFFICULTY, q.difficulty) : <span className="cell-subtext">Not set</span>),
        },
        { key: 'options', header: 'Options', sortable: true, render: (q) => q.options?.length ?? 0 },
        { key: 'is_active', header: 'Status', render: (q) => <ActiveBadge active={q.is_active} /> },
        {
            key: 'actions',
            header: 'Actions',
            hideLabel: true,
            className: 'text-end',
            render: (q) => (
                <div className="row-actions">
                    <Link
                        to={routePaths.admin.questionDetail(q.id)}
                        className="btn btn-sm btn-icon"
                        aria-label={`View question ${q.id}`}
                        title="View"
                    >
                        <FiEye aria-hidden="true" />
                    </Link>
                    <Link
                        to={routePaths.admin.questionEdit(q.id)}
                        className="btn btn-sm btn-icon"
                        aria-label={`Edit question ${q.id}`}
                        title="Edit"
                    >
                        <FiEdit2 aria-hidden="true" />
                    </Link>
                    <button
                        type="button"
                        className="btn btn-sm btn-icon btn-icon--danger"
                        aria-label={`Delete question ${q.id}`}
                        title="Delete"
                        onClick={() => setToDelete(q)}
                    >
                        <FiTrash2 aria-hidden="true" />
                    </button>
                </div>
            ),
        },
    ];

    // Creating from a filtered exam/part pre-attaches the new question to it.
    const createParams = new URLSearchParams();
    if (examination) createParams.set('examination', examination);
    if (part) createParams.set('part', part);
    const createTo = `${routePaths.admin.questionCreate}${createParams.toString() ? `?${createParams}` : ''}`;
    const selectedPart = examPartsSorted.find((p) => String(p.id) === part);

    const createButton = (
        <Link to={createTo} className="btn btn-primary">
            <FiPlus aria-hidden="true" className="me-2" />
            {selectedPart ? `Add question to ${selectedPart.name}` : 'Create Question'}
        </Link>
    );
    const ready = !loading && !error;
    const assignmentsReady = !assignmentsApi.loading && !assignmentsApi.error;

    return (
        <>
            <Breadcrumbs items={[{ label: 'Dashboard', to: routePaths.admin.dashboard }, { label: 'Question Bank' }]} />
            <PageHeader
                title="Question Bank"
                subtitle={
                    selectedExam
                        ? `Questions used in ${selectedExam.title}${selectedPart ? ` › ${selectedPart.name}` : ''}.`
                        : 'Questions are attached to an examination through its parts. Filter by examination to see one exam’s questions.'
                }
                actions={createButton}
            />

            <div className="row g-3 mb-4">
                <div className="col-sm-4">
                    <StatCard icon={FiHelpCircle} label="Total questions" value={ready ? stats.total : null} />
                </div>
                <div className="col-sm-4">
                    <StatCard
                        icon={FiLayers}
                        tone="success"
                        label="Used in an examination"
                        value={ready && assignmentsReady ? stats.assigned : null}
                    />
                </div>
                <div className="col-sm-4">
                    <StatCard
                        icon={FiInbox}
                        tone="neutral"
                        label="Not yet assigned"
                        value={ready && assignmentsReady ? stats.unassigned : null}
                    />
                </div>
            </div>

            <section className="cbt-card" aria-labelledby="question-list-heading">
                <h2 id="question-list-heading" className="visually-hidden">
                    Questions
                </h2>
                <div className="filter-bar" role="search">
                    <div className="filter-bar__search">
                        <SearchInput
                            id="question-search"
                            label="Search questions"
                            placeholder="Search question text or ID…"
                            value={filters.search}
                            onChange={(v) => updateFilter('search', v)}
                        />
                    </div>
                    <div>
                        <label htmlFor="filter-examination" className="visually-hidden">
                            Filter by examination
                        </label>
                        <select
                            id="filter-examination"
                            className="form-select"
                            value={examination}
                            disabled={examParts.loading}
                            onChange={(e) => setUrlFilter({ examination: e.target.value, part: '' })}
                        >
                            <option value="">All examinations</option>
                            {examParts.exams.map((e) => (
                                <option key={e.id} value={String(e.id)}>
                                    {e.title} ({e.year})
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="filter-part" className="visually-hidden">
                            Filter by examination part
                        </label>
                        <select
                            id="filter-part"
                            className="form-select"
                            value={part}
                            disabled={!selectedExam}
                            onChange={(e) => setUrlFilter({ part: e.target.value })}
                        >
                            <option value="">{selectedExam ? 'All parts' : 'Choose an examination first'}</option>
                            {examPartsSorted.map((p) => (
                                <option key={p.id} value={String(p.id)}>
                                    {p.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="filter-assigned" className="visually-hidden">
                            Filter by assignment
                        </label>
                        <select
                            id="filter-assigned"
                            className="form-select"
                            value={assigned}
                            onChange={(e) => setUrlFilter({ assigned: e.target.value })}
                        >
                            <option value="">Assigned and unassigned</option>
                            <option value="yes">Used in an examination</option>
                            <option value="no">Not yet assigned</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="filter-difficulty" className="visually-hidden">
                            Filter by difficulty
                        </label>
                        <select
                            id="filter-difficulty"
                            className="form-select"
                            value={filters.difficulty}
                            onChange={(e) => updateFilter('difficulty', e.target.value)}
                        >
                            <option value="">All difficulties</option>
                            {DIFFICULTY.map((d) => (
                                <option key={d.value} value={d.value}>
                                    {d.label}
                                </option>
                            ))}
                            <option value="NONE">Not set</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="filter-active" className="visually-hidden">
                            Filter by status
                        </label>
                        <select
                            id="filter-active"
                            className="form-select"
                            value={filters.active}
                            onChange={(e) => updateFilter('active', e.target.value)}
                        >
                            <option value="">Active and inactive</option>
                            <option value="true">Active</option>
                            <option value="false">Inactive</option>
                        </select>
                    </div>
                    <button type="button" className="btn btn-outline-secondary" onClick={resetFilters} disabled={!hasFilters}>
                        <FiRotateCcw aria-hidden="true" className="me-2" />
                        Reset
                    </button>
                </div>

                {loading && <LoadingSpinner label="Loading questions…" />}
                {error && <ErrorState error={error} onRetry={reload} title="Could not load questions" />}
                {ready && questions.length === 0 && (
                    <EmptyState
                        icon={FiHelpCircle}
                        title="No questions yet"
                        message="No questions have been added to the question bank yet."
                        action={createButton}
                    />
                )}
                {ready && questions.length > 0 && filtered.length === 0 && (
                    <EmptyState
                        title={selectedPart ? `No questions in ${selectedPart.name} yet` : 'No matching questions'}
                        message={
                            selectedPart
                                ? 'Add a new question to this part, or assign an existing one from its details page.'
                                : 'No questions match the current search or filters.'
                        }
                        action={
                            selectedPart ? (
                                createButton
                            ) : (
                                <button type="button" className="btn btn-outline-primary" onClick={resetFilters}>
                                    Clear filters
                                </button>
                            )
                        }
                    />
                )}
                {ready && filtered.length > 0 && (
                    <>
                        <DataTable
                            caption="Questions"
                            columns={columns}
                            rows={pageRows}
                            rowKey={(q) => q.id}
                            sort={sort}
                            onSortChange={setSort}
                        />
                        <Pagination
                            page={currentPage}
                            pageSize={PAGE_SIZE}
                            total={filtered.length}
                            onPageChange={setPage}
                            itemLabel={filtered.length === 1 ? 'question' : 'questions'}
                        />
                    </>
                )}
            </section>

            <ConfirmDialog
                open={Boolean(toDelete)}
                title="Delete question?"
                message={
                    <p className="mb-0">
                        Question <strong>#{toDelete?.id}</strong> and its options will be permanently deleted. Questions
                        that are assigned to a part or were used in an attempt cannot be deleted.
                    </p>
                }
                confirmLabel="Delete question"
                busy={deleting}
                onConfirm={handleDelete}
                onCancel={() => !deleting && setToDelete(null)}
            />
        </>
    );
}

export default QuestionListPage;
