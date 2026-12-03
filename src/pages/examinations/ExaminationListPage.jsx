import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiCalendar, FiEdit2, FiEdit3, FiEye, FiPlay, FiPlus, FiRotateCcw, FiSend } from 'react-icons/fi';

import { listExaminations } from '../../api/examinations';
import { can } from '../../auth/access';
import useAuth from '../../auth/useAuth';
import Breadcrumbs from '../../components/Breadcrumbs';
import DataTable from '../../components/DataTable';
import EmptyState from '../../components/EmptyState';
import ErrorState from '../../components/ErrorState';
import InstitutionGate from '../../components/InstitutionGate';
import LoadingSpinner from '../../components/LoadingSpinner';
import PageHeader from '../../components/PageHeader';
import Pagination from '../../components/Pagination';
import SearchInput from '../../components/SearchInput';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import { EXAM_STATUS, EXAM_TYPE, SELECTION_MODE, labelFor } from '../../constants/examinations';
import useApi from '../../hooks/useApi';
import useSelectedInstitution from '../../hooks/useSelectedInstitution';
import routePaths from '../../routes/routePaths';
import { formatDateTime, formatMinutes } from '../../utils/format';

import './examinations.css';

const PAGE_SIZE = 10;
const INITIAL_FILTERS = { search: '', type: '', status: '', year: '', selection: '' };

// The list endpoint is not paginated and returns every examination, so
// filtering, sorting and paging happen client-side and the counts are exact.
const SORT_VALUES = {
    title: (e) => e.title.toLowerCase(),
    type: (e) => labelFor(EXAM_TYPE, e.exam_type),
    year: (e) => e.year,
    schedule: (e) => (e.scheduled_start ? new Date(e.scheduled_start).getTime() : Number.POSITIVE_INFINITY),
    duration: (e) => e.duration_minutes,
    parts: (e) => e.parts?.length ?? 0,
    status: (e) => EXAM_STATUS.findIndex((s) => s.value === e.status),
};

