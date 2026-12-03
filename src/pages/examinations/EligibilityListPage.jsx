import { useCallback, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
    FiCheckCircle,
    FiClipboard,
    FiLock,
    FiRefreshCw,
    FiRotateCcw,
    FiSend,
    FiUnlock,
    FiUserCheck,
    FiUserPlus,
} from 'react-icons/fi';

import { normalizeError } from '../../api/client';
import {
    addEntry,
    approveEligibilityList,
    decideEntry,
    enrollEligibilityList,
    generateEligibilityList,
    getEligibilityList,
    listEntries,
    listEvents,
    reopenEligibilityList,
    returnEligibilityList,
    submitEligibilityList,
} from '../../api/eligibilityLists';
import { getExamination } from '../../api/examinations';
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
import SearchInput from '../../components/SearchInput';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import useToast from '../../components/toast/useToast';
import withInstitution from '../../components/withInstitution';
import useApi from '../../hooks/useApi';
import routePaths from '../../routes/routePaths';
import { formatDate, formatDateTime } from '../../utils/format';

import './examinations.css';

const ENTRY_STATUSES = [
    { value: '', label: 'All statuses' },
    { value: 'ELIGIBLE', label: 'Eligible' },
    { value: 'INELIGIBLE', label: 'Ineligible' },
    { value: 'PENDING', label: 'Needs review' },
    { value: 'EXCLUDED', label: 'Excluded' },
    { value: 'OUT_OF_SCOPE', label: 'Out of scope' },
];

const STEP_TEXT = {
    DRAFT: 'Draft: officers review it. Decide every entry that needs review, then submit it for approval.',
    AWAITING_APPROVAL: 'Awaiting approval: the Eligibility Approver publishes (approves) it or returns it with a reason.',
    APPROVED: 'Approved: published on the notice board and locked. Enroll the eligible staff to create their registrations.',
};

