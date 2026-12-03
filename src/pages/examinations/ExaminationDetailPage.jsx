import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
    FiAlertTriangle,
    FiBarChart2,
    FiCheckCircle,
    FiClipboard,
    FiEdit2,
    FiHelpCircle,
    FiLayers,
    FiPlus,
    FiRefreshCw,
    FiTrash2,
} from 'react-icons/fi';

import { deleteExaminationClass, getExamination, getReadiness, updateExamination } from '../../api/examinations';
import { normalizeError } from '../../api/client';
import { can } from '../../auth/access';
import useAuth from '../../auth/useAuth';
import ActiveBadge from '../../components/ActiveBadge';
import Breadcrumbs from '../../components/Breadcrumbs';
import ConfirmDialog from '../../components/ConfirmDialog';
import DataTable from '../../components/DataTable';
import EmptyState from '../../components/EmptyState';
import ErrorState from '../../components/ErrorState';
import InstitutionGate from '../../components/InstitutionGate';
import LoadingSpinner from '../../components/LoadingSpinner';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import useToast from '../../components/toast/useToast';
import {
    CANDIDATE_CATEGORY,
    EXAM_STATUS,
    EXAM_TYPE,
    SELECTION_MODE,
    labelFor,
} from '../../constants/examinations';
import useApi from '../../hooks/useApi';
import useCatalogue from '../../hooks/useCatalogue';
import useSelectedInstitution from '../../hooks/useSelectedInstitution';
import routePaths from '../../routes/routePaths';
import { formatDateTime, formatMinutes } from '../../utils/format';
import ClassFormModal from './ClassFormModal';
import { classKindFor } from './examinationForm';
import PartFormModal from './PartFormModal';

import './examinations.css';

function ReadinessIssues({ readiness }) {
    if (!readiness) return null;
    if (readiness.ready) {
        return (
            <p className="mb-0">
                <FiCheckCircle aria-hidden="true" className="me-1" />
                Every candidate group can fill every part ({readiness.audiences_checked} checked, from{' '}
                {readiness.basis === 'registrations' ? 'the registered candidates' : 'the configuration'}).
            </p>
        );
    }
    return (
        <>
            <p>
                <FiAlertTriangle aria-hidden="true" className="me-1" />
                <strong>{readiness.issues.length}</strong> part/candidate-group combination
                {readiness.issues.length === 1 ? ' does' : 's do'} not have enough questions (checked from{' '}
                {readiness.basis === 'registrations' ? 'the registered candidates' : 'the configuration'}). Those
                candidates could not start.
            </p>
            <DataTable
                caption="Readiness issues"
                rowKey={(issue) => `${issue.part.id}-${issue.audience.description}`}
                rows={readiness.issues}
                columns={[
                    { key: 'part', header: 'Part', render: (issue) => issue.part.name },
                    { key: 'audience', header: 'Candidates', render: (issue) => issue.audience.description },
                    {
                        key: 'count',
                        header: 'Registered',
                        render: (issue) => (issue.candidates == null ? '—' : issue.candidates),
                    },
                    {
                        key: 'available',
                        header: 'Questions (available / needed)',
                        render: (issue) => (
                            <span className="short-warning">
                                <FiAlertTriangle aria-hidden="true" /> {issue.available} / {issue.required}
                            </span>
                        ),
                    },
                ]}
            />
        </>
    );
}

