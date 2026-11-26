// Form helpers for questions. Client checks mirror the backend serializers;
// the backend remains the authority and its errors are always shown.

const isBlank = (v) => v === '' || v == null;
const isMarks = (v) => /^\d+(\.\d{1,2})?$/.test(String(v).trim()) && Number(v) >= 0.01;

export const QUESTION_DEFAULTS = {
    text: '',
    question_type: 'SINGLE_CHOICE',
    difficulty: '',
    default_marks: '1.00',
    explanation: '',
    is_active: true,
};

export function questionToFormValues(q) {
    return {
        text: q.text ?? '',
        question_type: q.question_type ?? 'SINGLE_CHOICE',
        difficulty: q.difficulty ?? '',
        default_marks: q.default_marks != null ? String(q.default_marks) : '',
        explanation: q.explanation ?? '',
        is_active: Boolean(q.is_active),
    };
}

export function validateQuestion(values) {
    const errors = {};
    if (!values.text.trim()) errors.text = 'Enter the question text.';
    if (isBlank(values.default_marks) || !isMarks(values.default_marks))
        errors.default_marks = 'Marks must be at least 0.01 (up to 2 decimal places).';
    return errors;
}

export function questionToPayload(values) {
    return {
        text: values.text.trim(),
        question_type: values.question_type,
        difficulty: values.difficulty,
        default_marks: String(values.default_marks).trim(),
        explanation: values.explanation.trim(),
        is_active: values.is_active,
    };
}

/** Options for a new question: [{ key, text, is_correct }] */
export function validateOptions(options) {
    const rowErrors = options.map((o) => (o.text.trim() ? {} : { text: 'Enter the option text.' }));
    let general = '';
    if (options.length === 0) general = 'Add at least one option.';
    else if (options.filter((o) => o.is_correct).length !== 1)
        general = 'A single-choice question must have exactly one correct option.';
    const valid = !general && rowErrors.every((e) => Object.keys(e).length === 0);
    return { rowErrors, general, valid };
}

export function optionsToPayload(options) {
    return options.map((o, index) => ({ text: o.text.trim(), order: index + 1, is_correct: o.is_correct }));
}

export function validateMarksOverride(value) {
    if (isBlank(value)) return undefined;
    return isMarks(value) ? undefined : 'Marks override must be at least 0.01 (up to 2 decimal places), or blank.';
}
