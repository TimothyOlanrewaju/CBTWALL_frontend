import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiLayers, FiPlus, FiTrash2, FiUsers } from 'react-icons/fi';

import { normalizeError } from '../../api/client';
import {
    createPartQuestion,
    deletePartQuestion,
    listPartQuestions,
    updatePartQuestion,
} from '../../api/questions';
import ActiveBadge from '../../components/ActiveBadge';
import ConfirmDialog from '../../components/ConfirmDialog';
import DataTable from '../../components/DataTable';
import EmptyState from '../../components/EmptyState';
import ErrorState from '../../components/ErrorState';
import FormErrorAlert from '../../components/FormErrorAlert';
import FormField from '../../components/FormField';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import useToast from '../../components/toast/useToast';
import useCatalogue from '../../hooks/useCatalogue';
import routePaths from '../../routes/routePaths';
import AudienceRulesModal from './AudienceRulesModal';
import PartPicker from './PartPicker';
import { validateMarksOverride } from './questionForm';

function AssignModal({ slug, question, examParts, onClose, onSaved }) {
    const toast = useToast();
    const [value, setValue] = useState({ examination: '', part: '' });
    const [marks, setMarks] = useState('');
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (submitting) return;
        const clientErrors = {};
        if (!value.examination) clientErrors.examination = 'Select the examination.';
        if (!value.part) clientErrors.part = 'Select the part.';
        const marksError = validateMarksOverride(marks);
        if (marksError) clientErrors.marks_override = marksError;
        setErrors(clientErrors);
        if (Object.keys(clientErrors).length) return;

        setSubmitting(true);
        setFormError(null);
        try {
            // Place the question after the part's existing questions.
            const existing = await listPartQuestions(slug, { part: value.part });
            const order = existing.reduce((max, pq) => Math.max(max, pq.order), 0) + 1;
            await createPartQuestion(slug, {
                part: Number(value.part),
                question: question.id,
                order,
                marks_override: marks.trim() || null,
                is_active: true,
            });
            toast.success('Question assigned to the part.');
            onSaved();
        } catch (err) {
            const normalized = normalizeError(err);
            const { question: questionError, ...rest } = normalized.fieldErrors;
            setErrors({ ...rest, part: rest.part ?? questionError });
            setFormError({ message: normalized.message, status: normalized.status });
            setSubmitting(false);
        }
    };

    return (
        <Modal
            open
            size="lg"
            title="Assign to an examination part"
            onClose={onClose}
            busy={submitting}
            footer={
                <>
                    <button type="button" className="btn btn-outline-secondary" onClick={onClose} disabled={submitting}>
                        Cancel
                    </button>
                    <button type="submit" form="assign-form" className="btn btn-primary" disabled={submitting}>
                        {submitting && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
                        {submitting ? 'Assigning…' : 'Assign'}
                    </button>
                </>
            }
        >
            <form id="assign-form" noValidate onSubmit={handleSubmit}>
                <FormErrorAlert message={formError?.message} status={formError?.status} />
                <PartPicker
                    idPrefix="assign"
                    examParts={examParts}
                    value={value}
                    errors={errors}
                    required
                    disabled={submitting}
                    onChange={(v) => {
                        setValue(v);
                        setErrors({});
                    }}
                />
                <div className="row g-3 mt-0">
                    <div className="col-md-6">
                        <FormField
                            id="assign-marks"
                            type="number"
                            min="0.01"
                            step="0.01"
                            inputMode="decimal"
                            label="Marks override"
                            hint="Optional. Leave blank to use the part's marks per question."
                            value={marks}
                            error={errors.marks_override}
                            disabled={submitting}
                            onChange={(e) => setMarks(e.target.value)}
                        />
                    </div>
                </div>
            </form>
        </Modal>
    );
}

/**
 * The question's assignments to examination parts (QST-013).
 * assignmentsApi: useApi result for listPartQuestions({ question }) owned by the page.
 */