function ExaminationDetail({ slug, exam, onExamChange }) {
    const toast = useToast();
    const { user } = useAuth();
    const allowed = (permission) => can(user, slug, permission);
    const catalogue = useCatalogue(slug);
    const kind = classKindFor(exam.exam_type);

    const readinessRequest = useCallback(() => getReadiness(slug, exam.id), [slug, exam.id]);
    const readiness = useApi(readinessRequest);

    const [selectedStatus, setSelectedStatus] = useState(exam.status);
    const [confirmStatus, setConfirmStatus] = useState(false);
    const [busy, setBusy] = useState(false);
    const [partModal, setPartModal] = useState(null); // { part, key }
    const [classModal, setClassModal] = useState(null); // { item, key }
    const [removing, setRemoving] = useState(null); // class to remove

    const parts = [...(exam.parts || [])].sort((a, b) => a.order - b.order);
    const classes = exam.classes || [];
    const nextOrder = parts.reduce((max, p) => Math.max(max, p.order), 0) + 1;
    const noun = kind === 'GRADE' ? 'grade class' : 'profession stream';

    const changeStatus = async () => {
        setBusy(true);
        try {
            const updated = await updateExamination(slug, exam.id, { status: selectedStatus });
            onExamChange(() => updated);
            toast.success(`Status changed to ${labelFor(EXAM_STATUS, updated.status)}.`);
        } catch (err) {
            toast.error(normalizeError(err).message);
        } finally {
            setConfirmStatus(false);
            setBusy(false);
        }
    };

    const removeClass = async () => {
        setBusy(true);
        try {
            await deleteExaminationClass(slug, exam.id, removing.id);
            onExamChange((current) => ({ ...current, classes: current.classes.filter((c) => c.id !== removing.id) }));
            toast.success(`${removing.label} was removed.`);
            readiness.reload();
        } catch (err) {
            toast.error(normalizeError(err).message);
        } finally {
            setRemoving(null);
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
        readiness.reload();
    };

    const handleClassSaved = (saved) => {
        onExamChange((current) => {
            const exists = current.classes.some((c) => c.id === saved.id);
            return {
                ...current,
                classes: exists ? current.classes.map((c) => (c.id === saved.id ? saved : c)) : [...current.classes, saved],
            };
        });
        setClassModal(null);
        readiness.reload();
    };

    const classColumns = [
        { key: 'label', header: kind === 'GRADE' ? 'Class' : 'Stream', render: (c) => <span className="fw-semibold">{c.label}</span> },
        {
            key: 'pass',
            header: 'Pass mark',
            render: (c) => (c.pass_mark != null ? `${c.pass_mark}% (own)` : `${c.effective_pass_mark}% (exam's)`),
        },
        { key: 'active', header: 'Status', render: (c) => <ActiveBadge active={c.is_active} /> },
        {
            key: 'actions',
            header: 'Actions',
            hideLabel: true,
            className: 'text-end',
            render: (c) => (
                <div className="row-actions">
                    {allowed('examinations.change_examinationclass') && (
                        <button
                            type="button"
                            className="btn btn-sm btn-icon"
                            aria-label={`Edit ${c.label}`}
                            title="Edit pass mark or status"
                            onClick={() => setClassModal({ item: c, key: `edit-${c.id}-${Date.now()}` })}
                        >
                            <FiEdit2 aria-hidden="true" />
                        </button>
                    )}
                    {allowed('examinations.delete_examinationclass') && exam.status === 'DRAFT' && (
                        <button
                            type="button"
                            className="btn btn-sm btn-icon"
                            aria-label={`Remove ${c.label}`}
                            title="Remove (draft examinations only)"
                            onClick={() => setRemoving(c)}
                        >
                            <FiTrash2 aria-hidden="true" />
                        </button>
                    )}
                </div>
            ),
        },
    ];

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
        { key: 'question_count', header: 'Questions per candidate' },
        { key: 'marks_per_question', header: 'Marks / question' },
        {
            key: 'is_active',
            header: 'Status',
            render: (p) => <ActiveBadge active={p.is_active} />,
        },
        {
            key: 'actions',
            header: 'Actions',
            hideLabel: true,
            className: 'text-end',
            render: (p) => (
                <div className="row-actions">
                    {allowed('questions.view_partquestion') && (
                        <Link
                            to={`${routePaths.admin.questionsByExam(exam.id)}?part=${p.id}`}
                            className="btn btn-sm btn-outline-primary"
                        >
                            <FiHelpCircle aria-hidden="true" className="me-1" />
                            Questions
                            <span className="visually-hidden"> for {p.name}</span>
                        </Link>
                    )}
                    {allowed('examinations.change_examinationpart') && (
                        <button
                            type="button"
                            className="btn btn-sm btn-icon"
                            aria-label={`Edit part ${p.name}`}
                            title="Edit part"
                            onClick={() => setPartModal({ part: p, key: `edit-${p.id}-${Date.now()}` })}
                        >
                            <FiEdit2 aria-hidden="true" />
                        </button>
                    )}
                </div>
            ),
        },
    ];

    const opening = selectedStatus === 'OPEN' && exam.status !== 'OPEN';

    return (
        <>
            <PageHeader
                title={exam.title}
                subtitle={`${labelFor(EXAM_TYPE, exam.exam_type)} · ${exam.year}`}
                actions={
                    <>
                        {exam.exam_type === 'PROMOTION' && allowed('candidates.view_eligibilitylist') && (
                            <Link to={routePaths.admin.eligibilityList(exam.id)} className="btn btn-outline-primary">
                                <FiClipboard aria-hidden="true" className="me-2" />
                                Eligibility list
                            </Link>
                        )}
                        {allowed('results.view_result') && (
                            <Link to={`${routePaths.admin.results}?examination=${exam.id}`} className="btn btn-outline-primary">
                                <FiBarChart2 aria-hidden="true" className="me-2" />
                                Results
                            </Link>
                        )}
                        {allowed('examinations.change_examination') && (
                            <Link to={routePaths.admin.examinationEdit(exam.id)} className="btn btn-primary">
                                <FiEdit2 aria-hidden="true" className="me-2" />
                                Edit
                            </Link>
                        )}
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
                                <div>
                                    <dt>Candidates</dt>
                                    <dd>{labelFor(CANDIDATE_CATEGORY, exam.candidate_category)}</dd>
                                </div>
                                <div>
                                    <dt>Question selection</dt>
                                    <dd>{labelFor(SELECTION_MODE, exam.question_selection_mode)}</dd>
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
                                    <dt>Duration</dt>
                                    <dd>{formatMinutes(exam.duration_minutes)} (one timer for all parts)</dd>
                                </div>
                                <div>
                                    <dt>Maximum attempts</dt>
                                    <dd>{exam.max_attempts}</dd>
                                </div>
                                <div>
                                    <dt>Pass mark</dt>
                                    <dd>{exam.pass_mark}%</dd>
                                </div>
                                <div>
                                    <dt>Violation limit</dt>
                                    <dd>Ends on violation {exam.max_violations}</dd>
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
                            {allowed('examinations.change_examination') ? (
                                <form
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        if (opening) readiness.reload();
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
                                    <p className="card-note px-0">
                                        Candidates can start only while the examination is Open and inside its scheduled
                                        window.
                                    </p>
                                </form>
                            ) : (
                                <p className="mb-0">Your role cannot change the status.</p>
                            )}
                        </div>
                    </section>
                </div>
            </div>

            <section className="cbt-card mb-4" aria-labelledby="classes-heading">
                <div className="cbt-card__header">
                    <h2 id="classes-heading" className="cbt-card__title">
                        {kind === 'GRADE' ? 'Grade classes' : 'Profession streams'}{' '}
                        <span className="count-pill">{classes.length}</span>
                    </h2>
                    {allowed('examinations.add_examinationclass') && (
                        <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() => setClassModal({ item: null, key: `new-${Date.now()}` })}
                        >
                            <FiPlus aria-hidden="true" className="me-2" />
                            Add {noun}
                        </button>
                    )}
                </div>
                {classes.length === 0 ? (
                    <EmptyState
                        icon={FiLayers}
                        title={kind === 'GRADE' ? 'No grade classes yet' : 'No profession streams'}
                        message={
                            kind === 'GRADE'
                                ? 'Add a class for each promotion step, for example CONHESS 8 → 9. A promotion examination cannot be published without one.'
                                : 'Without streams every candidate sits the same paper. Add streams to give professions their own questions.'
                        }
                    />
                ) : (
                    <DataTable caption={kind === 'GRADE' ? 'Grade classes' : 'Profession streams'} columns={classColumns} rows={classes} rowKey={(c) => c.id} />
                )}
            </section>

            <section className="cbt-card mb-4" aria-labelledby="readiness-heading">
                <div className="cbt-card__header">
                    <h2 id="readiness-heading" className="cbt-card__title">
                        Readiness
                    </h2>
                    <button type="button" className="btn btn-sm btn-outline-secondary" onClick={readiness.reload} disabled={readiness.loading}>
                        <FiRefreshCw aria-hidden="true" className="me-1" />
                        Check again
                    </button>
                </div>
                <div className="cbt-card__body">
                    {readiness.loading && <LoadingSpinner label="Checking the question pools…" />}
                    {readiness.error && <ErrorState error={readiness.error} onRetry={readiness.reload} title="Could not check readiness" />}
                    {readiness.data && <ReadinessIssues readiness={readiness.data} />}
                </div>
            </section>

            <section className="cbt-card mb-4" aria-labelledby="parts-heading">
                <div className="cbt-card__header">
                    <h2 id="parts-heading" className="cbt-card__title">
                        Parts <span className="count-pill">{parts.length}</span>
                    </h2>
                    {allowed('examinations.add_examinationpart') && (
                        <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() => setPartModal({ part: null, key: `new-${Date.now()}` })}
                        >
                            <FiPlus aria-hidden="true" className="me-2" />
                            Add part
                        </button>
                    )}
                </div>
                {parts.length === 0 ? (
                    <EmptyState icon={FiLayers} title="No parts yet" message="Add a part to structure this examination." />
                ) : (
                    <DataTable caption="Examination parts" columns={partColumns} rows={parts} rowKey={(p) => p.id} />
                )}
                <p className="card-note">
                    Candidates move freely between all parts under one timer. Use “Questions” to assign questions to a
                    part and target them with audience rules.
                </p>
            </section>

            {partModal && (
                <PartFormModal
                    key={partModal.key}
                    slug={slug}
                    examinationId={exam.id}
                    part={partModal.part}
                    nextOrder={nextOrder}
                    onClose={() => setPartModal(null)}
                    onSaved={handlePartSaved}
                />
            )}

            {classModal && (
                <ClassFormModal
                    key={classModal.key}
                    slug={slug}
                    exam={exam}
                    kind={kind}
                    item={classModal.item}
                    catalogue={catalogue}
                    onClose={() => setClassModal(null)}
                    onSaved={handleClassSaved}
                />
            )}

            <ConfirmDialog
                open={Boolean(removing)}
                title={`Remove ${removing?.label ?? noun}?`}
                message={<p className="mb-0">This {noun} will be removed from the examination.</p>}
                confirmLabel="Remove"
                busy={busy}
                onConfirm={removeClass}
                onCancel={() => !busy && setRemoving(null)}
            />

            <ConfirmDialog
                open={confirmStatus}
                title={opening ? 'Open the examination?' : 'Change examination status?'}
                message={
                    <>
                        <p>
                            Change the status of <strong>{exam.title}</strong> from{' '}
                            <strong>{labelFor(EXAM_STATUS, exam.status)}</strong> to{' '}
                            <strong>{labelFor(EXAM_STATUS, selectedStatus)}</strong>?
                        </p>
                        {opening && readiness.loading && <p className="mb-0">Checking the question pools…</p>}
                        {opening && readiness.data && !readiness.data.ready && (
                            <p className="mb-0 short-warning">
                                <FiAlertTriangle aria-hidden="true" /> The readiness check found{' '}
                                {readiness.data.issues.length} problem{readiness.data.issues.length === 1 ? '' : 's'}: some
                                candidates would not be able to start. Fix them first if you can.
                            </p>
                        )}
                        {opening && readiness.data?.ready && <p className="mb-0">The readiness check found no problems.</p>}
                    </>
                }
                confirmLabel={opening ? 'Open examination' : 'Change status'}
                tone={selectedStatus === 'ARCHIVED' ? 'danger' : 'primary'}
                busy={busy}
                onConfirm={changeStatus}
                onCancel={() => !busy && setConfirmStatus(false)}
            />
        </>
    );
}

function DetailLoader({ slug, id }) {
    const request = useCallback(() => getExamination(slug, id), [slug, id]);
    const { loading, data: exam, error, reload, setData } = useApi(request);

    return (
        <>
            <Breadcrumbs
                items={[
                    { label: 'Home', to: routePaths.admin.root },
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
            {exam && <ExaminationDetail key={exam.id} slug={slug} exam={exam} onExamChange={setData} />}
        </>
    );
}

function ExaminationDetailPage() {
    const { id } = useParams();
    const selection = useSelectedInstitution();
    return (
        <InstitutionGate selection={selection} loadingLabel="Loading examination…">
            {(slug) => <DetailLoader key={slug} slug={slug} id={id} />}
        </InstitutionGate>
    );
}

export default ExaminationDetailPage;
