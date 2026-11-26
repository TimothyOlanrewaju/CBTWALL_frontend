import { useCallback, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FiCheckCircle, FiClipboard, FiClock, FiEye, FiPlus, FiRotateCcw, FiXCircle } from 'react-icons/fi';

import { listRegistrations } from '../../api/candidates';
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
import { ELIGIBILITY_DECISION, REGISTRATION_STATUS, candidateName } from '../../constants/candidates';
import useApi from '../../hooks/useApi';
import useSelectedInstitution from '../../hooks/useSelectedInstitution';
import routePaths from '../../routes/routePaths';
import { formatDateTime } from '../../utils/format';
import CandidatesTabs from './CandidatesTabs';

const PAGE_SIZE = 10;
const INITIAL_FILTERS = { search: '', status: '', eligibility: '', examination: '' };

function RegistrationTable({ slug }) {
    const { loading, data, error, reload } = useApi(useCallback(() => listRegistrations(slug), [slug]));
    const registrations = useMemo(() => data ?? [], [data]);
    const [params] = useSearchParams();
    // ?examination=<id> (e.g. from an examination's Eligibility card) preselects the filter.
    const [filters, setFilters] = useState(() => ({
        ...INITIAL_FILTERS,
        examination: params.get('examination') ?? '',
    }));
    const [page, setPage] = useState(1);

    const updateFilter = (name, value) => {
        setFilters((f) => ({ ...f, [name]: value }));
        setPage(1);
    };

    const exams = useMemo(() => {
        const byId = new Map();
        registrations.forEach((r) => byId.set(r.examination, `${r.examination_title} (${r.examination_year})`));
        return [...byId].map(([value, label]) => ({ value: String(value), label }));
    }, [registrations]);

    const count = (status) => registrations.filter((r) => r.status === status).length;

    const filtered = useMemo(() => {
        const term = filters.search.trim().toLowerCase();
        return registrations.filter(
            (r) =>
                (!term ||
                    candidateName(r.candidate).toLowerCase().includes(term) ||
                    (r.candidate?.user?.username ?? '').toLowerCase().includes(term)) &&
                (!filters.status || r.status === filters.status) &&
                (!filters.examination || String(r.examination) === filters.examination) &&
                (!filters.eligibility ||
                    (filters.eligibility === 'NONE'
                        ? !r.latest_eligibility
                        : r.latest_eligibility?.decision === filters.eligibility)),
        );
    }, [registrations, filters]);

    const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const currentPage = Math.min(page, pageCount);
    const pageRows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    const ready = !loading && !error;

    const columns = [
        {
            key: 'candidate',
            header: 'Candidate',
            render: (r) => (
                <div>
                    <Link to={routePaths.admin.registrationDetail(r.id)} className="title-cell__link">
                        {candidateName(r.candidate)}
                    </Link>
                    <div className="cell-subtext">{r.candidate?.candidate_type === 'STAFF' ? 'Staff' : 'External'}</div>
                </div>
            ),
        },
        { key: 'exam', header: 'Examination', render: (r) => `${r.examination_title} (${r.examination_year})` },
        { key: 'status', header: 'Registration', render: (r) => <StatusBadge status={r.status} /> },
        {
            key: 'eligibility',
            header: 'Eligibility',
            render: (r) =>
                r.latest_eligibility ? (
                    <StatusBadge status={r.latest_eligibility.decision} />
                ) : (
                    <span className="cell-subtext">Not evaluated</span>
                ),
        },
        { key: 'registered_at', header: 'Registered', render: (r) => formatDateTime(r.registered_at) },
        {
            key: 'actions',
            header: 'Actions',
            hideLabel: true,
            className: 'text-end',
            render: (r) => (
                <Link
                    to={routePaths.admin.registrationDetail(r.id)}
                    className="btn btn-sm btn-icon"
                    aria-label={`View registration of ${candidateName(r.candidate)}`}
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
                <div className="col-sm-6 col-xl-3">
                    <StatCard icon={FiClipboard} label="Registrations" value={ready ? registrations.length : null} />
                </div>
                <div className="col-sm-6 col-xl-3">
                    <StatCard icon={FiClock} tone="neutral" label="Pending review" value={ready ? count('PENDING_REVIEW') : null} />
                </div>
                <div className="col-sm-6 col-xl-3">
                    <StatCard icon={FiCheckCircle} tone="success" label="Approved" value={ready ? count('APPROVED') : null} />
                </div>
                <div className="col-sm-6 col-xl-3">
                    <StatCard icon={FiXCircle} tone="navy" label="Rejected" value={ready ? count('REJECTED') : null} />
                </div>
            </div>

            <section className="cbt-card">
                <div className="filter-bar" role="search">
                    <div className="filter-bar__search">
                        <SearchInput
                            id="registration-search"
                            label="Search registrations"
                            placeholder="Search candidate name or username…"
                            value={filters.search}
                            onChange={(v) => updateFilter('search', v)}
                        />
                    </div>
                    <div>
                        <label htmlFor="filter-exam" className="visually-hidden">
                            Filter by examination
                        </label>
                        <select
                            id="filter-exam"
                            className="form-select"
                            value={filters.examination}
                            onChange={(e) => updateFilter('examination', e.target.value)}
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
                        <label htmlFor="filter-reg-status" className="visually-hidden">
                            Filter by registration status
                        </label>
                        <select
                            id="filter-reg-status"
                            className="form-select"
                            value={filters.status}
                            onChange={(e) => updateFilter('status', e.target.value)}
                        >
                            <option value="">All registration statuses</option>
                            {REGISTRATION_STATUS.map((s) => (
                                <option key={s.value} value={s.value}>
                                    {s.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="filter-eligibility" className="visually-hidden">
                            Filter by eligibility
                        </label>
                        <select
                            id="filter-eligibility"
                            className="form-select"
                            value={filters.eligibility}
                            onChange={(e) => updateFilter('eligibility', e.target.value)}
                        >
                            <option value="">All eligibility</option>
                            {ELIGIBILITY_DECISION.map((d) => (
                                <option key={d.value} value={d.value}>
                                    {d.label}
                                </option>
                            ))}
                            <option value="NONE">Not evaluated</option>
                        </select>
                    </div>
                    <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={() => setFilters(INITIAL_FILTERS)}
                        disabled={!Object.values(filters).some(Boolean)}
                    >
                        <FiRotateCcw aria-hidden="true" className="me-2" />
                        Reset
                    </button>
                </div>

                {loading && <LoadingSpinner label="Loading registrations…" />}
                {error && <ErrorState error={error} onRetry={reload} title="Could not load registrations" />}
                {ready && registrations.length === 0 && (
                    <EmptyState icon={FiClipboard} title="No registrations" message="No candidates have been registered for this institution's examinations yet." />
                )}
                {ready && registrations.length > 0 && filtered.length === 0 && (
                    <EmptyState title="No matching registrations" message="No registrations match the current search or filters." />
                )}
                {ready && filtered.length > 0 && (
                    <>
                        <DataTable caption="Examination registrations" columns={columns} rows={pageRows} rowKey={(r) => r.id} />
                        <Pagination
                            page={currentPage}
                            pageSize={PAGE_SIZE}
                            total={filtered.length}
                            onPageChange={setPage}
                            itemLabel={filtered.length === 1 ? 'registration' : 'registrations'}
                        />
                    </>
                )}
            </section>
        </>
    );
}

function RegistrationListPage() {
    const selection = useSelectedInstitution();
    return (
        <>
            <Breadcrumbs
                items={[
                    { label: 'Dashboard', to: routePaths.admin.dashboard },
                    { label: 'Candidates', to: routePaths.admin.candidates },
                    { label: 'Examination registrations' },
                ]}
            />
            <PageHeader
                title="Candidates"
                subtitle="Staff are registered automatically from StaffWall by eligibility. Review registrations, record overrides, and register external candidates."
                actions={
                    <>
                        <InstitutionSelect selection={selection} />
                        <Link to={routePaths.admin.registrationCreate} className="btn btn-primary">
                            <FiPlus aria-hidden="true" className="me-2" />
                            Register external candidate
                        </Link>
                    </>
                }
            />
            <CandidatesTabs />
            <InstitutionGate selection={selection}>{(slug) => <RegistrationTable key={slug} slug={slug} />}</InstitutionGate>
        </>
    );
}

export default RegistrationListPage;
