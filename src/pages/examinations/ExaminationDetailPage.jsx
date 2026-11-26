import { useCallback, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiAlertTriangle, FiBarChart2, FiCheck, FiEdit2, FiHelpCircle, FiLayers, FiMinus, FiPlus } from 'react-icons/fi';

import { getExamination, updateExamination } from '../../api/examinations';
import { listPartQuestions } from '../../api/questions';
import { normalizeError } from '../../api/client';
import Breadcrumbs from '../../components/Breadcrumbs';
import ConfirmDialog from '../../components/ConfirmDialog';
import DataTable from '../../components/DataTable';
import EmptyState from '../../components/EmptyState';
import ErrorState from '../../components/ErrorState';
import LoadingSpinner from '../../components/LoadingSpinner';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import useToast from '../../components/toast/useToast';
import { EXAM_STATUS, NAVIGATION_MODE, SELECTION_MODE, labelFor } from '../../constants/examinations';
import useApi from '../../hooks/useApi';
import routePaths from '../../routes/routePaths';
import { formatDateTime, formatMinutes } from '../../utils/format';
import EligibilityCard from './EligibilityCard';
import PartFormModal from './PartFormModal';

import './examinations.css';

function YesNo({ value }) {
    return value ? (
        <span className="yes-no">
            <FiCheck aria-hidden="true" /> Yes
        </span>
    ) : (
        <span className="yes-no yes-no--no">
            <FiMinus aria-hidden="true" /> No
        </span>
    );
}

function sortParts(parts) {
    return [...parts].sort((a, b) => a.order - b.order);
}

