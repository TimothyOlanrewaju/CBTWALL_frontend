import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FiSave } from 'react-icons/fi';

import { normalizeError } from '../../api/client';
import { getQuestion, updateQuestion } from '../../api/questions';
import Breadcrumbs from '../../components/Breadcrumbs';
import ErrorState from '../../components/ErrorState';
import FormErrorAlert from '../../components/FormErrorAlert';
import LoadingSpinner from '../../components/LoadingSpinner';
import PageHeader from '../../components/PageHeader';
import useToast from '../../components/toast/useToast';
import useApi from '../../hooks/useApi';
import routePaths from '../../routes/routePaths';
import QuestionFields from './QuestionFields';
import { questionToFormValues, questionToPayload, validateQuestion } from './questionForm';

function EditForm({ question }) {
    const navigate = useNavigate();
    const toast = useToast();
    const [values, setValues] = useState(() => questionToFormValues(question));
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const changeField = (name, value) => {
        setValues((v) => ({ ...v, [name]: value }));
        setErrors((e) => ({ ...e, [name]: undefined }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (submitting) return;
        setFormError(null);
        const clientErrors = validateQuestion(values);
        setErrors(clientErrors);
        if (Object.keys(clientErrors).length) {
            setFormError({ message: 'Please correct the highlighted fields and try again.' });
            return;
        }
        setSubmitting(true);
        try {
            await updateQuestion(question.id, questionToPayload(values));
            toast.success(`Question #${question.id} was updated.`);
            navigate(routePaths.admin.questionDetail(question.id));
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
            <QuestionFields values={values} errors={errors} onChange={changeField} disabled={submitting} />
            <p className="text-muted-custom">
                Answer options and part assignments are managed from the{' '}
                <Link to={routePaths.admin.questionDetail(question.id)}>question details page</Link>.
            </p>
            <div className="form-actions">
                <Link to={routePaths.admin.questionDetail(question.id)} className="btn btn-outline-secondary">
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

function QuestionEditPage() {
    const { id } = useParams();
    const { loading, data: question, error, reload } = useApi(useCallback(() => getQuestion(id), [id]));

    return (
        <>
            <Breadcrumbs
                items={[
                    { label: 'Dashboard', to: routePaths.admin.dashboard },
                    { label: 'Question Bank', to: routePaths.admin.questions },
                    ...(question ? [{ label: `Question #${question.id}`, to: routePaths.admin.questionDetail(question.id) }] : []),
                    { label: 'Edit' },
                ]}
            />
            <PageHeader title="Edit Question" subtitle={question ? `Question #${question.id}` : undefined} />
            {loading && (
                <div className="cbt-card">
                    <LoadingSpinner label="Loading question…" />
                </div>
            )}
            {error && (
                <div className="cbt-card">
                    <ErrorState error={error} onRetry={reload} title="Could not load the question" />
                </div>
            )}
            {question && <EditForm key={question.id} question={question} />}
        </>
    );
}

export default QuestionEditPage;