function ExaminationList({ slug }) {
    const { user } = useAuth();
    const allowed = (permission) => can(user, slug, permission);
    const { loading, data, error, reload } = useApi(useCallback(() => listExaminations(slug), [slug]));
    const exams = useMemo(() => data ?? [], [data]);

    const [filters, setFilters] = useState(INITIAL_FILTERS);
    const [sort, setSort] = useState(null);
    const [page, setPage] = useState(1);

    const updateFilter = (name, value) => {
        setFilters((f) => ({ ...f, [name]: value }));
        setPage(1);
    };

    const years = useMemo(() => [...new Set(exams.map((e) => e.year))].sort((a, b) => b - a), [exams]);

    const stats = useMemo(() => {
        const count = (status) => exams.filter((e) => e.status === status).length;
        return { total: exams.length, draft: count('DRAFT'), published: count('PUBLISHED'), open: count('OPEN') };
    }, [exams]);

    const filtered = useMemo(() => {
        const term = filters.search.trim().toLowerCase();
        const rows = exams.filter(
            (e) =>
                (!term || e.title.toLowerCase().includes(term) || (e.description || '').toLowerCase().includes(term)) &&
                (!filters.type || e.exam_type === filters.type) &&
                (!filters.status || e.status === filters.status) &&
                (!filters.year || String(e.year) === filters.year) &&
                (!filters.selection || e.question_selection_mode === filters.selection),
        );
        if (!sort) return rows;
        const value = SORT_VALUES[sort.key];
        const dir = sort.direction === 'asc' ? 1 : -1;
        return [...rows].sort((a, b) => (value(a) > value(b) ? dir : value(a) < value(b) ? -dir : 0));
    }, [exams, filters, sort]);

    const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const currentPage = Math.min(page, pageCount);
    const pageRows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    const hasFilters = Object.values(filters).some(Boolean);

    const columns = [
        {
            key: 'index',
            header: '#',
            className: 'text-nowrap',
            render: (_, i) => (currentPage - 1) * PAGE_SIZE + i + 1,
        },
        {
            key: 'title',
            header: 'Examination',
            sortable: true,
            render: (e) => (
                <div className="exam-title-cell">
                    <Link to={routePaths.admin.examinationDetail(e.id)} className="title-cell__link">
                        {e.title}
                    </Link>
                    {e.description && <div className="cell-subtext exam-title-cell__desc">{e.description}</div>}
                </div>
            ),
        },
        {
            key: 'type',
            header: 'Type',
            sortable: true,
            render: (e) => labelFor(EXAM_TYPE, e.exam_type),
        },
        { key: 'year', header: 'Year', sortable: true },
        {
            key: 'schedule',
            header: 'Schedule',
            sortable: true,
            render: (e) =>
                e.scheduled_start || e.scheduled_end ? (
                    <div className="schedule-cell">
                        <span>
                            <span className="visually-hidden">Starts </span>
                            {formatDateTime(e.scheduled_start) || 'No start set'}
                        </span>
                        <span className="cell-subtext">
                            <span className="visually-hidden">Ends </span>
                            to {formatDateTime(e.scheduled_end) || 'no end set'}
                        </span>
                    </div>
                ) : (
                    <span className="cell-subtext">Not scheduled</span>
                ),
        },
        {
            key: 'duration',
            header: 'Duration',
            sortable: true,
            className: 'text-nowrap',
            render: (e) => formatMinutes(e.duration_minutes),
        },
        { key: 'parts', header: 'Parts', sortable: true, render: (e) => e.parts?.length ?? 0 },
        { key: 'status', header: 'Status', sortable: true, render: (e) => <StatusBadge status={e.status} /> },
        {
            key: 'actions',
            header: 'Actions',
            hideLabel: true,
            className: 'text-end',
            render: (e) => (
                <div className="row-actions">
                    <Link
                        to={routePaths.admin.examinationDetail(e.id)}
                        className="btn btn-sm btn-icon"
                        aria-label={`View ${e.title}`}
                        title="View"
                    >
                        <FiEye aria-hidden="true" />
                    </Link>
                    {allowed('examinations.change_examination') && (
                        <Link
                            to={routePaths.admin.examinationEdit(e.id)}
                            className="btn btn-sm btn-icon"
                            aria-label={`Edit ${e.title}`}
                            title="Edit"
                        >
                            <FiEdit2 aria-hidden="true" />
                        </Link>
                    )}
                </div>
            ),
        },
    ];

    const createButton = allowed('examinations.add_examination') ? (
        <Link to={routePaths.admin.examinationCreate} className="btn btn-primary">
            <FiPlus aria-hidden="true" className="me-2" />
            Create Examination
        </Link>
    ) : null;

    const ready = !loading && !error;

    return (
        <>
            <PageHeader
                title="Examination Management"
                subtitle="Create, configure and manage examinations."
                actions={createButton}
            />

            <div className="row g-3 mb-4" aria-label="Examination summary">
                <div className="col-sm-6 col-xl-3">
                    <StatCard icon={FiCalendar} label="Total examinations" value={ready ? stats.total : null} />
                </div>
                <div className="col-sm-6 col-xl-3">
                    <StatCard icon={FiEdit3} tone="neutral" label="Draft" value={ready ? stats.draft : null} />
                </div>
                <div className="col-sm-6 col-xl-3">
                    <StatCard icon={FiSend} label="Published" value={ready ? stats.published : null} />
                </div>
                <div className="col-sm-6 col-xl-3">
                    <StatCard icon={FiPlay} tone="success" label="Open" value={ready ? stats.open : null} />
                </div>
            </div>

            <section className="cbt-card" aria-labelledby="exam-list-heading">
                <h2 id="exam-list-heading" className="visually-hidden">
                    Examinations
                </h2>

                <div className="filter-bar" role="search">
                    <div className="filter-bar__search">
                        <SearchInput
                            id="exam-search"
                            label="Search examinations"
                            placeholder="Search by title or description…"
                            value={filters.search}
                            onChange={(v) => updateFilter('search', v)}
                        />
                    </div>
                    <div>
                        <label htmlFor="filter-type" className="visually-hidden">
                            Filter by examination type
                        </label>
                        <select
                            id="filter-type"
                            className="form-select"
                            value={filters.type}
                            onChange={(e) => updateFilter('type', e.target.value)}
                        >
                            <option value="">All types</option>
                            {EXAM_TYPE.map((t) => (
                                <option key={t.value} value={t.value}>
                                    {t.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="filter-status" className="visually-hidden">
                            Filter by status
                        </label>
                        <select
                            id="filter-status"
                            className="form-select"
                            value={filters.status}
                            onChange={(e) => updateFilter('status', e.target.value)}
                        >
                            <option value="">All statuses</option>
                            {EXAM_STATUS.map((s) => (
                                <option key={s.value} value={s.value}>
                                    {s.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="filter-year" className="visually-hidden">
                            Filter by year
                        </label>
                        <select
                            id="filter-year"
                            className="form-select"
                            value={filters.year}
                            onChange={(e) => updateFilter('year', e.target.value)}
                        >
                            <option value="">All years</option>
                            {years.map((y) => (
                                <option key={y} value={String(y)}>
                                    {y}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="filter-selection" className="visually-hidden">
                            Filter by question selection mode
                        </label>
                        <select
                            id="filter-selection"
                            className="form-select"
                            value={filters.selection}
                            onChange={(e) => updateFilter('selection', e.target.value)}
                        >
                            <option value="">All selection modes</option>
                            {SELECTION_MODE.map((s) => (
                                <option key={s.value} value={s.value}>
                                    {s.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <button
                        type="button"
                        className="btn btn-outline-secondary filter-bar__reset"
                        onClick={() => {
                            setFilters(INITIAL_FILTERS);
                            setPage(1);
                        }}
                        disabled={!hasFilters}
                    >
                        <FiRotateCcw aria-hidden="true" className="me-2" />
                        Reset
                    </button>
                </div>

                {loading && <LoadingSpinner label="Loading examinations…" />}

                {error && <ErrorState error={error} onRetry={reload} title="Could not load examinations" />}

                {ready && exams.length === 0 && (
                    <EmptyState
                        icon={FiCalendar}
                        title="No examinations yet"
                        message="No examinations have been created yet."
                        action={createButton}
                    />
                )}

                {ready && exams.length > 0 && filtered.length === 0 && (
                    <EmptyState
                        title="No matching examinations"
                        message="No examinations match the current search or filters."
                        action={
                            <button
                                type="button"
                                className="btn btn-outline-primary"
                                onClick={() => setFilters(INITIAL_FILTERS)}
                            >
                                Clear filters
                            </button>
                        }
                    />
                )}

                {ready && filtered.length > 0 && (
                    <>
                        <DataTable
                            caption="Examinations"
                            columns={columns}
                            rows={pageRows}
                            rowKey={(e) => e.id}
                            sort={sort}
                            onSortChange={setSort}
                        />
                        <Pagination
                            page={currentPage}
                            pageSize={PAGE_SIZE}
                            total={filtered.length}
                            onPageChange={setPage}
                            itemLabel={filtered.length === 1 ? 'examination' : 'examinations'}
                        />
                    </>
                )}
            </section>
        </>
    );
}

function ExaminationListPage() {
    const selection = useSelectedInstitution();
    return (
        <>
            <Breadcrumbs items={[{ label: 'Home', to: routePaths.admin.root }, { label: 'Examinations' }]} />
            <InstitutionGate selection={selection} loadingLabel="Loading examinations…">
                {(slug) => <ExaminationList key={slug} slug={slug} />}
            </InstitutionGate>
        </>
    );
}

export default ExaminationListPage;
