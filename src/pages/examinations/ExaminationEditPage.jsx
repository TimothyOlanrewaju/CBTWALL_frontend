import { useCallback, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FiSave } from 'react-icons/fi';

import { getExamination, listExaminations, updateExamination } from '../../api/examinations';
import { normalizeError } from '../../api/client';
import Breadcrumbs from '../../components/Breadcrumbs';
import ErrorState from '../../components/ErrorState';
import FormErrorAlert from '../../components/FormErrorAlert';
import LoadingSpinner from '../../components/LoadingSpinner';
import PageHeader from '../../components/PageHeader';
import useToast from '../../components/toast/useToast';
import useActiveInstitutions from '../../hooks/useActiveInstitutions';
import useApi from '../../hooks/useApi';
import routePaths from '../../routes/routePaths';
import ExaminationFields from './ExaminationFields';
import {
    DUPLICATE_TITLE_MESSAGE,
    examToFormValues,
    examToPayload,
    isTitleTaken,
    takenTitleSet,
    validateExam,
} from './examinationForm';

import './examinations.css';

function EditForm({ exam }) {
    const navigate = useNavigate();
    const toast = useToast();
    const institutions = useActiveInstitutions();
    const existingExams = useApi(useCallback(() => listExaminations(), []));
    const takenTitles = useMemo(() => takenTitleSet(existingExams.data, exam.id), [existingExams.data, exam.id]);
    const [values, setValues] = useState(() => examToFormValues(exam));
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState(null); // { message, status }
    const [submitting, setSubmitting] = useState(false);

    const changeField = (name, value) => {
        setValues((v) => ({ ...v, [name]: value }));
        const titleTaken = name === 'title' && isTitleTaken(value, takenTitles);
        setErrors((e) => ({ ...e, [name]: titleTaken ? DUPLICATE_TITLE_MESSAGE : undefined }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (submitting) return;
        setFormError(null);

        const clientErrors = validateExam(values, { takenTitles });
        setErrors(clientErrors);
        if (Object.keys(clientErrors).length > 0) {
            setFormError({ message: 'Please correct the highlighted fields and try again.' });
            return;
        }

        setSubmitting(true);
        try {
            const updated = await updateExamination(exam.id, examToPayload(values));
            toast.success(`Examination "${updated.title}" was updated.`);
            navigate(routePaths.admin.examinationDetail(exam.id));
        } catch (err) {
            const normalized = normalizeError(err);
            setErrors(normalized.fieldErrors);
            setFormError({ message: normalized.message, status: normalized.status });
            toast.error(normalized.message);
            setSubmitting(false);
        }
    };

    return (
        <form noValidate onSubmit={handleSubmit} aria-busy={submitting}>
            <FormErrorAlert message={formError?.message} status={formError?.status} />

            <ExaminationFields
                values={values}
                errors={errors}
                onChange={changeField}
                disabled={submitting}
                institutions={institutions}
                currentInstitution={{ id: exam.institution, name: exam.institution_name }}
            />

            <p className="text-muted-custom">
                Parts are managed from the{' '}
                <Link to={routePaths.admin.examinationDetail(exam.id)}>examination details page</Link>.
            </p>

            <div className="form-actions">
                <Link to={routePaths.admin.examinationDetail(exam.id)} className="btn btn-outline-secondary">
                    Cancel
                </Link>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                    {submitting ? (
                        <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                    ) : (
                        <FiSave aria-hidden="true" className="me-2" />
                    )}
                    {submitting ? 'Saving…' : 'Save changes'}
                </button>
            </div>
        </form>
    );
}

function ExaminationEditPage() {
    const { id } = useParams();
    const request = useCallback(() => getExamination(id), [id]);
    const { loading, data: exam, error, reload } = useApi(request);

    return (
        <>
            <Breadcrumbs
                items={[
                    { label: 'Dashboard', to: routePaths.admin.dashboard },
                    { label: 'Examinations', to: routePaths.admin.examinations },
                    ...(exam ? [{ label: exam.title, to: routePaths.admin.examinationDetail(exam.id) }] : []),
                    { label: 'Edit' },
                ]}
            />
            <PageHeader title="Edit Examination" subtitle={exam ? exam.title : undefined} />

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
            {exam && <EditForm key={exam.id} exam={exam} />}
        </>
    );
}

export default ExaminationEditPage;
