import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FiSave } from 'react-icons/fi';

import { getExamination, updateExamination } from '../../api/examinations';
import { normalizeError } from '../../api/client';
import Breadcrumbs from '../../components/Breadcrumbs';
import ErrorState from '../../components/ErrorState';
import FormErrorAlert from '../../components/FormErrorAlert';
import InstitutionGate from '../../components/InstitutionGate';
import LoadingSpinner from '../../components/LoadingSpinner';
import PageHeader from '../../components/PageHeader';
import useToast from '../../components/toast/useToast';
import useApi from '../../hooks/useApi';
import useSelectedInstitution from '../../hooks/useSelectedInstitution';
import routePaths from '../../routes/routePaths';
import ExaminationFields from './ExaminationFields';
import { examToFormValues, examToPayload, validateExam } from './examinationForm';

import './examinations.css';

function EditForm({ slug, exam }) {
    const navigate = useNavigate();
    const toast = useToast();
    const [values, setValues] = useState(() => examToFormValues(exam));
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const changeField = (name, value) => {
        setValues((v) => {
            const next = { ...v, [name]: value };
            if (name === 'exam_type' && value === 'PROMOTION') next.candidate_category = 'STAFF';
            return next;
        });
        setErrors((e) => ({ ...e, [name]: undefined }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (submitting) return;
        setFormError(null);

        const clientErrors = validateExam(values);
        setErrors(clientErrors);
        if (Object.keys(clientErrors).length > 0) {
            setFormError({ message: 'Please correct the highlighted fields and try again.' });
            return;
        }

        setSubmitting(true);
        try {
            // Status is changed on the details page, next to the readiness check.
            // eslint-disable-next-line no-unused-vars
            const { status, ...payload } = examToPayload(values);
            const updated = await updateExamination(slug, exam.id, payload);
            toast.success(`Examination "${updated.title}" was updated.`);
            navigate(routePaths.admin.examinationDetail(exam.id));
        } catch (err) {
            const normalized = normalizeError(err);
            setErrors(normalized.fieldErrors);
            setFormError({ message: normalized.message, status: normalized.status });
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
                typeLocked={(exam.classes ?? []).length > 0}
                showStatus={false}
            />

            <p className="text-body">
                Status, classes or streams, and parts are managed on the{' '}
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

function EditLoader({ slug, id }) {
    const request = useCallback(() => getExamination(slug, id), [slug, id]);
    const { loading, data: exam, error, reload } = useApi(request);

    return (
        <>
            <Breadcrumbs
                items={[
                    { label: 'Home', to: routePaths.admin.root },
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
            {exam && <EditForm key={exam.id} slug={slug} exam={exam} />}
        </>
    );
}

function ExaminationEditPage() {
    const { id } = useParams();
    const selection = useSelectedInstitution();
    return (
        <InstitutionGate selection={selection} loadingLabel="Loading examination…">
            {(slug) => <EditLoader key={slug} slug={slug} id={id} />}
        </InstitutionGate>
    );
}

export default ExaminationEditPage;
