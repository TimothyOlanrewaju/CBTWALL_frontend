import { useCallback, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiArrowLeft, FiBell, FiClipboard } from 'react-icons/fi';

import { getNoticeBoard, getPublishedList } from '../../api/staff';
import useAuth from '../../auth/useAuth';
import Breadcrumbs from '../../components/Breadcrumbs';
import DataTable from '../../components/DataTable';
import EmptyState from '../../components/EmptyState';
import ErrorState from '../../components/ErrorState';
import LoadingSpinner from '../../components/LoadingSpinner';
import PageHeader from '../../components/PageHeader';
import SearchInput from '../../components/SearchInput';
import StatusBadge from '../../components/StatusBadge';
import useApi from '../../hooks/useApi';
import routePaths from '../../routes/routePaths';
import { formatDateTime } from '../../utils/format';

/** The staff member's institution: staff never choose one. */
function useStaffSlug() {
    const { user } = useAuth();
    return user?.staff_identities?.[0]?.institution_slug ?? null;
}

function NotStaff() {
    return (
        <div className="cbt-card">
            <EmptyState
                icon={FiClipboard}
                title="The notice board is for staff"
                message="The notice board shows published eligibility lists and notices to signed-in staff of the institution."
            />
        </div>
    );
}

/** /candidate/notice-board: published eligibility lists and notices. */
export function NoticeBoardPage() {
    const slug = useStaffSlug();
    const request = useCallback(() => getNoticeBoard(slug), [slug]);
    const { loading, data, error, reload } = useApi(request);

    if (!slug) return <NotStaff />;

    return (
        <>
            <Breadcrumbs items={[{ label: 'My examinations', to: routePaths.candidate.dashboard }, { label: 'Notice board' }]} />
            <PageHeader title="Notice board" subtitle="Published eligibility lists and announcements." />

            {loading && <LoadingSpinner label="Loading the notice board…" />}
            {error && <ErrorState error={error} onRetry={reload} title="Could not load the notice board" />}

            {data && (
                <div className="row g-4">
                    <div className="col-lg-6">
                        <section className="cbt-card h-100" aria-labelledby="lists-heading">
                            <div className="cbt-card__header">
                                <h2 id="lists-heading" className="cbt-card__title">
                                    Eligibility lists
                                </h2>
                            </div>
                            {data.eligibility_lists.length === 0 ? (
                                <EmptyState icon={FiClipboard} title="No published lists" message="Approved eligibility lists appear here." />
                            ) : (
                                <ul className="list-unstyled mb-0 notice-list">
                                    {data.eligibility_lists.map((lst) => (
                                        <li key={lst.id}>
                                            <Link to={routePaths.candidate.publishedList(lst.id)} className="fw-semibold">
                                                {lst.examination} ({lst.year})
                                            </Link>
                                            <div className="cell-subtext">Published {formatDateTime(lst.published_at)}</div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    </div>
                    <div className="col-lg-6">
                        <section className="cbt-card h-100" aria-labelledby="notices-heading">
                            <div className="cbt-card__header">
                                <h2 id="notices-heading" className="cbt-card__title">
                                    Notices
                                </h2>
                            </div>
                            {data.notices.length === 0 ? (
                                <EmptyState icon={FiBell} title="No notices" message="Announcements from the examination office appear here." />
                            ) : (
                                <ul className="list-unstyled mb-0 notice-list">
                                    {data.notices.map((notice) => (
                                        <li key={notice.id}>
                                            <h3 className="h6 fw-bold mb-1">{notice.title}</h3>
                                            <div className="cell-subtext mb-2">
                                                {formatDateTime(notice.published_at)}
                                                {notice.examination ? ` · ${notice.examination}` : ''}
                                            </div>
                                            <p className="mb-0 notice-body">{notice.body}</p>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    </div>
                </div>
            )}
        </>
    );
}

/** /candidate/notice-board/lists/:listId: one published list, read-only, without reasons. */
export function PublishedListPage() {
    const slug = useStaffSlug();
    const { listId } = useParams();
    const [search, setSearch] = useState('');
    const request = useCallback(() => getPublishedList(slug, listId), [slug, listId]);
    const { loading, data, error, reload } = useApi(request);

    const entries = useMemo(() => {
        const term = search.trim().toLowerCase();
        const rows = data?.entries ?? [];
        if (!term) return rows;
        return rows.filter(
            (e) => e.full_name.toLowerCase().includes(term) || e.file_number.toLowerCase().includes(term),
        );
    }, [data, search]);

    if (!slug) return <NotStaff />;

    return (
        <>
            <Breadcrumbs
                items={[
                    { label: 'My examinations', to: routePaths.candidate.dashboard },
                    { label: 'Notice board', to: routePaths.candidate.noticeBoard },
                    { label: data?.examination ?? 'Eligibility list' },
                ]}
            />
            <PageHeader
                title={data?.examination ?? 'Eligibility list'}
                subtitle={data ? `Published ${formatDateTime(data.published_at)}` : undefined}
            />
            {loading && <LoadingSpinner label="Loading the list…" />}
            {error && <ErrorState error={error} onRetry={reload} title="Could not load this list" />}
            {data && (
                <section className="cbt-card">
                    <div className="cbt-card__header">
                        <SearchInput
                            id="published-list-search"
                            label="Search the list"
                            value={search}
                            onChange={setSearch}
                            placeholder="Search by name or file number"
                        />
                    </div>
                    {entries.length === 0 && (
                        <EmptyState title="No matching staff" message="Try another name or file number." />
                    )}
                    <DataTable
                        caption="Published eligibility list"
                        rowKey={(e) => e.id}
                        rows={entries}
                        columns={[
                            { key: 'file', header: 'File number', render: (e) => e.file_number },
                            { key: 'name', header: 'Name', render: (e) => e.full_name },
                            { key: 'class', header: 'Class', render: (e) => e.class?.label ?? '—' },
                            {
                                key: 'eligible',
                                header: 'Status',
                                render: (e) => <StatusBadge status={e.eligible ? 'ELIGIBLE' : 'INELIGIBLE'} />,
                            },
                        ]}
                    />
                    <div className="cbt-card__body">
                        <Link to={routePaths.candidate.noticeBoard} className="btn btn-outline-secondary">
                            <FiArrowLeft aria-hidden="true" className="me-2" />
                            Back to the notice board
                        </Link>
                    </div>
                </section>
            )}
        </>
    );
}
