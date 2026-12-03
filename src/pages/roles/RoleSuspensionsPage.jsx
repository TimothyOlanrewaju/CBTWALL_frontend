import { useCallback, useState } from 'react';
import { FiShield, FiUnlock } from 'react-icons/fi';

import { normalizeError } from '../../api/client';
import { listRoleSuspensions, restoreRole } from '../../api/roles';
import { can } from '../../auth/access';
import useAuth from '../../auth/useAuth';
import Breadcrumbs from '../../components/Breadcrumbs';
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

const VIEWS = [
    { value: 'open', label: 'Suspended now' },
    { value: 'restored', label: 'Restored' },
    { value: 'all', label: 'All' },
];

function RestoreModal({ slug, suspension, onClose, onRestored }) {
    const toast = useToast();
    const [reason, setReason] = useState('');
    const [error, setError] = useState(null);
    const [formError, setFormError] = useState(null);
    const [busy, setBusy] = useState(false);

    const submit = async (event) => {
        event.preventDefault();
        if (busy) return;
        if (!reason.trim()) {
            setError('Give a reason. It is kept with the record.');
            return;
        }
        setBusy(true);
        setFormError(null);
        try {
            await restoreRole(slug, suspension.id, reason.trim());
            toast.success(`${suspension.role.name} was restored for ${suspension.user.name}.`);
            onRestored();
        } catch (err) {
            const normalized = normalizeError(err);
            setError(normalized.fieldErrors.reason);
            setFormError({ message: normalized.message, status: normalized.status });
            setBusy(false);
        }
    };

    return (
        <Modal
            open
            title={`Restore ${suspension.role.name}`}
            onClose={onClose}
            busy={busy}
            footer={
                <>
                    <button type="button" className="btn btn-outline-secondary" onClick={onClose} disabled={busy}>
                        Cancel
                    </button>
                    <button type="submit" form="restore-form" className="btn btn-primary" disabled={busy}>
                        {busy && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
                        Restore role
                    </button>
                </>
            }
        >
            <form id="restore-form" noValidate onSubmit={submit}>
                <FormErrorAlert message={formError?.message} status={formError?.status} />
                <p>
                    <strong>{suspension.user.name}</strong> gets the <strong>{suspension.role.name}</strong> role back. It
                    was suspended because they were registered for <strong>{suspension.examination.title}</strong>.
                </p>
                <FormField
                    id="restore-reason"
                    as="textarea"
                    rows={3}
                    label="Reason"
                    required
                    value={reason}
                    error={error}
                    onChange={(e) => {
                        setReason(e.target.value);
                        setError(null);
                    }}
                    disabled={busy}
                    hint="For example: the examination is over and the results are recorded."
                />
            </form>
        </Modal>
    );
}

/**
 * Officer or candidate, never both (confirmed 2026-11-30). Lists the officer
 * and admin roles suspended because their holder became a candidate; only the
 * Institution Administrator restores them, by hand.
 */
function RoleSuspensionsPage({ slug }) {
    const { user } = useAuth();
    const [view, setView] = useState('open');
    const [restoring, setRestoring] = useState(null);
    const canRestore = can(user, slug, 'accounts.change_rolesuspension');
    const suspensions = useApi(useCallback(() => listRoleSuspensions(slug, view), [slug, view]));

    const columns = [
        {
            key: 'person',
            header: 'Person',
            render: (s) => (
                <div>
                    <div className="fw-semibold">{s.user?.name ?? '—'}</div>
                    <div className="cell-subtext">{s.user?.file_number ?? ''}</div>
                </div>
            ),
        },
        { key: 'role', header: 'Role', render: (s) => s.role.name },
        {
            key: 'exam',
            header: 'Registered for',
            render: (s) => `${s.examination.title} (${s.examination.year})`,
        },
        { key: 'suspended', header: 'Suspended', render: (s) => formatDateTime(s.suspended_at) },
        {
            key: 'state',
            header: 'Status',
            render: (s) =>
                s.is_open ? (
                    <StatusBadge status="SUSPENDED" label="Suspended" />
                ) : (
                    <div>
                        <StatusBadge status="APPROVED" label="Restored" />
                        <div className="cell-subtext">
                            {formatDateTime(s.restored_at)}
                            {s.restored_by ? ` by ${s.restored_by.name}` : ''}
                        </div>
                        {s.restore_reason && <div className="cell-subtext">{s.restore_reason}</div>}
                    </div>
                ),
        },
        ...(canRestore
            ? [
                  {
                      key: 'actions',
                      header: 'Actions',
                      hideLabel: true,
                      className: 'text-end',
                      render: (s) =>
                          s.is_open && s.user?.id !== user?.id ? (
                              <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => setRestoring(s)}>
                                  <FiUnlock aria-hidden="true" className="me-1" />
                                  Restore
                              </button>
                          ) : null,
                  },
              ]
            : []),
    ];

    return (
        <>
            <Breadcrumbs items={[{ label: 'Home', to: routePaths.admin.root }, { label: 'Suspended roles' }]} />
            <PageHeader
                title="Suspended roles"
                subtitle="A person is either an officer or a candidate, never both. Roles suspended when their holder was registered for an examination are listed here."
            />
            <section className="cbt-card">
                <nav className="section-tabs px-3 pt-3" aria-label="Show">
                    {VIEWS.map((v) => (
                        <button
                            key={v.value}
                            type="button"
                            className={view === v.value ? 'active' : undefined}
                            aria-current={view === v.value ? 'true' : undefined}
                            onClick={() => setView(v.value)}
                        >
                            {v.label}
                        </button>
                    ))}
                </nav>
                {suspensions.loading && <LoadingSpinner label="Loading suspended roles…" />}
                {suspensions.error && (
                    <ErrorState error={suspensions.error} onRetry={suspensions.reload} title="Could not load suspended roles" />
                )}
                {suspensions.data && suspensions.data.length === 0 && (
                    <EmptyState
                        icon={FiShield}
                        title={view === 'open' ? 'No suspended roles' : 'Nothing to show'}
                        message="Roles are suspended automatically when an officer or administrator is registered for an examination."
                    />
                )}
                {suspensions.data && suspensions.data.length > 0 && (
                    <DataTable caption="Suspended roles" columns={columns} rows={suspensions.data} rowKey={(s) => s.id} />
                )}
                <p className="card-note">
                    {canRestore
                        ? 'Restoring is refused while the person is sitting an examination. Nobody can restore their own role.'
                        : 'Only the Institution Administrator restores roles.'}
                </p>
            </section>

            {restoring && (
                <RestoreModal
                    key={restoring.id}
                    slug={slug}
                    suspension={restoring}
                    onClose={() => setRestoring(null)}
                    onRestored={() => {
                        setRestoring(null);
                        suspensions.reload();
                    }}
                />
            )}
        </>
    );
}

export default withInstitution(RoleSuspensionsPage, 'Loading suspended roles…');