/** A short form asking for a reason (and, for adding staff, a file number). */
function ReasonModal({ title, confirmLabel, askFileNumber = false, onSubmit, onClose }) {
    const [fileNumber, setFileNumber] = useState('');
    const [reason, setReason] = useState('');
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState(null);
    const [busy, setBusy] = useState(false);

    const submit = async (event) => {
        event.preventDefault();
        if (busy) return;
        const clientErrors = {};
        if (askFileNumber && !fileNumber.trim()) clientErrors.file_number = 'Enter the file number.';
        if (!reason.trim()) clientErrors.reason = 'Give a reason. It is kept in the list’s history.';
        setErrors(clientErrors);
        if (Object.keys(clientErrors).length) return;
        setBusy(true);
        setFormError(null);
        try {
            await onSubmit({ fileNumber: fileNumber.trim(), reason: reason.trim() });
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
            title={title}
            onClose={onClose}
            busy={busy}
            footer={
                <>
                    <button type="button" className="btn btn-outline-secondary" onClick={onClose} disabled={busy}>
                        Cancel
                    </button>
                    <button type="submit" form="reason-form" className="btn btn-primary" disabled={busy}>
                        {busy && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
                        {confirmLabel}
                    </button>
                </>
            }
        >
            <form id="reason-form" noValidate onSubmit={submit}>
                <FormErrorAlert message={formError?.message} status={formError?.status} />
                <div className="d-flex flex-column gap-3">
                    {askFileNumber && (
                        <FormField
                            id="entry-file-number"
                            label="File number"
                            required
                            value={fileNumber}
                            error={errors.file_number}
                            onChange={(e) => setFileNumber(e.target.value)}
                            disabled={busy}
                            hint="Looked up in StaffWall. Grades and professions come from StaffWall and cannot be edited here."
                        />
                    )}
                    <FormField
                        id="entry-reason"
                        as="textarea"
                        rows={3}
                        label="Reason"
                        required
                        value={reason}
                        error={errors.reason}
                        onChange={(e) => setReason(e.target.value)}
                        disabled={busy}
                    />
                </div>
            </form>
        </Modal>
    );
}

function EligibilityListPage({ slug }) {
    const { examId } = useParams();
    const { user } = useAuth();
    const toast = useToast();
    const allowed = (permission) => can(user, slug, permission);
    const canChange = allowed('candidates.change_eligibilitylist');
    const canApprove = allowed('candidates.approve_eligibilitylist');
    const canEnroll = allowed('candidates.enroll_eligibilitylist');

    const exam = useApi(useCallback(() => getExamination(slug, examId), [slug, examId]));
    const summary = useApi(useCallback(() => getEligibilityList(slug, examId), [slug, examId]));
    const generated = Boolean(summary.data);
    const notGenerated = summary.error?.status === 404;

    const [filters, setFilters] = useState({ status: '', klass: '', search: '' });
    const entriesRequest = useCallback(
        () => (generated ? listEntries(slug, examId) : Promise.resolve([])),
        [slug, examId, generated],
    );
    const entries = useApi(entriesRequest);
    const events = useApi(useCallback(() => (generated ? listEvents(slug, examId) : Promise.resolve([])), [slug, examId, generated]));

    const [modal, setModal] = useState(null); // { kind, entry?, key }
    const [confirm, setConfirm] = useState(null); // 'submit' | 'approve' | 'enrollAll' | 'enrollSelected'
    const [busy, setBusy] = useState(false);
    const [selected, setSelected] = useState([]);

    const lst = summary.data;
    const status = lst?.status;

    const refresh = () => {
        summary.reload();
        entries.reload();
        events.reload();
    };

    const run = async (action, successMessage) => {
        setBusy(true);
        try {
            const result = await action();
            toast.success(typeof successMessage === 'function' ? successMessage(result) : successMessage);
            setSelected([]);
            refresh();
        } catch (err) {
            toast.error(normalizeError(err).message);
        } finally {
            setBusy(false);
            setConfirm(null);
        }
    };

    const classes = useMemo(() => {
        const byId = new Map();
        (entries.data ?? []).forEach((e) => e.class && byId.set(e.class.id, e.class.label));
        return [...byId].map(([value, label]) => ({ value: String(value), label }));
    }, [entries.data]);

    const rows = useMemo(() => {
        const term = filters.search.trim().toLowerCase();
        return (entries.data ?? []).filter(
            (e) =>
                (!filters.status || e.status === filters.status) &&
                (!filters.klass || String(e.class?.id) === filters.klass) &&
                (!term || e.full_name.toLowerCase().includes(term) || e.file_number.toLowerCase().includes(term)),
        );
    }, [entries.data, filters]);

    const enrollable = (e) => e.eligible && !e.registration_id;
    const selectable = status === 'APPROVED' && canEnroll;

    const columns = [
        ...(selectable
            ? [
                  {
                      key: 'select',
                      header: 'Select',
                      hideLabel: true,
                      render: (e) =>
                          enrollable(e) ? (
                              <input
                                  type="checkbox"
                                  className="form-check-input"
                                  aria-label={`Select ${e.full_name} for enrolment`}
                                  checked={selected.includes(e.id)}
                                  onChange={() =>
                                      setSelected((list) => (list.includes(e.id) ? list.filter((id) => id !== e.id) : [...list, e.id]))
                                  }
                              />
                          ) : null,
                  },
              ]
            : []),
        {
            key: 'staff',
            header: 'Staff',
            render: (e) => (
                <div>
                    <div className="fw-semibold">{e.full_name || '—'}</div>
                    <div className="cell-subtext">
                        {e.file_number}
                        {e.source === 'MANUAL' ? ' · added by an officer' : ''}
                    </div>
                </div>
            ),
        },
        { key: 'class', header: 'Class', render: (e) => e.class?.label ?? '—' },
        { key: 'profession', header: 'Profession', render: (e) => e.profession_code ?? '—' },
        {
            key: 'status',
            header: 'Status',
            render: (e) => (
                <div className="d-flex flex-column gap-1 align-items-start">
                    <StatusBadge status={e.status} label={e.status === 'PENDING' ? 'Needs review' : undefined} />
                    {e.registration_id && <StatusBadge status="APPROVED" label="Enrolled" />}
                </div>
            ),
        },
        {
            key: 'reason',
            header: 'Why',
            render: (e) => (
                <div className="cell-subtext">
                    {e.override ? (
                        <>
                            <strong>{e.override === 'INCLUDE' ? 'Included' : 'Excluded'} by an officer:</strong> {e.override_reason}
                            <div>Automatic: {e.automatic_reason}</div>
                        </>
                    ) : (
                        e.automatic_reason
                    )}
                    {(e.warnings ?? []).map((w) => (
                        <div key={w}>⚠ {w}</div>
                    ))}
                </div>
            ),
        },
        ...(status === 'DRAFT' && canChange
            ? [
                  {
                      key: 'actions',
                      header: 'Actions',
                      hideLabel: true,
                      className: 'text-end',
                      render: (e) => (
                          <div className="row-actions">
                              {e.override !== 'INCLUDE' && (
                                  <button
                                      type="button"
                                      className="btn btn-sm btn-outline-primary"
                                      onClick={() => setModal({ kind: 'include', entry: e, key: Date.now() })}
                                  >
                                      Include
                                  </button>
                              )}
                              {e.override !== 'EXCLUDE' && (
                                  <button
                                      type="button"
                                      className="btn btn-sm btn-outline-secondary"
                                      onClick={() => setModal({ kind: 'exclude', entry: e, key: Date.now() })}
                                  >
                                      Exclude
                                  </button>
                              )}
                              {e.override && (
                                  <button
                                      type="button"
                                      className="btn btn-sm btn-link"
                                      onClick={() => setModal({ kind: 'clear', entry: e, key: Date.now() })}
                                  >
                                      Undo decision
                                  </button>
                              )}
                          </div>
                      ),
                  },
              ]
            : []),
    ];

    const title = exam.data?.title ?? 'Eligibility list';
    const needsReview = lst?.counts.needs_review ?? 0;

    return (
        <>
            <Breadcrumbs
                items={[
                    { label: 'Home', to: routePaths.admin.root },
                    { label: 'Examinations', to: routePaths.admin.examinations },
                    { label: title, to: routePaths.admin.examinationDetail(examId) },
                    { label: 'Eligibility list' },
                ]}
            />
            <PageHeader
                title="Eligibility list"
                subtitle={exam.data ? `${exam.data.title} · eligibility as of ${lst ? formatDate(lst.as_of) : `1 January ${exam.data.year}`}` : undefined}
                actions={
                    <>
                        {(notGenerated || status === 'DRAFT') && canChange && (
                            <button
                                type="button"
                                className="btn btn-outline-primary"
                                disabled={busy}
                                onClick={() =>
                                    run(() => generateEligibilityList(slug, examId), generated ? 'The list was refreshed from StaffWall.' : 'The list was generated from StaffWall.')
                                }
                            >
                                <FiRefreshCw aria-hidden="true" className="me-2" />
                                {generated ? 'Refresh from StaffWall' : 'Generate from StaffWall'}
                            </button>
                        )}
                        {status === 'DRAFT' && canChange && (
                            <>
                                <button type="button" className="btn btn-outline-primary" onClick={() => setModal({ kind: 'add', key: Date.now() })}>
                                    <FiUserPlus aria-hidden="true" className="me-2" />
                                    Add staff
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    disabled={busy || needsReview > 0}
                                    title={needsReview > 0 ? 'Decide every entry that needs review first' : undefined}
                                    onClick={() => setConfirm('submit')}
                                >
                                    <FiSend aria-hidden="true" className="me-2" />
                                    Submit for approval
                                </button>
                            </>
                        )}
                        {status === 'AWAITING_APPROVAL' && canApprove && (
                            <>
                                <button type="button" className="btn btn-outline-secondary" onClick={() => setModal({ kind: 'return', key: Date.now() })}>
                                    <FiRotateCcw aria-hidden="true" className="me-2" />
                                    Return
                                </button>
                                <button type="button" className="btn btn-primary" disabled={busy} onClick={() => setConfirm('approve')}>
                                    <FiCheckCircle aria-hidden="true" className="me-2" />
                                    Approve and publish
                                </button>
                            </>
                        )}
                        {status === 'APPROVED' && canEnroll && (
                            <>
                                <button
                                    type="button"
                                    className="btn btn-outline-primary"
                                    disabled={busy || selected.length === 0}
                                    onClick={() => setConfirm('enrollSelected')}
                                >
                                    Enroll selected ({selected.length})
                                </button>
                                <button type="button" className="btn btn-primary" disabled={busy} onClick={() => setConfirm('enrollAll')}>
                                    <FiUserCheck aria-hidden="true" className="me-2" />
                                    Enroll all eligible
                                </button>
                            </>
                        )}
                        {status === 'APPROVED' && user?.is_superuser && (
                            <button type="button" className="btn btn-outline-danger" onClick={() => setModal({ kind: 'reopen', key: Date.now() })}>
                                <FiUnlock aria-hidden="true" className="me-2" />
                                Reopen
                            </button>
                        )}
                    </>
                }
            />

            {exam.data && exam.data.exam_type !== 'PROMOTION' && (
                <div className="alert alert-warning">Eligibility lists are for promotion examinations only.</div>
            )}

            {summary.loading && <LoadingSpinner label="Loading the eligibility list…" />}
            {summary.error && !notGenerated && (
                <ErrorState error={summary.error} onRetry={summary.reload} title="Could not load the eligibility list" />
            )}
            {notGenerated && (
                <div className="cbt-card">
                    <EmptyState
                        icon={FiClipboard}
                        title="Not generated yet"
                        message={
                            canChange
                                ? 'Generate the list from StaffWall: every staff member at one of this examination’s grade classes is evaluated as of 1 January of the examination year.'
                                : 'An Examination Officer has not generated the list yet.'
                        }
                    />
                </div>
            )}

            {lst && (
                <>
                    <div className="cbt-card mb-4">
                        <div className="cbt-card__body d-flex flex-wrap align-items-center gap-3">
                            <StatusBadge status={lst.status} />
                            {lst.status === 'APPROVED' && <FiLock aria-hidden="true" />}
                            <span>{STEP_TEXT[lst.status]}</span>
                            {lst.approved_at && (
                                <span className="cell-subtext">
                                    Approved {formatDateTime(lst.approved_at)}
                                    {lst.approved_by ? ` by ${lst.approved_by}` : ''}
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="row g-3 mb-4">
                        <div className="col-sm-6 col-xl-3">
                            <StatCard icon={FiClipboard} label="On the list" value={lst.counts.entries} />
                        </div>
                        <div className="col-sm-6 col-xl-3">
                            <StatCard icon={FiCheckCircle} tone="success" label="Eligible" value={lst.counts.eligible} />
                        </div>
                        <div className="col-sm-6 col-xl-3">
                            <StatCard icon={FiRefreshCw} tone="neutral" label="Need review" value={lst.counts.needs_review} />
                        </div>
                        <div className="col-sm-6 col-xl-3">
                            <StatCard icon={FiUserCheck} label="Enrolled" value={lst.counts.enrolled} />
                        </div>
                    </div>

                    <section className="cbt-card mb-4" aria-labelledby="entries-heading">
                        <h2 id="entries-heading" className="visually-hidden">
                            Entries
                        </h2>
                        <div className="filter-bar" role="search">
                            <div className="filter-bar__search">
                                <SearchInput
                                    id="entry-search"
                                    label="Search the list"
                                    placeholder="Search by name or file number"
                                    value={filters.search}
                                    onChange={(v) => setFilters((f) => ({ ...f, search: v }))}
                                />
                            </div>
                            <div>
                                <label htmlFor="entry-status" className="visually-hidden">
                                    Filter by status
                                </label>
                                <select
                                    id="entry-status"
                                    className="form-select"
                                    value={filters.status}
                                    onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
                                >
                                    {ENTRY_STATUSES.map((s) => (
                                        <option key={s.value} value={s.value}>
                                            {s.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label htmlFor="entry-class" className="visually-hidden">
                                    Filter by class
                                </label>
                                <select
                                    id="entry-class"
                                    className="form-select"
                                    value={filters.klass}
                                    onChange={(e) => setFilters((f) => ({ ...f, klass: e.target.value }))}
                                >
                                    <option value="">All classes</option>
                                    {classes.map((c) => (
                                        <option key={c.value} value={c.value}>
                                            {c.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        {entries.loading && <LoadingSpinner label="Loading entries…" />}
                        {entries.error && <ErrorState error={entries.error} onRetry={entries.reload} title="Could not load the entries" />}
                        {entries.data && rows.length === 0 && (
                            <EmptyState title="No matching entries" message="No staff on the list match the filters." />
                        )}
                        {entries.data && rows.length > 0 && (
                            <DataTable caption="Eligibility list entries" columns={columns} rows={rows} rowKey={(e) => e.id} />
                        )}
                        <p className="card-note">
                            Grades and professions come from StaffWall and cannot be edited here: correct them in StaffWall,
                            then refresh the list.
                        </p>
                    </section>

                    <section className="cbt-card" aria-labelledby="history-heading">
                        <div className="cbt-card__header">
                            <h2 id="history-heading" className="cbt-card__title">
                                History
                            </h2>
                        </div>
                        {events.data && events.data.length > 0 ? (
                            <DataTable
                                caption="Eligibility list history"
                                rowKey={(ev) => `${ev.performed_at}-${ev.action}-${ev.entry_id ?? ''}`}
                                rows={events.data}
                                columns={[
                                    { key: 'when', header: 'When', render: (ev) => formatDateTime(ev.performed_at) },
                                    { key: 'action', header: 'Action', render: (ev) => ev.action.replaceAll('_', ' ').toLowerCase() },
                                    { key: 'who', header: 'By', render: (ev) => ev.performed_by ?? '—' },
                                    { key: 'reason', header: 'Reason', render: (ev) => ev.reason || '—' },
                                ]}
                            />
                        ) : (
                            <p className="card-note">No history yet.</p>
                        )}
                    </section>
                </>
            )}

            {modal?.kind === 'add' && (
                <ReasonModal
                    key={modal.key}
                    title="Add a staff member the list omitted"
                    confirmLabel="Add to the list"
                    askFileNumber
                    onClose={() => setModal(null)}
                    onSubmit={async ({ fileNumber, reason }) => {
                        await addEntry(slug, examId, { fileNumber, reason });
                        toast.success(`${fileNumber} was added to the list.`);
                        setModal(null);
                        refresh();
                    }}
                />
            )}
            {['include', 'exclude', 'clear'].includes(modal?.kind) && (
                <ReasonModal
                    key={modal.key}
                    title={
                        modal.kind === 'include'
                            ? `Include ${modal.entry.full_name}`
                            : modal.kind === 'exclude'
                              ? `Exclude ${modal.entry.full_name}`
                              : `Undo the decision on ${modal.entry.full_name}`
                    }
                    confirmLabel={modal.kind === 'include' ? 'Include' : modal.kind === 'exclude' ? 'Exclude' : 'Undo decision'}
                    onClose={() => setModal(null)}
                    onSubmit={async ({ reason }) => {
                        await decideEntry(slug, examId, modal.entry.id, modal.kind, reason);
                        toast.success('The entry was updated.');
                        setModal(null);
                        refresh();
                    }}
                />
            )}
            {modal?.kind === 'return' && (
                <ReasonModal
                    key={modal.key}
                    title="Return the list to the officers"
                    confirmLabel="Return to draft"
                    onClose={() => setModal(null)}
                    onSubmit={async ({ reason }) => {
                        await returnEligibilityList(slug, examId, reason);
                        toast.success('The list was returned to draft.');
                        setModal(null);
                        refresh();
                    }}
                />
            )}
            {modal?.kind === 'reopen' && (
                <ReasonModal
                    key={modal.key}
                    title="Reopen the approved list"
                    confirmLabel="Reopen"
                    onClose={() => setModal(null)}
                    onSubmit={async ({ reason }) => {
                        await reopenEligibilityList(slug, examId, reason);
                        toast.success('The list was reopened. It must be approved again.');
                        setModal(null);
                        refresh();
                    }}
                />
            )}

            <ConfirmDialog
                open={Boolean(confirm)}
                title={
                    {
                        submit: 'Submit the list for approval?',
                        approve: 'Approve and publish the list?',
                        enrollAll: 'Enroll every eligible staff member?',
                        enrollSelected: `Enroll ${selected.length} selected staff?`,
                    }[confirm] ?? ''
                }
                message={
                    <p className="mb-0">
                        {
                            {
                                submit: 'Officers can no longer change it unless the approver returns it.',
                                approve: 'The list is published on the notice board and locked. Only a superuser can reopen it.',
                                enrollAll:
                                    'Each eligible staff member not yet enrolled gets an approved registration. Officers or administrators who are enrolled lose their admin roles until the Institution Administrator restores them.',
                                enrollSelected:
                                    'Each selected staff member gets an approved registration. Officers or administrators who are enrolled lose their admin roles until the Institution Administrator restores them.',
                            }[confirm]
                        }
                    </p>
                }
                confirmLabel={{ submit: 'Submit', approve: 'Approve', enrollAll: 'Enroll all', enrollSelected: 'Enroll selected' }[confirm]}
                tone="primary"
                busy={busy}
                onConfirm={() => {
                    if (confirm === 'submit') run(() => submitEligibilityList(slug, examId), 'The list was submitted for approval.');
                    if (confirm === 'approve') run(() => approveEligibilityList(slug, examId), 'The list was approved and published.');
                    if (confirm === 'enrollAll')
                        run(() => enrollEligibilityList(slug, examId), (r) => `${r.enrolled} enrolled, ${r.skipped} skipped.`);
                    if (confirm === 'enrollSelected')
                        run(() => enrollEligibilityList(slug, examId, selected), (r) => `${r.enrolled} enrolled, ${r.skipped} skipped.`);
                }}
                onCancel={() => !busy && setConfirm(null)}
            />

            <p className="mt-3">
                <Link to={routePaths.admin.examinationDetail(examId)}>Back to the examination</Link>
            </p>
        </>
    );
}

export default withInstitution(EligibilityListPage, 'Loading the eligibility list…');