function AssignmentsCard({ slug, question, examParts, assignmentsApi }) {
    const toast = useToast();
    const catalogue = useCatalogue(slug);
    const [audienceFor, setAudienceFor] = useState(null); // { assignment, exam, key }
    const { loading, data, error, reload } = assignmentsApi;
    const [modalKey, setModalKey] = useState(null);
    const [toRemove, setToRemove] = useState(null);
    const [busyId, setBusyId] = useState(null);

    const toggleActive = async (pq) => {
        setBusyId(pq.id);
        try {
            await updatePartQuestion(slug, pq.id, { is_active: !pq.is_active });
            toast.success(pq.is_active ? 'Assignment marked inactive.' : 'Assignment marked active.');
            reload();
        } catch (err) {
            toast.error(normalizeError(err).message);
        } finally {
            setBusyId(null);
        }
    };

    const handleRemove = async () => {
        setBusyId(toRemove.id);
        try {
            await deletePartQuestion(slug, toRemove.id);
            toast.success('Question removed from the part.');
            reload();
        } catch (err) {
            toast.error(normalizeError(err).message);
        } finally {
            setBusyId(null);
            setToRemove(null);
        }
    };

    const partLabel = (partId) => {
        const part = examParts.partsById.get(partId);
        return part ? { exam: part.examinationTitle, examId: part.examinationId, part: part.name } : null;
    };

    const columns = [
        {
            key: 'part',
            header: 'Examination / part',
            render: (pq) => {
                const label = partLabel(pq.part);
                return label ? (
                    <div>
                        <Link to={routePaths.admin.examinationDetail(label.examId)} className="title-cell__link">
                            {label.exam}
                        </Link>
                        <div className="cell-subtext">{label.part}</div>
                    </div>
                ) : (
                    `Part #${pq.part}`
                );
            },
        },
        { key: 'order', header: 'Order' },
        {
            key: 'marks_override',
            header: 'Marks',
            render: (pq) => pq.marks_override ?? <span className="cell-subtext">Part default</span>,
        },
        {
            key: 'audience',
            header: 'Who receives it',
            render: (pq) =>
                (pq.audience_rules ?? []).length === 0 ? (
                    <span className="cell-subtext">Everyone in the part</span>
                ) : (
                    <ul className="list-unstyled mb-0">
                        {pq.audience_rules.map((r) => (
                            <li key={r.id} className="cell-subtext">
                                {r.description}
                            </li>
                        ))}
                    </ul>
                ),
        },
        { key: 'is_active', header: 'Status', render: (pq) => <ActiveBadge active={pq.is_active} /> },
        {
            key: 'actions',
            header: 'Actions',
            hideLabel: true,
            className: 'text-end',
            render: (pq) => (
                <div className="row-actions">
                    <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => setAudienceFor({ assignment: pq, exam: examParts.partsById.get(pq.part)?.examination, key: `${pq.id}-${Date.now()}` })}>
                        <FiUsers aria-hidden="true" className="me-1" />
                        Audience
                    </button>
                    <button
                        type="button"
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => toggleActive(pq)}
                        disabled={busyId === pq.id}
                    >
                        {pq.is_active ? 'Mark inactive' : 'Mark active'}
                    </button>
                    <button
                        type="button"
                        className="btn btn-sm btn-icon btn-icon--danger"
                        aria-label="Remove from part"
                        title="Remove from part"
                        onClick={() => setToRemove(pq)}
                    >
                        <FiTrash2 aria-hidden="true" />
                    </button>
                </div>
            ),
        },
    ];

    return (
        <section className="cbt-card">
            <div className="cbt-card__header">
                <h2 className="cbt-card__title">
                    Examination parts <span className="count-pill">{data?.length ?? 0}</span>
                </h2>
                <button type="button" className="btn btn-primary" onClick={() => setModalKey(`assign-${Date.now()}`)}>
                    <FiPlus aria-hidden="true" className="me-2" />
                    Assign to part
                </button>
            </div>
            {loading && <LoadingSpinner label="Loading assignments…" />}
            {error && <ErrorState error={error} onRetry={reload} title="Could not load assignments" />}
            {data && data.length === 0 && (
                <EmptyState
                    icon={FiLayers}
                    title="Not assigned"
                    message="This question is not assigned to any examination part yet."
                />
            )}
            {data && data.length > 0 && (
                <DataTable caption="Part assignments" columns={columns} rows={data} rowKey={(pq) => pq.id} />
            )}
            <p className="card-note">
                Each candidate receives questions from the assignments whose audience includes them; with no rules, an
                assignment reaches everyone in the part. In fixed selection those are taken in order; in random selection
                they form the pool.
            </p>

            {modalKey && (
                <AssignModal
                    key={modalKey}
                    slug={slug}
                    question={question}
                    examParts={examParts}
                    onClose={() => setModalKey(null)}
                    onSaved={() => {
                        setModalKey(null);
                        reload();
                    }}
                />
            )}

            {audienceFor && (
                <AudienceRulesModal
                    key={audienceFor.key}
                    slug={slug}
                    assignment={audienceFor.assignment}
                    exam={audienceFor.exam}
                    catalogue={catalogue}
                    onClose={() => setAudienceFor(null)}
                    onChanged={reload}
                />
            )}

            <ConfirmDialog
                open={Boolean(toRemove)}
                title="Remove from part?"
                message={
                    <p className="mb-0">
                        The question will be removed from this examination part. Assignments already used in an attempt
                        cannot be removed; mark them inactive instead.
                    </p>
                }
                confirmLabel="Remove"
                busy={busyId === toRemove?.id}
                onConfirm={handleRemove}
                onCancel={() => busyId === null && setToRemove(null)}
            />
        </section>
    );
}

export default AssignmentsCard;
