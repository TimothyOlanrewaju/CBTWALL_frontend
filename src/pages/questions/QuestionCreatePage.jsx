import { useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { FiCheckCircle, FiEdit2, FiEye, FiSave } from 'react-icons/fi';

import { normalizeError } from '../../api/client';
import { createQuestionWithOptions } from '../../api/questions';
import Breadcrumbs from '../../components/Breadcrumbs';
import FormErrorAlert from '../../components/FormErrorAlert';
import FormSection from '../../components/FormSection';
import PageHeader from '../../components/PageHeader';
import useToast from '../../components/toast/useToast';
import useExaminationParts from '../../hooks/useExaminationParts';
import withInstitution from '../../components/withInstitution';
import routePaths from '../../routes/routePaths';
import OptionsEditor from './OptionsEditor';
import PartPicker from './PartPicker';
import QuestionFields from './QuestionFields';
import {
    QUESTION_DEFAULTS,
    optionsToPayload,
    questionToPayload,
    validateOptions,
    validateQuestion,
} from './questionForm';

import './questions.css';

const newOption = (key, isCorrect = false) => ({ key, text: '', is_correct: isCorrect });

/** Four empty options (A–D), the first marked correct until the admin chooses. */
const DEFAULT_OPTION_COUNT = 4;
const freshOptions = () =>
    Array.from({ length: DEFAULT_OPTION_COUNT }, (_, i) => newOption(i + 1, i === 0));

const preview = (text) => (text.length > 90 ? `${text.slice(0, 89)}…` : text);

function QuestionCreatePage({ slug }) {
    const toast = useToast();
    const location = useLocation();
    const examParts = useExaminationParts(slug);
    const nextKey = useRef(DEFAULT_OPTION_COUNT + 1);
    const formTopRef = useRef(null);

    const [values, setValues] = useState({ ...QUESTION_DEFAULTS });
    const [options, setOptions] = useState(freshOptions);
    // Questions created in this sitting; the newest is the "previous question".
    const [created, setCreated] = useState([]);
    const [params] = useSearchParams();
    // Coming from an exam part ("Manage questions" → "Add question") preselects it.
    const [assignment, setAssignment] = useState(() => ({
        examination: params.get('examination') ?? '',
        part: params.get('part') ?? '',
    }));
    const [errors, setErrors] = useState({});
    const [optionErrors, setOptionErrors] = useState({ general: '', rowErrors: [] });
    const [assignmentErrors, setAssignmentErrors] = useState({});
    const [formError, setFormError] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const changeField = (name, value) => {
        setValues((v) => ({ ...v, [name]: value }));
        setErrors((e) => ({ ...e, [name]: undefined }));
    };

    const changeOption = (index, name, value) => {
        setOptions((list) =>
            list.map((o, i) => {
                if (name === 'is_correct') return { ...o, is_correct: i === index };
                return i === index ? { ...o, [name]: value } : o;
            }),
        );
        setOptionErrors((oe) => ({
            general: name === 'is_correct' ? '' : oe.general,
            rowErrors: oe.rowErrors.map((row, i) => (i === index ? {} : row)),
        }));
    };

    const addOption = () => setOptions((list) => [...list, newOption(nextKey.current++)]);
    const removeOption = (index) => {
        setOptions((list) => {
            const next = list.filter((_, i) => i !== index);
            // Keep exactly one correct option selected when the correct one is removed.
            if (list[index]?.is_correct && next.length) next[0] = { ...next[0], is_correct: true };
            return next;
        });
        setOptionErrors((oe) => ({ ...oe, rowErrors: oe.rowErrors.filter((_, i) => i !== index) }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (submitting) return;
        setFormError(null);

        const questionErrors = validateQuestion(values);
        const optionCheck = validateOptions(options);
        const assignErrors = {};
        if (assignment.examination && !assignment.part) assignErrors.part = 'Select the part, or clear the examination.';

        setErrors(questionErrors);
        setOptionErrors({ general: optionCheck.general, rowErrors: optionCheck.rowErrors });
        setAssignmentErrors(assignErrors);
        if (Object.keys(questionErrors).length || !optionCheck.valid || Object.keys(assignErrors).length) {
            setFormError({ message: 'Please correct the highlighted fields and try again.' });
            return;
        }

        const payload = { ...questionToPayload(values), options: optionsToPayload(options) };
        // Marks come from the part's "marks per question".
        if (assignment.part) payload.part = Number(assignment.part);

        setSubmitting(true);
        try {
            const saved = await createQuestionWithOptions(slug, payload);
            toast.success(`Question #${saved.id} was created. Ready for the next one.`);
            setCreated((list) => [{ id: saved.id, text: saved.text }, ...list]);
            // Start the next question: keep the part, difficulty and marks; clear the rest.
            setValues((v) => ({ ...QUESTION_DEFAULTS, difficulty: v.difficulty, default_marks: v.default_marks }));
            setOptions(freshOptions());
            nextKey.current = DEFAULT_OPTION_COUNT + 1;
            setErrors({});
            setOptionErrors({ general: '', rowErrors: [] });
            setSubmitting(false);
            formTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            document.getElementById('question-text')?.focus({ preventScroll: true });
        } catch (err) {
            const normalized = normalizeError(err);
            // Bulk endpoint errors are nested under questions[0].
            const nested = normalized.fieldErrors?.questions?.[0] ?? normalized.fieldErrors ?? {};
            const { options: optionsError, part, ...questionFieldErrors } = nested;
            setErrors(questionFieldErrors);
            setOptionErrors({ general: [].concat(optionsError ?? []).filter((m) => typeof m === 'string').join(' '), rowErrors: [] });
            setAssignmentErrors({ part });
            setFormError({ message: normalized.message, status: normalized.status });
            toast.error(normalized.message);
            setSubmitting(false);
        }
    };

    // Cancel / Done return to the questions of the exam the user is working on.
    const backTo = assignment.examination
        ? `${routePaths.admin.questionsByExam(assignment.examination)}${assignment.part ? `?part=${assignment.part}` : ''}`
        : routePaths.admin.questions;
    const previous = created[0];
    // Editing the previous question comes back here (same exam and part preselected).
    const returnHere = {
        returnTo: `${location.pathname}?${new URLSearchParams({
            ...(assignment.examination ? { examination: assignment.examination } : {}),
            ...(assignment.part ? { part: assignment.part } : {}),
        })}`,
        returnLabel: 'Back to creating questions',
    };

    return (
        <>
            <Breadcrumbs
                items={[
                    { label: 'Home', to: routePaths.admin.root },
                    { label: 'Question Bank', to: routePaths.admin.questions },
                    { label: 'Create question' },
                ]}
            />
            <div ref={formTopRef} className="scroll-anchor" />
            <PageHeader
                title="Create Question"
                subtitle={
                    created.length
                        ? `${created.length} question${created.length === 1 ? '' : 's'} created in this session. Write the next one below.`
                        : 'Write the question, its options and the correct answer.'
                }
                actions={
                    previous && (
                        <Link
                            to={routePaths.admin.questionEdit(previous.id)}
                            state={returnHere}
                            className="btn btn-outline-primary"
                        >
                            <FiEdit2 aria-hidden="true" className="me-2" />
                            Edit previous question
                        </Link>
                    )
                }
            />

            {previous && (
                <div className="created-banner" role="status">
                    <FiCheckCircle aria-hidden="true" className="created-banner__icon" />
                    <div className="created-banner__text">
                        <strong>Question #{previous.id} saved.</strong>{' '}
                        <span className="created-banner__preview">“{preview(previous.text)}”</span>
                    </div>
                    <div className="created-banner__actions">
                        <Link to={routePaths.admin.questionDetail(previous.id)} className="btn btn-sm btn-outline-secondary">
                            <FiEye aria-hidden="true" className="me-1" />
                            View
                        </Link>
                        <Link
                            to={routePaths.admin.questionEdit(previous.id)}
                            state={returnHere}
                            className="btn btn-sm btn-outline-primary"
                        >
                            <FiEdit2 aria-hidden="true" className="me-1" />
                            Edit
                        </Link>
                    </div>
                </div>
            )}

            <form noValidate onSubmit={handleSubmit} aria-busy={submitting}>
                <FormErrorAlert message={formError?.message} status={formError?.status} />

                <FormSection
                    title="Where will this question be used?"
                    description="Choose the examination and the part this question belongs to. You can leave it empty to keep the question in the bank only, and assign it to parts later from its details page."
                >
                    <PartPicker
                        idPrefix="create-assign"
                        examParts={examParts}
                        value={assignment}
                        errors={assignmentErrors}
                        disabled={submitting}
                        onChange={(v) => {
                            setAssignment((a) => ({ ...a, ...v }));
                            setAssignmentErrors({});
                        }}
                    />
                </FormSection>

                <QuestionFields values={values} errors={errors} onChange={changeField} disabled={submitting} />

                <OptionsEditor
                    options={options}
                    rowErrors={optionErrors.rowErrors}
                    generalError={optionErrors.general}
                    onChange={changeOption}
                    onAdd={addOption}
                    onRemove={removeOption}
                    disabled={submitting}
                />

                <div className="form-actions">
                    <Link to={backTo} className="btn btn-outline-secondary">
                        {created.length ? 'Done' : 'Cancel'}
                    </Link>
                    <button type="submit" className="btn btn-primary" disabled={submitting}>
                        {submitting ? (
                            <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                        ) : (
                            <FiSave aria-hidden="true" className="me-2" />
                        )}
                        {submitting ? 'Saving…' : 'Save and add another'}
                    </button>
                </div>
            </form>
        </>
    );
}

export default withInstitution(QuestionCreatePage, 'Loading…');