function ExaminationDetail({ exam, onExamChange }) {
    const toast = useToast();

    const [selectedStatus, setSelectedStatus] = useState(exam.status);
    const [confirmStatus, setConfirmStatus] = useState(false);
    const [busy, setBusy] = useState(false);
    const [partModal, setPartModal] = useState(null); // { part: object | null, key }

    const parts = sortParts(exam.parts || []);
    const nextOrder = parts.reduce((max, p) => Math.max(max, p.order), 0) + 1;

    // Questions a part can actually use: active assignments of active questions
    // (the same pool the backend draws from when an attempt starts).
    const assignmentsApi = useApi(useCallback(() => listPartQuestions({ is_active: true }), []));
    const activeCounts = useMemo(() => {
        const byPart = new Map();
        (assignmentsApi.data ?? []).forEach((pq) => {
            if (pq.question_detail?.is_active === false) return;
            byPart.set(pq.part, (byPart.get(pq.part) ?? 0) + 1);
        });
        return { loading: assignmentsApi.loading, error: assignmentsApi.error, byPart };
    }, [assignmentsApi.data, assignmentsApi.loading, assignmentsApi.error]);

    const changeStatus = async () => {
        setBusy(true);
        try {
            const updated = await updateExamination(exam.id, { status: selectedStatus });
            onExamChange(() => updated);
            toast.success(`Status changed to ${labelFor(EXAM_STATUS, updated.status)}.`);
        } catch (err) {
            toast.error(normalizeError(err).message);
        } finally {
            setConfirmStatus(false);
            setBusy(false);
        }
    };

    const handlePartSaved = (saved) => {
        onExamChange((current) => {
            const exists = current.parts.some((p) => p.id === saved.id);
            return {
                ...current,
                parts: exists ? current.parts.map((p) => (p.id === saved.id ? saved : p)) : [...current.parts, saved],
            };
        });
        setPartModal(null);
    };

    const partColumns = [
        { key: 'order', header: 'Order', className: 'text-nowrap' },
        {
            key: 'name',
            header: 'Part',
            render: (p) => (
                <div>
                    <div className="fw-semibold">{p.name}</div>
                    {p.description && <div className="cell-subtext">{p.description}</div>}
                </div>
            ),
        },
        {
            key: 'question_count',
            header: 'Questions (ready / required)',
            render: (p) => {
                if (activeCounts.loading) return <span className="cell-subtext">Loading…</span>;
                if (activeCounts.error) return `— / ${p.question_count}`;
                const ready = activeCounts.byPart.get(p.id) ?? 0;
                const short = ready < p.question_count;
                return (
                    <div>
                        <span className={short ? 'fw-semibold' : undefined}>
                            {ready} / {p.question_count}
                        </span>
                        {short && (
                            <div>
                                <span className="short-warning">
                                    <FiAlertTriangle aria-hidden="true" /> {p.question_count - ready} more needed
                                </span>
                            </div>
                        )}
                    </div>
                );
            },
        },
        { key: 'marks_per_question', header: 'Marks / question' },
        {
            key: 'duration_minutes',
            header: 'Time limit',
            render: (p) => (p.duration_minutes ? formatMinutes(p.duration_minutes) : 'Overall timer'),
        },
        { key: 'is_required', header: 'Required', render: (p) => <YesNo value={p.is_required} /> },
        { key: 'is_active', header: 'Active', render: (p) => <YesNo value={p.is_active} /> },
        {
            key: 'actions',
            header: 'Actions',
            hideLabel: true,
            className: 'text-end',
            render: (p) => (
                <div className="row-actions">
                    <Link
                        to={`${routePaths.admin.questions}?examination=${exam.id}&part=${p.id}`}
                        className="btn btn-sm btn-outline-primary"
                    >
                        <FiHelpCircle aria-hidden="true" className="me-1" />
                        Manage questions
                        <span className="visually-hidden"> for {p.name}</span>
                    </Link>
                    <button
                        type="button"
                        className="btn btn-sm btn-icon"
                        aria-label={`Edit part ${p.name}`}
                        title="Edit part"
                        onClick={() => setPartModal({ part: p, key: `edit-${p.id}-${Date.now()}` })}
                    >
                        <FiEdit2 aria-hidden="true" />
                    </button>
                </div>
            ),
        },
    ];

    return (
        <>
            <PageHeader
                title={exam.title}
                subtitle={`Examination year ${exam.year}`}
                actions={
                    <>
                        <Link
                            to={`${routePaths.admin.results}?examination=${exam.id}`}
                            className="btn btn-outline-primary"
                        >
                            <FiBarChart2 aria-hidden="true" className="me-2" />
                            View results
                        </Link>
                        <Link to={routePaths.admin.examinationEdit(exam.id)} className="btn btn-primary">
                            <FiEdit2 aria-hidden="true" className="me-2" />
                            Edit examination
                        </Link>
                    </>
                }
            />

            <div className="row g-4 mb-4">
                <div className="col-xl-8">
                    <section className="cbt-card h-100">
                        <div className="cbt-card__header">
                            <h2 className="cbt-card__title">Configuration</h2>
                            <StatusBadge status={exam.status} />
                        </div>
                        <div className="cbt-card__body">
                            <dl className="detail-list">
                                <div className="detail-list__wide">
                                    <dt>Institution</dt>
                                    <dd>{exam.institution_name || '—'}</dd>
                                </div>
                                <div>
                                    <dt>Scheduled start</dt>
                                    <dd>{formatDateTime(exam.scheduled_start) || 'Not scheduled'}</dd>
                                </div>
                                <div>
                                    <dt>Scheduled end</dt>
                                    <dd>{formatDateTime(exam.scheduled_end) || 'Not scheduled'}</dd>
                                </div>
                                <div>
                                    <dt>Attempt duration</dt>
                                    <dd>{formatMinutes(exam.duration_minutes)}</dd>
                                </div>
                                <div>
                                    <dt>Maximum attempts</dt>
                                    <dd>{exam.max_attempts ?? '—'}</dd>
                                </div>
                                <div>
                                    <dt>Pass mark</dt>
                                    <dd>{exam.pass_mark}%</dd>
                                </div>
                                <div>
                                    <dt>Navigation mode</dt>
                                    <dd>{labelFor(NAVIGATION_MODE, exam.navigation_mode)}</dd>
                                </div>
                                <div>
                                    <dt>Question selection</dt>
                                    <dd>{labelFor(SELECTION_MODE, exam.question_selection_mode)}</dd>
                                </div>
                                <div>
                                    <dt>Created</dt>
                                    <dd>{formatDateTime(exam.created_at)}</dd>
                                </div>
                                <div>
                                    <dt>Last updated</dt>
                                    <dd>{formatDateTime(exam.updated_at)}</dd>
                                </div>
                                <div className="detail-list__wide">
                                    <dt>Description</dt>
                                    <dd className="detail-list__prose">{exam.description || 'No description provided.'}</dd>
                                </div>
                            </dl>
                        </div>
                    </section>
                </div>

                <div className="col-xl-4">
                    <section className="cbt-card h-100">
                        <div className="cbt-card__header">
                            <h2 className="cbt-card__title">Status</h2>
                        </div>
                        <div className="cbt-card__body">
                            <p className="mb-3 text-body">
                                Current status: <StatusBadge status={exam.status} />
                            </p>
                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    setConfirmStatus(true);
                                }}
                            >
                                <label htmlFor="exam-status-change" className="form-label">
                                    New status
                                </label>
                                <select
                                    id="exam-status-change"
                                    className="form-select mb-3"
                                    value={selectedStatus}
                                    onChange={(e) => setSelectedStatus(e.target.value)}
                                >
                                    {EXAM_STATUS.map((s) => (
                                        <option key={s.value} value={s.value}>
                                            {s.label}
                                        </option>
                                    ))}
                                </select>
                                <button
                                    type="submit"
                                    className="btn btn-outline-primary w-100"
                                    disabled={selectedStatus === exam.status}
                                >
                                    Update status
                                </button>
                            </form>
                        </div>
                    </section>
                </div>
            </div>

            <section className="cbt-card mb-4">
                <div className="cbt-card__header">
                    <h2 className="cbt-card__title">
                        Parts <span className="count-pill">{parts.length}</span>
                    </h2>
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => setPartModal({ part: null, key: `new-${Date.now()}` })}
                    >
                        <FiPlus aria-hidden="true" className="me-2" />
                        Add part
                    </button>
                </div>
                {parts.length === 0 ? (
                    <EmptyState
                        icon={FiLayers}
                        title="No parts yet"
                        message="Add a part to structure this examination."
                    />
                ) : (
                    <DataTable caption="Examination parts" columns={partColumns} rows={parts} rowKey={(p) => p.id} />
                )}
                <p className="card-note">
                    “Ready” counts active questions assigned to the part. A candidate can start only when every part
                    has at least its required number. Use “Manage questions” to add or assign questions to a part.
                </p>
            </section>

            {exam.institution_slug && <EligibilityCard exam={exam} />}

            {partModal && (
                <PartFormModal
                    key={partModal.key}
                    examinationId={exam.id}
                    part={partModal.part}
                    nextOrder={nextOrder}
                    onClose={() => setPartModal(null)}
                    onSaved={handlePartSaved}
                />
            )}

            <ConfirmDialog
                open={confirmStatus}
                title="Change examination status?"
                message={
                    <p className="mb-0">
                        Change the status of <strong>{exam.title}</strong> from{' '}
                        <strong>{labelFor(EXAM_STATUS, exam.status)}</strong> to{' '}
                        <strong>{labelFor(EXAM_STATUS, selectedStatus)}</strong>?
                    </p>
                }
                confirmLabel="Change status"
                tone={selectedStatus === 'ARCHIVED' ? 'danger' : 'primary'}
                busy={busy}
                onConfirm={changeStatus}
                onCancel={() => !busy && setConfirmStatus(false)}
            />
        </>
    );
}

function ExaminationDetailPage() {
    const { id } = useParams();
    const request = useCallback(() => getExamination(id), [id]);
    const { loading, data: exam, error, reload, setData } = useApi(request);

    return (
        <>
            <Breadcrumbs
                items={[
                    { label: 'Dashboard', to: routePaths.admin.dashboard },
                    { label: 'Examinations', to: routePaths.admin.examinations },
                    { label: exam ? exam.title : 'Details' },
                ]}
            />
            {loading && (
                <div className="cbt-card">
                    <LoadingSpinner label="Loading examination…" />
                </div>
            )}
            {error && (
                <div className="cbt-card">
                    <ErrorState error={error} onRetry={reload} title="Could not load the examination" />
                </div>
            )}
            {exam && <ExaminationDetail key={exam.id} exam={exam} onExamChange={setData} />}
        </>
    );
}

export default ExaminationDetailPage;
