import { useCallback, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FiAward, FiBarChart2, FiCheckCircle, FiPercent, FiRefreshCw, FiRotateCcw, FiXCircle } from 'react-icons/fi';

import { listResults } from '../../api/results';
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
import useApi from '../../hooks/useApi';
import useSelectedInstitution from '../../hooks/useSelectedInstitution';
import routePaths from '../../routes/routePaths';
import { formatDateTime } from '../../utils/format';

const PAGE_SIZE = 15;

const OUTCOMES = [
    { value: 'PASS', label: 'Passed' },
    { value: 'FAIL', label: 'Failed' },
];

/** How the attempt ended, from the backend attempt status. */
const ENDED = { SUBMITTED: 'Submitted', EXPIRED: 'Time expired' };

function ResultTable({ slug }) {
    const [params, setParams] = useSearchParams();
    const { loading, data, error, reload } = useApi(useCallback(() => listResults(slug), [slug]));
    const results = useMemo(() => data ?? [], [data]);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const examination = params.get('examination') ?? '';
    const outcome = params.get('outcome') ?? '';

    const setParam = (name, value) => {
        const next = new URLSearchParams(params);
        if (value) next.set(name, value);
        else next.delete(name);
        setParams(next, { replace: true });
        setPage(1);
    };

    const exams = useMemo(() => {
        const byId = new Map();
        results.forEach((r) => byId.set(r.examination_id, `${r.examination_title} (${r.examination_year})`));
        return [...byId].map(([value, label]) => ({ value: String(value), label }));
    }, [results]);

    // Stat cards follow the examination filter, so they describe one exam when one is chosen.
    const inScope = useMemo(
        () => results.filter((r) => !examination || String(r.examination_id) === examination),
        [results, examination],
    );
    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        return inScope.filter(
            (r) => (!term || r.candidate_name.toLowerCase().includes(term)) && (!outcome || r.outcome === outcome),
        );
    }, [inScope, search, outcome]);

    const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const currentPage = Math.min(page, pageCount);
    const pageRows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    const ready = !loading && !error;
    const passed = inScope.filter((r) => r.outcome === 'PASS').length;
    const failed = inScope.filter((r) => r.outcome === 'FAIL').length;
    const passRate = inScope.length ? `${Math.round((passed / inScope.length) * 100)}%` : '—';

    const columns = [
        {
            key: 'candidate',
            header: 'Candidate',
            render: (r) => (
                <div>
                    <Link to={routePaths.admin.attemptDetail(r.attempt)} className="title-cell__link">
                        {r.candidate_name}
                    </Link>
                    <div className="cell-subtext">{r.candidate_type === 'STAFF' ? 'Staff' : 'External'}</div>
                </div>
            ),
        },
        {
            key: 'exam',
            header: 'Examination',
            render: (r) => (
                <div>
                    {r.examination_title}
                    <div className="cell-subtext">
                        {r.examination_year} · attempt #{r.attempt_number}
                    </div>
                </div>
            ),
        },
        {
            key: 'score',
            header: 'Score',
            render: (r) => (
                <span className="text-nowrap">
                    {r.score} / {r.total_marks}
                </span>
            ),
        },
        {
            key: 'percentage',
            header: 'Percentage',
            render: (r) => (
                <div>
                    <span className="fw-semibold">{r.percentage}%</span>
                    <div className="cell-subtext">Pass mark {r.pass_mark}%</div>
                </div>
            ),
        },
        { key: 'outcome', header: 'Outcome', render: (r) => <StatusBadge status={r.outcome} /> },
        {
            key: 'ended',
            header: 'Ended by',
            render: (r) => ENDED[r.attempt_status] ?? r.attempt_status,
        },
        { key: 'generated', header: 'Result recorded', render: (r) => formatDateTime(r.generated_at) },
    ];

    return (
        <>
            <div className="row g-3 mb-4">
                <div className="col-sm-6 col-xl-3">
                    <StatCard icon={FiBarChart2} label="Results" value={ready ? inScope.length : null} />
                </div>
                <div className="col-sm-6 col-xl-3">
                    <StatCard icon={FiCheckCircle} tone="success" label="Passed" value={ready ? passed : null} />
                </div>
                <div className="col-sm-6 col-xl-3">
                    <StatCard icon={FiXCircle} tone="neutral" label="Failed" value={ready ? failed : null} />
                </div>
                <div className="col-sm-6 col-xl-3">
                    <StatCard icon={FiPercent} tone="navy" label="Pass rate" value={ready ? passRate : null} />
                </div>
            </div>

            <section className="cbt-card">
                <div className="filter-bar" role="search">
                    <div className="filter-bar__search">
                        <SearchInput
                            id="result-search"
                            label="Search results by candidate"
                            placeholder="Search candidate name…"
                            value={search}
                            onChange={(v) => {
                                setSearch(v);
                                setPage(1);
                            }}
                        />
                    </div>
                    <div>
                        <label htmlFor="filter-result-exam" className="visually-hidden">
                            Filter by examination
                        </label>
                        <select
                            id="filter-result-exam"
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
                        <label htmlFor="filter-result-outcome" className="visually-hidden">
                            Filter by outcome
                        </label>
                        <select
                            id="filter-result-outcome"
                            className="form-select"
                            value={outcome}
                            onChange={(e) => setParam('outcome', e.target.value)}
                        >
                            <option value="">All outcomes</option>
                            {OUTCOMES.map((o) => (
                                <option key={o.value} value={o.value}>
                                    {o.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <button
                        type="button"
                        className="btn btn-outline-secondary"
                        disabled={!search && !examination && !outcome}
                        onClick={() => {
                            setSearch('');
                            setParams({}, { replace: true });
                        }}
                    >
                        <FiRotateCcw aria-hidden="true" className="me-2" />
                        Reset
                    </button>
                    <button type="button" className="btn btn-outline-primary" onClick={reload} disabled={loading}>
                        <FiRefreshCw aria-hidden="true" className="me-2" />
                        Refresh
                    </button>
                </div>

                {loading && <LoadingSpinner label="Loading results…" />}
                {error && <ErrorState error={error} onRetry={reload} title="Could not load results" />}
                {ready && results.length === 0 && (
                    <EmptyState
                        icon={FiAward}
                        title="No results yet"
                        message="A result is recorded automatically each time a candidate submits an examination or their time runs out."
                    />
                )}
                {ready && results.length > 0 && filtered.length === 0 && (
                    <EmptyState title="No matching results" message="No results match the current search or filters." />
                )}
                {ready && filtered.length > 0 && (
                    <>
                        <DataTable caption="Examination results" columns={columns} rows={pageRows} rowKey={(r) => r.id} />
                        <Pagination
                            page={currentPage}
                            pageSize={PAGE_SIZE}
                            total={filtered.length}
                            onPageChange={setPage}
                            itemLabel={filtered.length === 1 ? 'result' : 'results'}
                        />
                    </>
                )}
                <p className="card-note">
                    Results are visible to administrators only. Candidates are not shown their score or outcome.
                </p>
            </section>
        </>
    );
}

function ResultListPage() {
    const selection = useSelectedInstitution();
    return (
        <>
            <Breadcrumbs items={[{ label: 'Dashboard', to: routePaths.admin.dashboard }, { label: 'Results' }]} />
            <PageHeader
                title="Results"
                subtitle="Every submitted examination, scored against its pass mark."
                actions={<InstitutionSelect selection={selection} />}
            />
            <InstitutionGate selection={selection}>{(slug) => <ResultTable key={slug} slug={slug} />}</InstitutionGate>
        </>
    );
}

export default ResultListPage;
