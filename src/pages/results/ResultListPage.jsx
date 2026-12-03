import { useCallback, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FiAward, FiBarChart2, FiCheckCircle, FiDownload, FiXCircle } from 'react-icons/fi';

import { normalizeError } from '../../api/client';
import { listExaminations } from '../../api/examinations';
import { downloadResultSheet, listResults } from '../../api/results';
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
import useToast from '../../components/toast/useToast';
import withInstitution from '../../components/withInstitution';
import useApi from '../../hooks/useApi';
import routePaths from '../../routes/routePaths';
import { formatDateTime } from '../../utils/format';

const PAGE_SIZE = 20;

/**
 * Results appear here as soon as each attempt ends (no publication step).
 * Anyone with admin-area access can view them and download an examination's
 * PDF result sheet; pass or fail is shown here, never to candidates.
 */
function ResultListPage({ slug }) {
    const toast = useToast();
    const [params, setParams] = useSearchParams();
    const examination = params.get('examination') ?? '';
    const [search, setSearch] = useState('');
    const [outcome, setOutcome] = useState('');
    const [page, setPage] = useState(1);
    const [downloading, setDownloading] = useState(false);

    const exams = useApi(useCallback(() => listExaminations(slug), [slug]));
    const results = useApi(
        useCallback(() => listResults(slug, examination ? { examination } : {}), [slug, examination]),
    );

    const rows = useMemo(() => {
        const term = search.trim().toLowerCase();
        return (results.data ?? []).filter(
            (r) =>
                (!outcome || r.outcome === outcome) &&
                (!term ||
                    r.candidate.name.toLowerCase().includes(term) ||
                    (r.candidate.identifier ?? '').toLowerCase().includes(term)),
        );
    }, [results.data, search, outcome]);

    const stats = useMemo(() => {
        const list = results.data ?? [];
        const passed = list.filter((r) => r.outcome === 'PASS').length;
        const average = list.length
            ? (list.reduce((sum, r) => sum + Number(r.percentage), 0) / list.length).toFixed(2)
            : null;
        return { total: list.length, passed, failed: list.length - passed, average };
    }, [results.data]);

    const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
    const currentPage = Math.min(page, pageCount);
    const pageRows = rows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    const selectedExam = (exams.data ?? []).find((e) => String(e.id) === examination);

    const chooseExam = (value) => {
        const next = new URLSearchParams(params);
        if (value) next.set('examination', value);
        else next.delete('examination');
        setParams(next, { replace: true });
        setPage(1);
    };

    const download = async () => {
        setDownloading(true);
        try {
            const filename = await downloadResultSheet(slug, examination);
            toast.success(`Downloaded ${filename}.`);
        } catch (err) {
            toast.error(normalizeError(err).message);
        } finally {
            setDownloading(false);
        }
    };

    const columns = [
        {
            key: 'candidate',
            header: 'Candidate',
            render: (r) => (
                <div>
                    <div className="fw-semibold">{r.candidate.name}</div>
                    <div className="cell-subtext">
                        {r.candidate.identifier || '—'} · {r.candidate.candidate_type === 'STAFF' ? 'Staff' : 'External'}
                    </div>
                </div>
            ),
        },
        ...(examination
            ? []
            : [
                  {
                      key: 'exam',
                      header: 'Examination',
                      render: (r) => (
                          <Link to={routePaths.admin.examinationDetail(r.examination_id)} className="title-cell__link">
                              {r.examination_title}
                          </Link>
                      ),
                  },
              ]),
        {
            key: 'class',
            header: 'Class / stream',
            render: (r) => (
                <div>
                    <div>{r.exam_class?.label ?? '—'}</div>
                    {r.profession_code && <div className="cell-subtext">{r.profession_code}</div>}
                </div>
            ),
        },
        { key: 'score', header: 'Score', render: (r) => `${r.score} / ${r.total_marks}` },
        { key: 'percentage', header: '%', render: (r) => <strong>{r.percentage}%</strong> },
        {
            key: 'outcome',
            header: 'Result',
            render: (r) => (
                <div>
                    <StatusBadge status={r.outcome} />
                    <div className="cell-subtext">Pass mark {r.pass_mark}%</div>
                </div>
            ),
        },
        {
            key: 'ended',
            header: 'Ended',
            render: (r) => (
                <div>
                    <StatusBadge status={r.attempt_status} />
                    <div className="cell-subtext">
                        {formatDateTime(r.submitted_at)}
                        {r.violation_count > 0 ? ` · ${r.violation_count} violation${r.violation_count === 1 ? '' : 's'}` : ''}
                    </div>
                </div>
            ),
        },
    ];

    return (
        <>
            <Breadcrumbs items={[{ label: 'Home', to: routePaths.admin.root }, { label: 'Results' }]} />
            <PageHeader
                title="Results"
                subtitle="Every result appears here as soon as the attempt ends. Candidates see only their own score and percentage."
                actions={
                    examination ? (
                        <button type="button" className="btn btn-primary" onClick={download} disabled={downloading}>
                            {downloading ? (
                                <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                            ) : (
                                <FiDownload aria-hidden="true" className="me-2" />
                            )}
                            {downloading ? 'Preparing PDF…' : 'Download result sheet (PDF)'}
                        </button>
                    ) : null
                }
            />

            <div className="row g-3 mb-4">
                <div className="col-sm-6 col-xl-3">
                    <StatCard icon={FiBarChart2} label="Results" value={results.data ? stats.total : null} />
                </div>
                <div className="col-sm-6 col-xl-3">
                    <StatCard icon={FiCheckCircle} tone="success" label="Passed" value={results.data ? stats.passed : null} />
                </div>
                <div className="col-sm-6 col-xl-3">
                    <StatCard icon={FiXCircle} tone="neutral" label="Failed" value={results.data ? stats.failed : null} />
                </div>
                <div className="col-sm-6 col-xl-3">
                    <StatCard
                        icon={FiAward}
                        label="Average percentage"
                        value={results.data ? (stats.average != null ? `${stats.average}%` : '—') : null}
                    />
                </div>
            </div>

            <section className="cbt-card" aria-labelledby="results-heading">
                <h2 id="results-heading" className="visually-hidden">
                    Results
                </h2>
                <div className="filter-bar" role="search">
                    <div>
                        <label htmlFor="results-exam" className="visually-hidden">
                            Examination
                        </label>
                        <select
                            id="results-exam"
                            className="form-select"
                            value={examination}
                            onChange={(e) => chooseExam(e.target.value)}
                            disabled={exams.loading}
                        >
                            <option value="">All examinations</option>
                            {(exams.data ?? []).map((e) => (
                                <option key={e.id} value={String(e.id)}>
                                    {e.title} ({e.year})
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="filter-bar__search">
                        <SearchInput
                            id="results-search"
                            label="Search results"
                            placeholder="Search by name, file number or email"
                            value={search}
                            onChange={(v) => {
                                setSearch(v);
                                setPage(1);
                            }}
                        />
                    </div>
                    <div>
                        <label htmlFor="results-outcome" className="visually-hidden">
                            Filter by result
                        </label>
                        <select
                            id="results-outcome"
                            className="form-select"
                            value={outcome}
                            onChange={(e) => {
                                setOutcome(e.target.value);
                                setPage(1);
                            }}
                        >
                            <option value="">Passed and failed</option>
                            <option value="PASS">Passed</option>
                            <option value="FAIL">Failed</option>
                        </select>
                    </div>
                </div>

                {!examination && (
                    <p className="card-note">Choose an examination to download its PDF result sheet.</p>
                )}
                {selectedExam && (
                    <p className="card-note">
                        Showing <strong>{selectedExam.title}</strong>.
                    </p>
                )}

                {results.loading && <LoadingSpinner label="Loading results…" />}
                {results.error && <ErrorState error={results.error} onRetry={results.reload} title="Could not load results" />}
                {results.data && rows.length === 0 && (
                    <EmptyState
                        icon={FiBarChart2}
                        title={results.data.length === 0 ? 'No results yet' : 'No matching results'}
                        message={
                            results.data.length === 0
                                ? 'Results appear here as soon as candidates finish their examinations.'
                                : 'No results match the search or filter.'
                        }
                    />
                )}
                {rows.length > 0 && (
                    <>
                        <DataTable caption="Results" columns={columns} rows={pageRows} rowKey={(r) => r.id} />
                        <Pagination
                            page={currentPage}
                            pageSize={PAGE_SIZE}
                            total={rows.length}
                            onPageChange={setPage}
                            itemLabel={rows.length === 1 ? 'result' : 'results'}
                        />
                    </>
                )}
            </section>
        </>
    );
}

export default withInstitution(ResultListPage, 'Loading results…');
