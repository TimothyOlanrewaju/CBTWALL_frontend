import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiBriefcase, FiEye, FiGlobe, FiRotateCcw, FiUserPlus, FiUsers } from 'react-icons/fi';

import { listCandidates } from '../../api/candidates';
import { can } from '../../auth/access';
import useAuth from '../../auth/useAuth';
import ActiveBadge from '../../components/ActiveBadge';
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
import { CANDIDATE_TYPE, candidateName } from '../../constants/candidates';
import { labelFor } from '../../constants/examinations';
import useApi from '../../hooks/useApi';
import useSelectedInstitution from '../../hooks/useSelectedInstitution';
import routePaths from '../../routes/routePaths';
import CandidatesTabs from './CandidatesTabs';

const PAGE_SIZE = 10;
const INITIAL_FILTERS = { search: '', type: '' };

function identityText(c) {
    if (c.candidate_type === 'EXTERNAL') return c.external_profile?.email || '—';
    const numbers = (c.staff_identities ?? []).map((s) => `${s.institution_code} · ${s.file_number}`);
    return numbers.join(', ') || '—';
}

function CandidateTable({ slug }) {
    const { loading, data, error, reload } = useApi(useCallback(() => listCandidates(slug), [slug]));
    const candidates = useMemo(() => data ?? [], [data]);
    const [filters, setFilters] = useState(INITIAL_FILTERS);
    const [sort, setSort] = useState(null);
    const [page, setPage] = useState(1);

    const updateFilter = (name, value) => {
        setFilters((f) => ({ ...f, [name]: value }));
        setPage(1);
    };

    const filtered = useMemo(() => {
        const term = filters.search.trim().toLowerCase();
        const rows = candidates.filter(
            (c) =>
                (!term ||
                    candidateName(c).toLowerCase().includes(term) ||
                    (c.user?.username ?? '').toLowerCase().includes(term) ||
                    identityText(c).toLowerCase().includes(term)) &&
                (!filters.type || c.candidate_type === filters.type),
        );
        if (!sort) return rows;
        const dir = sort.direction === 'asc' ? 1 : -1;
        const value = sort.key === 'name' ? (c) => candidateName(c).toLowerCase() : (c) => c.candidate_type;
        return [...rows].sort((a, b) => (value(a) > value(b) ? dir : value(a) < value(b) ? -dir : 0));
    }, [candidates, filters, sort]);

    const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const currentPage = Math.min(page, pageCount);
    const pageRows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    const ready = !loading && !error;

    const columns = [
        {
            key: 'name',
            header: 'Candidate',
            sortable: true,
            render: (c) => (
                <div>
                    <Link to={routePaths.admin.candidateDetail(c.id)} className="title-cell__link">
                        {candidateName(c)}
                    </Link>
                    {c.user?.username && <div className="cell-subtext">{c.user.username}</div>}
                </div>
            ),
        },
        { key: 'type', header: 'Type', sortable: true, render: (c) => labelFor(CANDIDATE_TYPE, c.candidate_type) },
        { key: 'identity', header: 'Identity', render: identityText },
        { key: 'is_active', header: 'Status', render: (c) => <ActiveBadge active={c.is_active} /> },
        {
            key: 'actions',
            header: 'Actions',
            hideLabel: true,
            className: 'text-end',
            render: (c) => (
                <Link
                    to={routePaths.admin.candidateDetail(c.id)}
                    className="btn btn-sm btn-icon"
                    aria-label={`View ${candidateName(c)}`}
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
                    <StatCard icon={FiUsers} label="Candidates" value={ready ? candidates.length : null} />
                </div>
                <div className="col-sm-4">
                    <StatCard
                        icon={FiBriefcase}
                        tone="navy"
                        label="Staff"
                        value={ready ? candidates.filter((c) => c.candidate_type === 'STAFF').length : null}
                    />
                </div>
                <div className="col-sm-4">
                    <StatCard
                        icon={FiGlobe}
                        tone="neutral"
                        label="External"
                        value={ready ? candidates.filter((c) => c.candidate_type === 'EXTERNAL').length : null}
                    />
                </div>
            </div>

            <section className="cbt-card">
                <div className="filter-bar" role="search">
                    <div className="filter-bar__search">
                        <SearchInput
                            id="candidate-search"
                            label="Search candidates"
                            placeholder="Search name, username, email or file number…"
                            value={filters.search}
                            onChange={(v) => updateFilter('search', v)}
                        />
                    </div>
                    <div>
                        <label htmlFor="filter-type" className="visually-hidden">
                            Filter by candidate type
                        </label>
                        <select
                            id="filter-type"
                            className="form-select"
                            value={filters.type}
                            onChange={(e) => updateFilter('type', e.target.value)}
                        >
                            <option value="">All candidate types</option>
                            {CANDIDATE_TYPE.map((t) => (
                                <option key={t.value} value={t.value}>
                                    {t.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={() => setFilters(INITIAL_FILTERS)}
                        disabled={!filters.search && !filters.type}
                    >
                        <FiRotateCcw aria-hidden="true" className="me-2" />
                        Reset
                    </button>
                </div>

                {loading && <LoadingSpinner label="Loading candidates…" />}
                {error && <ErrorState error={error} onRetry={reload} title="Could not load candidates" />}
                {ready && candidates.length === 0 && (
                    <EmptyState
                        icon={FiUsers}
                        title="No candidates"
                        message="No candidates are linked to this institution yet. Candidates are set up by an administrator in Django admin (Candidates)."
                    />
                )}
                {ready && candidates.length > 0 && filtered.length === 0 && (
                    <EmptyState title="No matching candidates" message="No candidates match the current search or filters." />
                )}
                {ready && filtered.length > 0 && (
                    <>
                        <DataTable
                            caption="Candidates"
                            columns={columns}
                            rows={pageRows}
                            rowKey={(c) => c.id}
                            sort={sort}
                            onSortChange={setSort}
                        />
                        <Pagination
                            page={currentPage}
                            pageSize={PAGE_SIZE}
                            total={filtered.length}
                            onPageChange={setPage}
                            itemLabel={filtered.length === 1 ? 'candidate' : 'candidates'}
                        />
                    </>
                )}
            </section>
        </>
    );
}

function CandidateListPage() {
    const selection = useSelectedInstitution();
    const { user } = useAuth();
    return (
        <>
            <Breadcrumbs items={[{ label: 'Home', to: routePaths.admin.root }, { label: 'Candidates' }]} />
            <PageHeader
                title="Candidates"
                subtitle="Staff and external candidates, their examination registrations, approval and eligibility."
                actions={
                    can(user, selection.slug, 'candidates.add_candidate') ? (
                        <Link to={routePaths.admin.externalCandidateCreate} className="btn btn-primary">
                            <FiUserPlus aria-hidden="true" className="me-2" />
                            New external candidate
                        </Link>
                    ) : null
                }
            />
            <CandidatesTabs />
            <InstitutionGate selection={selection} loadingLabel="Loading candidates…">{(slug) => <CandidateTable key={slug} slug={slug} />}</InstitutionGate>
        </>
    );
}

export default CandidateListPage;
