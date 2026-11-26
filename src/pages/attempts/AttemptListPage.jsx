import { useCallback, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FiActivity, FiCheckCircle, FiEye, FiPlayCircle, FiRotateCcw } from 'react-icons/fi';

import { listAttemptRecords } from '../../api/attempts';
import Breadcrumbs from '../../components/Breadcrumbs';
import DataTable from '../../components/DataTable';
import EmptyState from '../../components/EmptyState';
import ErrorState from '../../components/ErrorState';
import InstitutionGate from '../../components/InstitutionGate';
import InstitutionSelect from '../../components/InstitutionSelect';
import LoadingSpinner from '../../components/LoadingSpinner';
import PageHeader from '../../components/PageHeader';
import Pagination from '../../components/Pagination';
import SearchInput from '../../components/SearchInput';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import { ATTEMPT_STATUS } from '../../constants/attempts';
import useApi from '../../hooks/useApi';
import useSelectedInstitution from '../../hooks/useSelectedInstitution';
import routePaths from '../../routes/routePaths';
import { formatDateTime } from '../../utils/format';

const PAGE_SIZE = 10;

function AttemptTable({ slug }) {
    const [params, setParams] = useSearchParams();
    const { loading, data, error, reload } = useApi(useCallback(() => listAttemptRecords(slug), [slug]));
    const attempts = useMemo(() => data ?? [], [data]);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const examination = params.get('examination') ?? '';
    const status = params.get('status') ?? '';

    const setParam = (name, value) => {
        const next = new URLSearchParams(params);
        if (value) next.set(name, value);
        else next.delete(name);
        setParams(next, { replace: true });
        setPage(1);
    };

    const exams = useMemo(() => {
        const byId = new Map();
        attempts.forEach((a) => byId.set(a.examination_id, a.examination_title));
        return [...byId].map(([value, label]) => ({ value: String(value), label }));
    }, [attempts]);

    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        return attempts.filter(
            (a) =>
                (!term || a.candidate_name.toLowerCase().includes(term)) &&
                (!examination || String(a.examination_id) === examination) &&
                (!status || a.status === status),
        );
    }, [attempts, search, examination, status]);

    const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const currentPage = Math.min(page, pageCount);
    const pageRows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    const ready = !loading && !error;
    const finished = attempts.filter((a) => ['SUBMITTED', 'COMPLETED', 'EXPIRED'].includes(a.status)).length;

    const columns = [
        {
            key: 'candidate',
            header: 'Candidate',
            render: (a) => (
                <div>
                    <Link to={routePaths.admin.attemptDetail(a.id)} className="title-cell__link">
                        {a.candidate_name}
                    </Link>
                    <div className="cell-subtext">{a.candidate_type === 'STAFF' ? 'Staff' : 'External'}</div>
                </div>
            ),
        },
        { key: 'exam', header: 'Examination', render: (a) => a.examination_title },
        { key: 'attempt', header: 'Attempt', render: (a) => `#${a.attempt_number}` },
        { key: 'status', header: 'Status', render: (a) => <StatusBadge status={a.status} /> },
        { key: 'started', header: 'Started', render: (a) => formatDateTime(a.started_at) },
        {
            key: 'submitted',
            header: 'Submitted',
            render: (a) => (a.submitted_at ? formatDateTime(a.submitted_at) : <span className="cell-subtext">—</span>),
        },
        { key: 'violations', header: 'Violations', render: (a) => a.violation_count },
        {
            key: 'actions',
            header: 'Actions',
            hideLabel: true,
            className: 'text-end',
            render: (a) => (
                <Link
                    to={routePaths.admin.attemptDetail(a.id)}
                    className="btn btn-sm btn-icon"
                    aria-label={`View attempt of ${a.candidate_name}`}
                    title="View"
                >
                    <FiEye aria-hidden="true" />
                </Link>
            ),
        },
    ];

    return (
        <>
            <div className="row g-3 mb-4">
                <div className="col-sm-4">
                    <StatCard icon={FiActivity} label="Attempts" value={ready ? attempts.length : null} />
                </div>
                <div className="col-sm-4">
                    <StatCard
                        icon={FiPlayCircle}
                        label="In progress"
                        value={ready ? attempts.filter((a) => a.status === 'IN_PROGRESS').length : null}
                    />
                </div>
                <div className="col-sm-4">
                    <StatCard icon={FiCheckCircle} tone="success" label="Finished" value={ready ? finished : null} />
                </div>
            </div>

            <section className="cbt-card">
                <div className="filter-bar" role="search">
                    <div className="filter-bar__search">
                        <SearchInput
                            id="attempt-search"
                            label="Search attempts by candidate"
                            placeholder="Search candidate name…"
                            value={search}
                            onChange={(v) => {
                                setSearch(v);
                                setPage(1);
                            }}
                        />
                    </div>
                    <div>
                        <label htmlFor="filter-attempt-exam" className="visually-hidden">
                            Filter by examination
                        </label>
                        <select
                            id="filter-attempt-exam"
                            className="form-select"
                            value={examination}
                            onChange={(e) => setParam('examination', e.target.value)}
                        >
                            <option value="">All examinations</option>
                            {exams.map((e) => (
                                <option key={e.value} value={e.value}>
                                    {e.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="filter-attempt-status" className="visually-hidden">
                            Filter by status
                        </label>
                        <select
                            id="filter-attempt-status"
                            className="form-select"
                            value={status}
                            onChange={(e) => setParam('status', e.target.value)}
                        >
                            <option value="">All statuses</option>
                            {ATTEMPT_STATUS.map((s) => (
                                <option key={s.value} value={s.value}>
                                    {s.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <button
                        type="button"
                        className="btn btn-outline-secondary"
                        disabled={!search && !examination && !status}
                        onClick={() => {
                            setSearch('');
                            setParams({}, { replace: true });
                        }}
                    >
                        <FiRotateCcw aria-hidden="true" className="me-2" />
                        Reset
                    </button>
                </div>

                {loading && <LoadingSpinner label="Loading attempts…" />}
                {error && <ErrorState error={error} onRetry={reload} title="Could not load attempts" />}
                {ready && attempts.length === 0 && (
                    <EmptyState icon={FiActivity} title="No attempts yet" message="No candidate has started an examination in this institution yet." />
                )}
                {ready && attempts.length > 0 && filtered.length === 0 && (
                    <EmptyState title="No matching attempts" message="No attempts match the current search or filters." />
                )}
                {ready && filtered.length > 0 && (
                    <>
                        <DataTable caption="Examination attempts" columns={columns} rows={pageRows} rowKey={(a) => a.id} />
                        <Pagination
                            page={currentPage}
                            pageSize={PAGE_SIZE}
                            total={filtered.length}
                            onPageChange={setPage}
                            itemLabel={filtered.length === 1 ? 'attempt' : 'attempts'}
                        />
                    </>
                )}
            </section>
        </>
    );
}

function AttemptListPage() {
    const selection = useSelectedInstitution();
    return (
        <>
            <Breadcrumbs items={[{ label: 'Dashboard', to: routePaths.admin.dashboard }, { label: 'Attempts' }]} />
            <PageHeader
                title="Examination Attempts"
                subtitle="Attempt records as recorded by the attempt engine. Records are read-only."
                actions={<InstitutionSelect selection={selection} />}
            />
            <InstitutionGate selection={selection}>{(slug) => <AttemptTable key={slug} slug={slug} />}</InstitutionGate>
        </>
    );
}

export default AttemptListPage;
