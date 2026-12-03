import { useState } from 'react';

import { createExaminationClass, updateExaminationClass } from '../../api/examinations';
import { normalizeError } from '../../api/client';
import FormField from '../../components/FormField';
import Modal from '../../components/Modal';
import useToast from '../../components/toast/useToast';
import ClassFields from './ClassFields';
import { classToPayload, newClassValues, validateClass } from './examinationForm';

/**
 * Add a grade class / profession stream, or edit an existing one's pass mark
 * and active flag (its grade or profession is fixed once created: candidates
 * may already be placed in it). Render with a `key` so state resets on open.
 */
function ClassFormModal({ slug, exam, kind, item, catalogue, onClose, onSaved }) {
    const toast = useToast();
    const isEdit = Boolean(item);
    const [values, setValues] = useState(() =>
        isEdit
            ? { pass_mark: item.pass_mark ?? '', is_active: item.is_active }
            : { ...newClassValues() },
    );
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const noun = kind === 'GRADE' ? 'grade class' : 'profession stream';

    const change = (name, value) => {
        setValues((v) => ({ ...v, [name]: value }));
        setErrors((e) => ({ ...e, [name]: undefined }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (submitting) return;
        setFormError('');

        let payload;
        if (isEdit) {
            const pass = String(values.pass_mark ?? '').trim();
            if (pass && (!/^\d+(\.\d{1,2})?$/.test(pass) || Number(pass) > 100)) {
                setErrors({ pass_mark: 'Pass mark must be between 0 and 100, or left blank to use the examination’s.' });
                return;
            }
            payload = { pass_mark: pass || null, is_active: values.is_active };
        } else {
            const clientErrors = validateClass(values, kind);
            setErrors(clientErrors);
            if (Object.keys(clientErrors).length > 0) return;
            payload = classToPayload(values, kind);
        }

        setSubmitting(true);
        try {
            const saved = isEdit
                ? await updateExaminationClass(slug, exam.id, item.id, payload)
                : await createExaminationClass(slug, exam.id, payload);
            toast.success(isEdit ? `${saved.label} was updated.` : `${saved.label} was added.`);
            onSaved(saved);
        } catch (err) {
            const normalized = normalizeError(err);
            setErrors(normalized.fieldErrors);
            setFormError(normalized.message);
            setSubmitting(false);
        }
    };

    const formId = 'class-form';

    return (
        <Modal
            open
            size="lg"
            title={isEdit ? `Edit ${item.label}` : `Add ${noun}`}
            onClose={onClose}
            busy={submitting}
            footer={
                <>
                    <button type="button" className="btn btn-outline-secondary" onClick={onClose} disabled={submitting}>
                        Cancel
                    </button>
                    <button type="submit" form={formId} className="btn btn-primary" disabled={submitting}>
                        {submitting && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
                        {submitting ? 'Saving…' : isEdit ? 'Save' : `Add ${noun}`}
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
                {isEdit ? (
                    <div className="row g-3">
                        <div className="col-md-6">
                            <FormField
                                id="class-pass-mark"
                                name="pass_mark"
                                type="number"
                                min={0}
                                max={100}
                                step="0.01"
                                inputMode="decimal"
                                label="Pass mark (%)"
                                value={values.pass_mark}
                                error={errors.pass_mark}
                                onChange={(e) => change('pass_mark', e.target.value)}
                                disabled={submitting}
                                hint={`Leave blank to use the examination’s pass mark (${exam.pass_mark}%).`}
                            />
                        </div>
                        <div className="col-12">
                            <FormField
                                id="class-active"
                                name="is_active"
                                as="checkbox"
                                label="Active (candidates are placed in it)"
                                checked={values.is_active}
                                onChange={(e) => change('is_active', e.target.checked)}
                                disabled={submitting}
                            />
                        </div>
                    </div>
                ) : (
                    <ClassFields
                        idPrefix="class-modal"
                        kind={kind}
                        values={values}
                        errors={errors}
                        onChange={change}
                        disabled={submitting}
                        catalogue={catalogue}
                    />
                )}
            </form>
        </Modal>
    );
}

export default ClassFormModal;
