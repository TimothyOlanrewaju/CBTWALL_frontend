import { useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FiSave } from 'react-icons/fi';

import { normalizeError } from '../../api/client';
import { createQuestionWithOptions } from '../../api/questions';
import Breadcrumbs from '../../components/Breadcrumbs';
import FormErrorAlert from '../../components/FormErrorAlert';
import FormField from '../../components/FormField';
import FormSection from '../../components/FormSection';
import PageHeader from '../../components/PageHeader';
import useToast from '../../components/toast/useToast';
import useExaminationParts from '../../hooks/useExaminationParts';
import routePaths from '../../routes/routePaths';
import OptionsEditor from './OptionsEditor';
import PartPicker from './PartPicker';
import QuestionFields from './QuestionFields';
import {
    QUESTION_DEFAULTS,
    optionsToPayload,
    questionToPayload,
    validateMarksOverride,
    validateOptions,
    validateQuestion,
} from './questionForm';

import './questions.css';

const newOption = (key, isCorrect = false) => ({ key, text: '', is_correct: isCorrect });

function QuestionCreatePage() {
    const navigate = useNavigate();
    const toast = useToast();
    const examParts = useExaminationParts();
    const nextKey = useRef(3);

    const [values, setValues] = useState({ ...QUESTION_DEFAULTS });
    const [options, setOptions] = useState([newOption(1, true), newOption(2)]);
    const [params] = useSearchParams();
    // Coming from an exam part ("Manage questions" → "Add question") preselects it.
    const [assignment, setAssignment] = useState(() => ({
        examination: params.get('examination') ?? '',
        part: params.get('part') ?? '',
        marks_override: '',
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
        const marksError = assignment.part ? validateMarksOverride(assignment.marks_override) : undefined;
        if (marksError) assignErrors.marks_override = marksError;

        setErrors(questionErrors);
        setOptionErrors({ general: optionCheck.general, rowErrors: optionCheck.rowErrors });
        setAssignmentErrors(assignErrors);
        if (Object.keys(questionErrors).length || !optionCheck.valid || Object.keys(assignErrors).length) {
            setFormError({ message: 'Please correct the highlighted fields and try again.' });
            return;
        }

        const payload = { ...questionToPayload(values), options: optionsToPayload(options) };
        if (assignment.part) {
            payload.part = Number(assignment.part);
            if (assignment.marks_override.trim()) payload.marks_override = assignment.marks_override.trim();
        }

        setSubmitting(true);
        try {
            const created = await createQuestionWithOptions(payload);
            toast.success(`Question #${created.id} was created.`);
            navigate(routePaths.admin.questionDetail(created.id));
        } catch (err) {
            const normalized = normalizeError(err);
            // Bulk endpoint errors are nested under questions[0].
            const nested = normalized.fieldErrors?.questions?.[0] ?? normalized.fieldErrors ?? {};
            const { options: optionsError, part, marks_override: marksOverride, ...questionFieldErrors } = nested;
            setErrors(questionFieldErrors);
            setOptionErrors({ general: [].concat(optionsError ?? []).filter((m) => typeof m === 'string').join(' '), rowErrors: [] });
            setAssignmentErrors({ part, marks_override: marksOverride });
            setFormError({ message: normalized.message, status: normalized.status });
            toast.error(normalized.message);
            setSubmitting(false);
        }
    };

    // Cancel returns to the list filtered the same way the user arrived.
    const backTo = params.toString() ? `${routePaths.admin.questions}?${params}` : routePaths.admin.questions;

    return (
        <>
            <Breadcrumbs
                items={[
                    { label: 'Dashboard', to: routePaths.admin.dashboard },
                    { label: 'Question Bank', to: routePaths.admin.questions },
                    { label: 'Create question' },
                ]}
            />
            <PageHeader title="Create Question" subtitle="Write the question, its options and the correct answer." />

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
                    {assignment.part && (
                        <div className="row g-3 mt-0">
                            <div className="col-md-6">
                                <FormField
                                    id="create-assign-marks"
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    inputMode="decimal"
                                    label="Marks override"
                                    hint="Optional. Leave blank to use the part's marks per question."
                                    value={assignment.marks_override}
                                    error={assignmentErrors.marks_override}
                                    disabled={submitting}
                                    onChange={(e) => setAssignment((a) => ({ ...a, marks_override: e.target.value }))}
                                />
                            </div>
                        </div>
                    )}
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
                        Cancel
                    </Link>
                    <button type="submit" className="btn btn-primary" disabled={submitting}>
                        {submitting ? (
                            <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                        ) : (
                            <FiSave aria-hidden="true" className="me-2" />
                        )}
                        {submitting ? 'Creating…' : 'Create question'}
                    </button>
                </div>
            </form>
        </>
    );
}

export default QuestionCreatePage;
