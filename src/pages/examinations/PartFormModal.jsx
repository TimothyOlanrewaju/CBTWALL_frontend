import { useState } from 'react';

import { createExaminationPart, updateExaminationPart } from '../../api/examinations';
import { normalizeError } from '../../api/client';
import Modal from '../../components/Modal';
import useToast from '../../components/toast/useToast';
import useActivePartTypes from '../../hooks/useActivePartTypes';
import PartFields from './PartFields';
import { newPartValues, partToFormValues, partToPayload, validatePart } from './examinationForm';

/**
 * Add or edit a single ExaminationPart.
 * Render with a `key` so state resets each time it opens.
 */
function PartFormModal({ examinationId, part, nextOrder, onClose, onSaved }) {
    const toast = useToast();
    const partTypes = useActivePartTypes();
    const isEdit = Boolean(part);
    const [values, setValues] = useState(() => (part ? partToFormValues(part) : newPartValues(nextOrder)));
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const changeField = (name, value) => {
        setValues((v) => ({ ...v, [name]: value }));
        setErrors((e) => ({ ...e, [name]: undefined }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (submitting) return;
        setFormError('');

        const clientErrors = validatePart(values, { orderRequired: true });
        setErrors(clientErrors);
        if (Object.keys(clientErrors).length > 0) return;

        setSubmitting(true);
        try {
            const payload = partToPayload(values);
            const saved = isEdit
                ? await updateExaminationPart(part.id, payload)
                : await createExaminationPart({ ...payload, examination: examinationId });
            toast.success(isEdit ? `Part "${saved.name}" was updated.` : `Part "${saved.name}" was added.`);
            onSaved(saved);
        } catch (err) {
            const normalized = normalizeError(err);
            setErrors(normalized.fieldErrors);
            setFormError(normalized.message);
            setSubmitting(false);
        }
    };

    const formId = 'part-form';

    return (
        <Modal
            open
            size="lg"
            title={isEdit ? `Edit part: ${part.name}` : 'Add part'}
            onClose={onClose}
            busy={submitting}
            footer={
                <>
                    <button type="button" className="btn btn-outline-secondary" onClick={onClose} disabled={submitting}>
                        Cancel
                    </button>
                    <button type="submit" form={formId} className="btn btn-primary" disabled={submitting}>
                        {submitting && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
                        {submitting ? 'Saving…' : isEdit ? 'Save part' : 'Add part'}
                    </button>
                </>
            }
        >
            <form id={formId} noValidate onSubmit={handleSubmit}>
                {formError && (
                    <div className="alert alert-danger" role="alert">
                        {formError}
                    </div>
                )}
                <PartFields
                    idPrefix="part-modal"
                    values={values}
                    errors={errors}
                    onChange={changeField}
                    disabled={submitting}
                    orderRequired
                    partTypes={partTypes}
                    currentName={part?.name}
                />
            </form>
        </Modal>
    );
}

export default PartFormModal;
