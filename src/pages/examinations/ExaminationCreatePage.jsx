import { useCallback, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiSave } from 'react-icons/fi';

import { createExaminationWithParts, listExaminations } from '../../api/examinations';
import { normalizeError } from '../../api/client';
import Breadcrumbs from '../../components/Breadcrumbs';
import FormErrorAlert from '../../components/FormErrorAlert';
import PageHeader from '../../components/PageHeader';
import useToast from '../../components/toast/useToast';
import { EXAM_DEFAULTS } from '../../constants/examinations';
import useActiveInstitutions from '../../hooks/useActiveInstitutions';
import useActivePartTypes from '../../hooks/useActivePartTypes';
import useApi from '../../hooks/useApi';
import routePaths from '../../routes/routePaths';
import ExaminationFields from './ExaminationFields';
import PartsEditor from './PartsEditor';
import {
    DUPLICATE_TITLE_MESSAGE,
    examToPayload,
    isTitleTaken,
    newPartValues,
    takenTitleSet,
    partToPayload,
    splitPartsError,
    validateExam,
    validatePartsList,
} from './examinationForm';

import './examinations.css';

function ExaminationCreatePage() {
    const navigate = useNavigate();
    const toast = useToast();
    const nextKey = useRef(2);
    const institutions = useActiveInstitutions();

    // Existing titles, so a duplicate is flagged while typing (the backend re-checks on save).
    const existingExams = useApi(useCallback(() => listExaminations(), []));
    const takenTitles = useMemo(() => takenTitleSet(existingExams.data), [existingExams.data]);

    // Part names come from the admin-managed part types catalogue.
    const partTypes = useActivePartTypes();

    const [values, setValues] = useState({ ...EXAM_DEFAULTS });
    const [parts, setParts] = useState([{ ...newPartValues(), key: 1 }]);
    const [errors, setErrors] = useState({});
    const [partErrors, setPartErrors] = useState({ general: '', rowErrors: [{}] });
    const [formError, setFormError] = useState(null); // { message, status }
    const [submitting, setSubmitting] = useState(false);

    const changeField = (name, value) => {
        setValues((v) => ({ ...v, [name]: value }));
        const titleTaken = name === 'title' && isTitleTaken(value, takenTitles);
        setErrors((e) => ({ ...e, [name]: titleTaken ? DUPLICATE_TITLE_MESSAGE : undefined }));
    };

    const changePart = (index, name, value) => {
        setParts((list) => list.map((p, i) => (i === index ? { ...p, [name]: value } : p)));
        setPartErrors((pe) => ({
            ...pe,
            rowErrors: pe.rowErrors.map((row, i) => (i === index ? { ...row, [name]: undefined } : row)),
        }));
    };

    const addPart = () => {
        setParts((list) => [...list, { ...newPartValues(), key: nextKey.current++ }]);
        setPartErrors((pe) => ({ ...pe, rowErrors: [...pe.rowErrors, {}] }));
    };

    const focusFirstError = () => {
        window.requestAnimationFrame(() => {
            document.querySelector('[aria-invalid="true"], .alert-danger')?.focus?.();
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (submitting) return;
        setFormError(null);

        const examErrors = validateExam(values, { takenTitles });
        const partsCheck = validatePartsList(parts);
        setErrors(examErrors);
        setPartErrors({ general: partsCheck.general, rowErrors: partsCheck.rowErrors });
        if (Object.keys(examErrors).length > 0 || !partsCheck.valid) {
            setFormError({ message: 'Please correct the highlighted fields and try again.' });
            focusFirstError();
            return;
        }

        setSubmitting(true);
        try {
            const created = await createExaminationWithParts({
                ...examToPayload(values),
                parts: parts.map(partToPayload),
            });
            toast.success(`Examination "${created.title}" was created.`);
            navigate(routePaths.admin.examinationDetail(created.id));
        } catch (err) {
            const normalized = normalizeError(err);
            const { parts: partsError, ...fieldErrors } = normalized.fieldErrors;
            setErrors(fieldErrors);
            setPartErrors(splitPartsError(partsError, parts.length));
            setFormError({ message: normalized.message, status: normalized.status });
            toast.error(normalized.message);
            focusFirstError();
            setSubmitting(false);
        }
    };

    return (
        <>
            <Breadcrumbs
                items={[
                    { label: 'Dashboard', to: routePaths.admin.dashboard },
                    { label: 'Examinations', to: routePaths.admin.examinations },
                    { label: 'Create examination' },
                ]}
            />
            <PageHeader title="Create Examination" subtitle="Configure the examination and its parts." />

            <form noValidate onSubmit={handleSubmit} aria-busy={submitting}>
                <FormErrorAlert message={formError?.message} status={formError?.status} />

                <ExaminationFields
                    values={values}
                    errors={errors}
                    onChange={changeField}
                    disabled={submitting}
                    institutions={institutions}
                />

                <PartsEditor
                    parts={parts}
                    rowErrors={partErrors.rowErrors}
                    generalError={partErrors.general}
                    onChangePart={changePart}
                    onAddPart={addPart}
                    partTypes={partTypes}
                    disabled={submitting}
                />

                <div className="form-actions">
                    <Link to={routePaths.admin.examinations} className="btn btn-outline-secondary">
                        Cancel
                    </Link>
                    <button type="submit" className="btn btn-primary" disabled={submitting}>
                        {submitting ? (
                            <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                        ) : (
                            <FiSave aria-hidden="true" className="me-2" />
                        )}
                        {submitting ? 'Creating…' : 'Create examination'}
                    </button>
                </div>
            </form>
        </>
    );
}

export default ExaminationCreatePage;
