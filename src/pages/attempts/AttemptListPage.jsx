import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiActivity, FiAlertTriangle, FiCheckCircle, FiEye, FiPlay, FiRefreshCw } from 'react-icons/fi';

import { listAttemptRecords } from '../../api/attempts';
import { listExaminations } from '../../api/examinations';
import Breadcrumbs from '../../components/Breadcrumbs';
import DataTable from '../../components/DataTable';
import EmptyState from '../../components/EmptyState';
import ErrorState from '../../components/ErrorState';
import LoadingSpinner from '../../components/LoadingSpinner';
import PageHeader from '../../components/PageHeader';
import Pagination from '../../components/Pagination';
import SearchInput from '../../components/SearchInput';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import withInstitution from '../../components/withInstitution';
import { ATTEMPT_STATUS } from '../../constants/attempts';
import useApi from '../../hooks/useApi';
import routePaths from '../../routes/routePaths';
import { formatDateTime } from '../../utils/format';

const PAGE_SIZE = 20;

/** Read-only monitoring of examination attempts: progress, violations and outcomes. */
function AttemptListPage({ slug }) {
    const [filters, setFilters] = useState({ examination: '', status: '', search: '' });
    const [page, setPage] = useState(1);

    const exams = useApi(useCallback(() => listExaminations(slug), [slug]));
    const request = useCallback(() => {
        const params = {};
        if (filters.examination) params.examination = filters.examination;
        if (filters.status) params.status = filters.status;
        return listAttemptRecords(slug, params);
    }, [slug, filters.examination, filters.status]);
    const records = useApi(request);

    const rows = useMemo(() => {
        const term = filters.search.trim().toLowerCase();
        return (records.data ?? []).filter(
            (a) =>
                !term ||
                a.candidate.name.toLowerCase().includes(term) ||
                (a.candidate.identifier ?? '').toLowerCase().includes(term),
        );
    }, [records.data, filters.search]);

    const stats = useMemo(() => {
        const list = records.data ?? [];
        const count = (status) => list.filter((a) => a.status === status).length;
        return {
            inProgress: count('IN_PROGRESS'),
            submitted: count('SUBMITTED'),
            expired: count('EXPIRED'),
            terminated: count('TERMINATED'),
        };
    }, [records.data]);

    const update = (name, value) => {
        setFilters((f) => ({ ...f, [name]: value }));
        setPage(1);
    };

    const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
    const currentPage = Math.min(page, pageCount);
    const pageRows = rows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

    const columns = [
        {
            key: 'candidate',
            header: 'Candidate',
            render: (a) => (
                <div>
                    <div className="fw-semibold">{a.candidate.name}</div>
                    <div className="cell-subtext">{a.candidate.identifier || '—'}</div>
                </div>
            ),
        },
        {
            key: 'exam',
            header: 'Examination',
            render: (a) => (
                <div>
                    <div>{a.examination_title}</div>
                    <div className="cell-subtext">
                        Attempt #{a.attempt_number}
                        {a.exam_class ? ` · ${a.exam_class.label}` : ''}
                    </div>
                </div>
            ),
        },
        { key: 'status', header: 'Status', render: (a) => <StatusBadge status={a.status} /> },
        {
            key: 'progress',
            header: 'Answered',
            render: (a) => `${a.answered_count} of ${a.question_count}`,
        },
        {
            key: 'violations',
            header: 'Violations',
            render: (a) => (
                <span className={a.violation_count > 0 ? 'short-warning' : undefined}>
                    {a.violation_count > 0 && <FiAlertTriangle aria-hidden="true" />} {a.violation_count} of {a.max_violations}
                </span>
            ),
        },
        {
            key: 'times',
            header: 'Times',
            render: (a) => (
                <div className="cell-subtext">
                    <div>Started {formatDateTime(a.started_at)}</div>
                    <div>{a.submitted_at ? `Ended ${formatDateTime(a.submitted_at)}` : `Time ends ${formatDateTime(a.expires_at)}`}</div>
                </div>
            ),
        },
        {
            key: 'score',
            header: 'Score',
            render: (a) => (a.percentage != null ? `${a.score} / ${a.total_marks} (${a.percentage}%)` : '—'),
        },
        {
            key: 'actions',
            header: 'Actions',
            hideLabel: true,
            className: 'text-end',
            render: (a) => (
                <Link
                    to={routePaths.admin.attemptDetail(a.id)}
                    className="btn btn-sm btn-icon"
                    aria-label={`View attempt of ${a.candidate.name}`}
                    title="View"
                >
                    <FiEye aria-hidden="true" />
                </Link>
            ),
        },
    ];

    return (
        <>
            <Breadcrumbs items={[{ label: 'Home', to: routePaths.admin.root }, { label: 'Attempts' }]} />
            <PageHeader
                title="Attempts"
                subtitle="Who is sitting, their progress and violations, and how each attempt ended."
                actions={
                    <button type="button" className="btn btn-outline-secondary" onClick={records.reload} disabled={records.loading}>
                        <FiRefreshCw aria-hidden="true" className="me-2" />
                        Refresh
                    </button>
                }
            />

            <div className="row g-3 mb-4">
                <div className="col-sm-6 col-xl-3">
                    <StatCard icon={FiPlay} label="In progress" value={records.data ? stats.inProgress : null} />
                </div>
                <div className="col-sm-6 col-xl-3">
                    <StatCard icon={FiCheckCircle} tone="success" label="Submitted" value={records.data ? stats.submitted : null} />
                </div>
                <div className="col-sm-6 col-xl-3">
                    <StatCard icon={FiActivity} tone="neutral" label="Time ran out" value={records.data ? stats.expired : null} />
                </div>
                <div className="col-sm-6 col-xl-3">
                    <StatCard icon={FiAlertTriangle} tone="neutral" label="Ended for violations" value={records.data ? stats.terminated : null} />
                </div>
            </div>

            <section className="cbt-card" aria-labelledby="attempts-heading">
                <h2 id="attempts-heading" className="visually-hidden">
                    Attempts
                </h2>
                <div className="filter-bar" role="search">
                    <div>
                        <label htmlFor="attempts-exam" className="visually-hidden">
                            Examination
                        </label>
                        <select
                            id="attempts-exam"
                            className="form-select"
                            value={filters.examination}
                            onChange={(e) => update('examination', e.target.value)}
                        >
                            <option value="">All examinations</option>
                            {(exams.data ?? []).map((e) => (
                                <option key={e.id} value={String(e.id)}>
                                    {e.title} ({e.year})
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="attempts-status" className="visually-hidden">
                            Status
                        </label>
                        <select
                            id="attempts-status"
                            className="form-select"
                            value={filters.status}
                            onChange={(e) => update('status', e.target.value)}
                        >
                            <option value="">All statuses</option>
                            {ATTEMPT_STATUS.filter((s) => ['IN_PROGRESS', 'SUBMITTED', 'EXPIRED', 'TERMINATED'].includes(s.value)).map(
                                (s) => (
                                    <option key={s.value} value={s.value}>
                                        {s.label}
                                    </option>
                                ),
                            )}
                        </select>
                    </div>
                    <div className="filter-bar__search">
                        <SearchInput
                            id="attempts-search"
                            label="Search attempts"
                            placeholder="Search by name, file number or email"
                            value={filters.search}
                            onChange={(v) => update('search', v)}
                        />
                    </div>
                </div>

                {records.loading && <LoadingSpinner label="Loading attempts…" />}
                {records.error && <ErrorState error={records.error} onRetry={records.reload} title="Could not load attempts" />}
                {records.data && rows.length === 0 && (
                    <EmptyState icon={FiActivity} title="No attempts" message="No attempts match the filters yet." />
                )}
                {rows.length > 0 && (
                    <>
                        <DataTable caption="Attempts" columns={columns} rows={pageRows} rowKey={(a) => a.id} />
                        <Pagination
                            page={currentPage}
                            pageSize={PAGE_SIZE}
                            total={rows.length}
                            onPageChange={setPage}
                            itemLabel={rows.length === 1 ? 'attempt' : 'attempts'}
                        />
                    </>
                )}
            </section>
        </>
    );
}

export default withInstitution(AttemptListPage, 'Loading attempts…');
