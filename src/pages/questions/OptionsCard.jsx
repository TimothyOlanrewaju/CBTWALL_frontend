import { useState } from 'react';
import { FiCheckCircle, FiEdit2, FiPlus, FiTrash2 } from 'react-icons/fi';

import { normalizeError } from '../../api/client';
import { createOption, deleteOption, updateOption } from '../../api/questions';
import ConfirmDialog from '../../components/ConfirmDialog';
import FormErrorAlert from '../../components/FormErrorAlert';
import FormField from '../../components/FormField';
import Modal from '../../components/Modal';
import useToast from '../../components/toast/useToast';

const letter = (index) => String.fromCharCode(65 + index);

function OptionFormModal({ slug, question, option, nextOrder, onClose, onSaved }) {
    const toast = useToast();
    const isEdit = Boolean(option);
    const [text, setText] = useState(option?.text ?? '');
    const [isCorrect, setIsCorrect] = useState(option?.is_correct ?? false);
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (submitting) return;
        if (!text.trim()) {
            setErrors({ text: 'Enter the option text.' });
            return;
        }
        setSubmitting(true);
        setFormError(null);
        try {
            if (isEdit) await updateOption(slug, option.id, { text: text.trim(), is_correct: isCorrect });
            else await createOption(slug, { question: question.id, text: text.trim(), order: nextOrder, is_correct: isCorrect });
            toast.success(isEdit ? 'Option updated.' : 'Option added.');
            onSaved();
        } catch (err) {
            const normalized = normalizeError(err);
            setErrors(normalized.fieldErrors);
            setFormError({ message: normalized.message, status: normalized.status });
            setSubmitting(false);
        }
    };

    return (
        <Modal
            open
            title={isEdit ? 'Edit option' : 'Add option'}
            onClose={onClose}
            busy={submitting}
            footer={
                <>
                    <button type="button" className="btn btn-outline-secondary" onClick={onClose} disabled={submitting}>
                        Cancel
                    </button>
                    <button type="submit" form="option-form" className="btn btn-primary" disabled={submitting}>
                        {submitting && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
                        {submitting ? 'Saving…' : isEdit ? 'Save option' : 'Add option'}
                    </button>
                </>
            }
        >
            <form id="option-form" noValidate onSubmit={handleSubmit}>
                <FormErrorAlert message={formError?.message} status={formError?.status} />
                <FormField
                    id="option-text"
                    as="textarea"
                    rows={3}
                    label="Option text"
                    required
                    value={text}
                    error={errors.text}
                    disabled={submitting}
                    onChange={(e) => {
                        setText(e.target.value);
                        setErrors((er) => ({ ...er, text: undefined }));
                    }}
                />
                <FormField
                    id="option-correct"
                    as="checkbox"
                    className="mt-3"
                    label="This is the correct answer"
                    checked={isCorrect}
                    error={errors.is_correct}
                    disabled={submitting}
                    hint="Marking this option correct un-marks the current correct option."
                    onChange={(e) => setIsCorrect(e.target.checked)}
                />
            </form>
        </Modal>
    );
}

/** Answer options of a saved question: add, edit, mark correct, delete. */
function OptionsCard({ slug, question, onChanged }) {
    const toast = useToast();
    const options = [...(question.options ?? [])].sort((a, b) => a.order - b.order);
    const nextOrder = options.reduce((max, o) => Math.max(max, o.order), 0) + 1;

    const [modal, setModal] = useState(null); // { option | null, key }
    const [toDelete, setToDelete] = useState(null);
    const [busyId, setBusyId] = useState(null);

    const markCorrect = async (option) => {
        setBusyId(option.id);
        try {
            await updateOption(slug, option.id, { is_correct: true });
            toast.success(`Option ${letter(options.indexOf(option))} is now the correct answer.`);
            onChanged();
        } catch (err) {
            toast.error(normalizeError(err).message);
        } finally {
            setBusyId(null);
        }
    };

    const handleDelete = async () => {
        setBusyId(toDelete.id);
        try {
            await deleteOption(slug, toDelete.id);
            toast.success('Option deleted.');
            onChanged();
        } catch (err) {
            toast.error(normalizeError(err).message);
        } finally {
            setBusyId(null);
            setToDelete(null);
        }
    };

    return (
        <section className="cbt-card mb-4">
            <div className="cbt-card__header">
                <h2 className="cbt-card__title">
                    Answer options <span className="count-pill">{options.length}</span>
                </h2>
                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setModal({ option: null, key: `new-${Date.now()}` })}
                >
                    <FiPlus aria-hidden="true" className="me-2" />
                    Add option
                </button>
            </div>
            <div className="cbt-card__body">
                {options.length === 0 ? (
                    <p className="mb-0 text-muted-custom">This question has no options yet.</p>
                ) : (
                    <ol className="list-unstyled d-flex flex-column gap-2 mb-0">
                        {options.map((option, index) => (
                            <li
                                key={option.id}
                                className={`option-row${option.is_correct ? ' option-row--correct' : ''}`}
                            >
                                <div className="option-row__letter" aria-hidden="true">
                                    {letter(index)}
                                </div>
                                <div className="option-row__body">
                                    <span className="visually-hidden">Option {letter(index)}: </span>
                                    <p className="question-text">{option.text}</p>
                                    {option.is_correct && (
                                        <span className="option-row__correct-tag ms-0 mt-1">
                                            <FiCheckCircle aria-hidden="true" /> Correct answer
                                        </span>
                                    )}
                                </div>
                                <div className="row-actions flex-shrink-0">
                                    {!option.is_correct && (
                                        <button
                                            type="button"
                                            className="btn btn-sm btn-outline-success"
                                            onClick={() => markCorrect(option)}
                                            disabled={busyId === option.id}
                                        >
                                            Mark correct
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-icon"
                                        aria-label={`Edit option ${letter(index)}`}
                                        title="Edit option"
                                        onClick={() => setModal({ option, key: `edit-${option.id}-${Date.now()}` })}
                                    >
                                        <FiEdit2 aria-hidden="true" />
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-icon btn-icon--danger"
                                        aria-label={`Delete option ${letter(index)}`}
                                        title="Delete option"
                                        onClick={() => setToDelete(option)}
                                    >
                                        <FiTrash2 aria-hidden="true" />
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ol>
                )}
            </div>

            {modal && (
                <OptionFormModal
                    key={modal.key}
                    slug={slug}
                    question={question}
                    option={modal.option}
                    nextOrder={nextOrder}
                    onClose={() => setModal(null)}
                    onSaved={() => {
                        setModal(null);
                        onChanged();
                    }}
                />
            )}

            <ConfirmDialog
                open={Boolean(toDelete)}
                title="Delete option?"
                message={
                    <p className="mb-0">
                        This option will be permanently deleted. The last correct option of a question cannot be
                        deleted.
                    </p>
                }
                confirmLabel="Delete option"
                busy={busyId === toDelete?.id}
                onConfirm={handleDelete}
                onCancel={() => busyId === null && setToDelete(null)}
            />
        </section>
    );
}

export default OptionsCard;
