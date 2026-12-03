import { useCallback, useState } from 'react';
import { FiBell, FiEdit2, FiPlus, FiTrash2 } from 'react-icons/fi';

import { normalizeError } from '../../api/client';
import { createNotice, deleteNotice, listExaminations, listNotices, updateNotice } from '../../api/examinations';
import { can } from '../../auth/access';
import useAuth from '../../auth/useAuth';
import Breadcrumbs from '../../components/Breadcrumbs';
import ConfirmDialog from '../../components/ConfirmDialog';
import DataTable from '../../components/DataTable';
import EmptyState from '../../components/EmptyState';
import ErrorState from '../../components/ErrorState';
import FormErrorAlert from '../../components/FormErrorAlert';
import FormField from '../../components/FormField';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import useToast from '../../components/toast/useToast';
import withInstitution from '../../components/withInstitution';
import useApi from '../../hooks/useApi';
import routePaths from '../../routes/routePaths';
import { formatDateTime } from '../../utils/format';

function NoticeModal({ slug, notice, exams, onClose, onSaved }) {
    const toast = useToast();
    const [values, setValues] = useState(() => ({
        title: notice?.title ?? '',
        body: notice?.body ?? '',
        examination: notice?.examination ? String(notice.examination) : '',
        is_published: notice?.is_published ?? false,
    }));
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState(null);
    const [busy, setBusy] = useState(false);

    const submit = async (event) => {
        event.preventDefault();
        if (busy) return;
        const clientErrors = {};
        if (!values.title.trim()) clientErrors.title = 'Enter a title.';
        if (!values.body.trim()) clientErrors.body = 'Write the notice.';
        setErrors(clientErrors);
        if (Object.keys(clientErrors).length) return;
        setBusy(true);
        setFormError(null);
        const payload = {
            title: values.title.trim(),
            body: values.body.trim(),
            examination: values.examination ? Number(values.examination) : null,
            is_published: values.is_published,
        };
        try {
            const saved = notice ? await updateNotice(slug, notice.id, payload) : await createNotice(slug, payload);
            toast.success(notice ? 'The notice was updated.' : 'The notice was created.');
            onSaved(saved);
        } catch (err) {
            const normalized = normalizeError(err);
            setErrors(normalized.fieldErrors);
            setFormError({ message: normalized.message, status: normalized.status });
            setBusy(false);
        }
    };

    return (
        <Modal
            open
            size="lg"
            title={notice ? 'Edit notice' : 'New notice'}
            onClose={onClose}
            busy={busy}
            footer={
                <>
                    <button type="button" className="btn btn-outline-secondary" onClick={onClose} disabled={busy}>
                        Cancel
                    </button>
                    <button type="submit" form="notice-form" className="btn btn-primary" disabled={busy}>
                        {busy && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
                        Save
                    </button>
                </>
            }
        >
            <form id="notice-form" noValidate onSubmit={submit}>
                <FormErrorAlert message={formError?.message} status={formError?.status} />
                <div className="d-flex flex-column gap-3">
                    <FormField
                        id="notice-title"
                        label="Title"
                        required
                        maxLength={200}
                        value={values.title}
                        error={errors.title}
                        onChange={(e) => setValues((v) => ({ ...v, title: e.target.value }))}
                        disabled={busy}
                    />
                    <FormField
                        id="notice-body"
                        as="textarea"
                        rows={6}
                        label="Notice"
                        required
                        value={values.body}
                        error={errors.body}
                        onChange={(e) => setValues((v) => ({ ...v, body: e.target.value }))}
                        disabled={busy}
                    />
                    <FormField
                        id="notice-exam"
                        as="select"
                        label="About an examination"
                        value={values.examination}
                        error={errors.examination}
                        options={[
                            { value: '', label: 'General notice' },
                            ...exams.map((e) => ({ value: String(e.id), label: `${e.title} (${e.year})` })),
                        ]}
                        onChange={(e) => setValues((v) => ({ ...v, examination: e.target.value }))}
                        disabled={busy}
                    />
                    <FormField
                        id="notice-published"
                        as="checkbox"
                        label="Published: show it on the notice board to signed-in staff"
                        checked={values.is_published}
                        onChange={(e) => setValues((v) => ({ ...v, is_published: e.target.checked }))}
                        disabled={busy}
                    />
                </div>
            </form>
        </Modal>
    );
}

function NoticesPage({ slug }) {
    const { user } = useAuth();
    const toast = useToast();
    const allowed = (permission) => can(user, slug, permission);
    const notices = useApi(useCallback(() => listNotices(slug), [slug]));
    const exams = useApi(useCallback(() => listExaminations(slug), [slug]));
    const [modal, setModal] = useState(null); // { notice, key }
    const [toDelete, setToDelete] = useState(null);
    const [busy, setBusy] = useState(false);

    const remove = async () => {
        setBusy(true);
        try {
            await deleteNotice(slug, toDelete.id);
            toast.success('The notice was deleted.');
            notices.reload();
        } catch (err) {
            toast.error(normalizeError(err).message);
        } finally {
            setBusy(false);
            setToDelete(null);
        }
    };

    const examTitle = (id) => (exams.data ?? []).find((e) => e.id === id)?.title ?? '—';

    return (
        <>
            <Breadcrumbs items={[{ label: 'Home', to: routePaths.admin.root }, { label: 'Notices' }]} />
            <PageHeader
                title="Notices"
                subtitle="Announcements on the staff notice board, next to the published eligibility lists."
                actions={
                    allowed('examinations.add_notice') ? (
                        <button type="button" className="btn btn-primary" onClick={() => setModal({ notice: null, key: Date.now() })}>
                            <FiPlus aria-hidden="true" className="me-2" />
                            New notice
                        </button>
                    ) : null
                }
            />
            <section className="cbt-card">
                {notices.loading && <LoadingSpinner label="Loading notices…" />}
                {notices.error && <ErrorState error={notices.error} onRetry={notices.reload} title="Could not load notices" />}
                {notices.data && notices.data.length === 0 && (
                    <EmptyState icon={FiBell} title="No notices yet" message="Published notices appear on the staff notice board." />
                )}
                {notices.data && notices.data.length > 0 && (
                    <DataTable
                        caption="Notices"
                        rowKey={(n) => n.id}
                        rows={notices.data}
                        columns={[
                            {
                                key: 'title',
                                header: 'Notice',
                                render: (n) => (
                                    <div>
                                        <div className="fw-semibold">{n.title}</div>
                                        <div className="cell-subtext">{n.examination ? examTitle(n.examination) : 'General'}</div>
                                    </div>
                                ),
                            },
                            {
                                key: 'status',
                                header: 'Status',
                                render: (n) => <StatusBadge status={n.is_published ? 'PUBLISHED' : 'DRAFT'} />,
                            },
                            {
                                key: 'published',
                                header: 'Published',
                                render: (n) => (n.published_at ? formatDateTime(n.published_at) : '—'),
                            },
                            {
                                key: 'actions',
                                header: 'Actions',
                                hideLabel: true,
                                className: 'text-end',
                                render: (n) => (
                                    <div className="row-actions">
                                        {allowed('examinations.change_notice') && (
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-icon"
                                                aria-label={`Edit ${n.title}`}
                                                onClick={() => setModal({ notice: n, key: Date.now() })}
                                            >
                                                <FiEdit2 aria-hidden="true" />
                                            </button>
                                        )}
                                        {allowed('examinations.delete_notice') && (
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-icon btn-icon--danger"
                                                aria-label={`Delete ${n.title}`}
                                                onClick={() => setToDelete(n)}
                                            >
                                                <FiTrash2 aria-hidden="true" />
                                            </button>
                                        )}
                                    </div>
                                ),
                            },
                        ]}
                    />
                )}
            </section>

            {modal && (
                <NoticeModal
                    key={modal.key}
                    slug={slug}
                    notice={modal.notice}
                    exams={exams.data ?? []}
                    onClose={() => setModal(null)}
                    onSaved={() => {
                        setModal(null);
                        notices.reload();
                    }}
                />
            )}
            <ConfirmDialog
                open={Boolean(toDelete)}
                title="Delete this notice?"
                message={<p className="mb-0">It is removed from the notice board.</p>}
                confirmLabel="Delete"
                busy={busy}
                onConfirm={remove}
                onCancel={() => !busy && setToDelete(null)}
            />
        </>
    );
}

export default withInstitution(NoticesPage, 'Loading notices…');
