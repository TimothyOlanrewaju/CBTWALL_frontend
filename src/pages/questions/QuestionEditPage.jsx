import { useCallback, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { FiArrowLeft, FiSave } from 'react-icons/fi';

import { normalizeError } from '../../api/client';
import { getQuestion, updateQuestion } from '../../api/questions';
import Breadcrumbs from '../../components/Breadcrumbs';
import ErrorState from '../../components/ErrorState';
import FormErrorAlert from '../../components/FormErrorAlert';
import LoadingSpinner from '../../components/LoadingSpinner';
import PageHeader from '../../components/PageHeader';
import useToast from '../../components/toast/useToast';
import useApi from '../../hooks/useApi';
import withInstitution from '../../components/withInstitution';
import routePaths from '../../routes/routePaths';
import OptionsCard from './OptionsCard';
import QuestionFields from './QuestionFields';
import { questionToFormValues, questionToPayload, validateQuestion } from './questionForm';

/** Where to go after saving or cancelling: the page that sent us here, else the question's details. */
function useReturnTarget(question) {
    const { state } = useLocation();
    const returnTo = typeof state?.returnTo === 'string' && state.returnTo.startsWith('/') ? state.returnTo : null;
    return {
        to: returnTo ?? routePaths.admin.questionDetail(question.id),
        label: returnTo ? state.returnLabel || 'Back' : null,
    };
}

function EditForm({ slug, question }) {
    const navigate = useNavigate();
    const back = useReturnTarget(question);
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
            await updateQuestion(slug, question.id, questionToPayload(values));
            toast.success(`Question #${question.id} was updated.`);
            navigate(back.to);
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
                Answer options are edited below and saved as you change them. Part assignments are managed from the{' '}
                <Link to={routePaths.admin.questionDetail(question.id)}>question details page</Link>.
            </p>
            <div className="form-actions">
                <Link to={back.to} className="btn btn-outline-secondary">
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

function BackBar({ question }) {
    const back = useReturnTarget(question);
    if (!back.label) return null;
    return (
        <Link to={back.to} className="btn btn-sm btn-outline-secondary mb-3">
            <FiArrowLeft aria-hidden="true" className="me-1" />
            {back.label}
        </Link>
    );
}

function QuestionEditPage({ slug }) {
    const { id } = useParams();
    const { loading, data, error, reload } = useApi(useCallback(() => getQuestion(slug, id), [slug, id]));
    // Keep the form mounted while options are saved and the question reloads,
    // so unsaved edits to the text fields are not lost.
    const [shown, setShown] = useState(null);
    if (data && data !== shown) setShown(data);
    const question = data ?? (shown?.id === Number(id) ? shown : null);

    return (
        <>
            <Breadcrumbs
                items={[
                    { label: 'Home', to: routePaths.admin.root },
                    { label: 'Question Bank', to: routePaths.admin.questions },
                    ...(question ? [{ label: `Question #${question.id}`, to: routePaths.admin.questionDetail(question.id) }] : []),
                    { label: 'Edit' },
                ]}
            />
            <PageHeader title="Edit Question" subtitle={question ? `Question #${question.id}` : undefined} />
            {question && <BackBar question={question} />}
            {loading && !question && (
                <div className="cbt-card">
                    <LoadingSpinner label="Loading question…" />
                </div>
            )}
            {error && (
                <div className="cbt-card">
                    <ErrorState error={error} onRetry={reload} title="Could not load the question" />
                </div>
            )}
            {question && (
                <>
                    <EditForm key={question.id} slug={slug} question={question} />
                    <div className="mt-4">
                        <OptionsCard slug={slug} question={question} onChanged={reload} />
                    </div>
                </>
            )}
        </>
    );
}

export default withInstitution(QuestionEditPage, 'Loading question…');
