// Form helpers for examinations, parts and classes. Client-side checks mirror
// the backend model/serializer rules for faster feedback; the backend remains
// the authority and its errors are always shown.
import { EXAM_DEFAULTS, MIN_VIOLATIONS, PART_DEFAULTS } from '../../constants/examinations';
import { isoToLocalInput, localInputToIso } from '../../utils/format';

const isBlank = (v) => v === '' || v == null;
const isWholeNumber = (v) => /^\d+$/.test(String(v).trim());
const isDecimal = (v) => /^\d+(\.\d{1,2})?$/.test(String(v).trim());

// ---------- Examination ----------

export function examToFormValues(exam) {
    if (!exam) return { ...EXAM_DEFAULTS };
    const text = (v) => (v != null ? String(v) : '');
    return {
        title: exam.title ?? '',
        year: text(exam.year),
        description: exam.description ?? '',
        status: exam.status ?? EXAM_DEFAULTS.status,
        exam_type: exam.exam_type ?? EXAM_DEFAULTS.exam_type,
        candidate_category: exam.candidate_category ?? EXAM_DEFAULTS.candidate_category,
        scheduled_start: isoToLocalInput(exam.scheduled_start),
        scheduled_end: isoToLocalInput(exam.scheduled_end),
        duration_minutes: text(exam.duration_minutes),
        max_attempts: text(exam.max_attempts),
        pass_mark: text(exam.pass_mark),
        question_selection_mode: exam.question_selection_mode ?? EXAM_DEFAULTS.question_selection_mode,
        max_violations: text(exam.max_violations),
    };
}

export function validateExam(values) {
    const errors = {};
    if (!values.title.trim()) errors.title = 'Enter the examination title.';
    else if (values.title.trim().length > 200) errors.title = 'Title must be 200 characters or fewer.';

    if (isBlank(values.year)) errors.year = 'Enter the examination year.';
    else if (!isWholeNumber(values.year)) errors.year = 'Year must be a whole number.';

    // Mirrors Examination.clean(): a promotion examination is for staff only.
    if (values.exam_type === 'PROMOTION' && values.candidate_category !== 'STAFF') {
        errors.candidate_category = 'A promotion examination is for staff only.';
    }

    if (isBlank(values.duration_minutes)) errors.duration_minutes = 'Enter the examination duration.';
    else if (!isWholeNumber(values.duration_minutes) || Number(values.duration_minutes) < 1)
        errors.duration_minutes = 'Duration must be a whole number of at least 1 minute.';

    if (isBlank(values.max_attempts)) errors.max_attempts = 'Enter the maximum number of attempts.';
    else if (!isWholeNumber(values.max_attempts) || Number(values.max_attempts) < 1 || Number(values.max_attempts) > 32767)
        errors.max_attempts = 'Maximum attempts must be a whole number of at least 1.';

    if (isBlank(values.max_violations)) errors.max_violations = 'Enter the violation limit.';
    else if (!isWholeNumber(values.max_violations) || Number(values.max_violations) < MIN_VIOLATIONS)
        errors.max_violations = `The violation limit must be a whole number of at least ${MIN_VIOLATIONS}.`;

    if (isBlank(values.pass_mark)) errors.pass_mark = 'Enter the pass mark.';
    else if (!isDecimal(values.pass_mark) || Number(values.pass_mark) > 100)
        errors.pass_mark = 'Pass mark must be between 0 and 100 (up to 2 decimal places).';

    const start = localInputToIso(values.scheduled_start);
    const end = localInputToIso(values.scheduled_end);
    if (start && end && new Date(end) <= new Date(start)) {
        errors.scheduled_end = 'Scheduled end must be after the scheduled start.';
    }
    return errors;
}

export function examToPayload(values) {
    return {
        title: values.title.trim(),
        year: Number(values.year),
        description: values.description.trim(),
        status: values.status,
        exam_type: values.exam_type,
        candidate_category: values.candidate_category,
        scheduled_start: localInputToIso(values.scheduled_start),
        scheduled_end: localInputToIso(values.scheduled_end),
        duration_minutes: Number(values.duration_minutes),
        max_attempts: Number(values.max_attempts),
        max_violations: Number(values.max_violations),
        pass_mark: String(values.pass_mark).trim(),
        question_selection_mode: values.question_selection_mode,
    };
}

// ---------- Parts ----------

export function newPartValues(order = '') {
    return { ...PART_DEFAULTS, order: order === '' ? '' : String(order) };
}

export function partToFormValues(part) {
    return {
        name: part.name ?? '',
        description: part.description ?? '',
        order: part.order != null ? String(part.order) : '',
        question_count: part.question_count != null ? String(part.question_count) : '0',
        marks_per_question: part.marks_per_question != null ? String(part.marks_per_question) : '',
        is_required: Boolean(part.is_required),
        is_active: Boolean(part.is_active),
    };
}

/** orderRequired: true for the standalone part endpoint (order has no default there). */
export function validatePart(values, { orderRequired = false } = {}) {
    const errors = {};
    if (!values.name.trim()) errors.name = 'Enter the part name.';
    else if (values.name.trim().length > 100) errors.name = 'Name must be 100 characters or fewer.';

    if (isBlank(values.order)) {
        if (orderRequired) errors.order = 'Enter the display order.';
    } else if (!isWholeNumber(values.order) || Number(values.order) < 1) {
        errors.order = 'Order must be a whole number of at least 1.';
    }

    if (isBlank(values.question_count) || !isWholeNumber(values.question_count)) {
        errors.question_count = 'Question count must be a whole number (0 or more).';
    }

    if (isBlank(values.marks_per_question) || !isDecimal(values.marks_per_question) || Number(values.marks_per_question) < 0.01) {
        errors.marks_per_question = 'Marks per question must be at least 0.01 (up to 2 decimal places).';
    }
    return errors;
}

/** Validate the parts list used when creating an examination with parts. */
export function validatePartsList(parts) {
    const rowErrors = parts.map((p) => validatePart(p));
    let general = '';
    if (parts.length === 0) general = 'Add at least one part.';

    const names = parts.map((p) => p.name.trim().toLowerCase()).filter(Boolean);
    if (new Set(names).size !== names.length) general = 'Part names must be unique within the examination.';

    const orders = parts.map((p) => String(p.order).trim()).filter(Boolean);
    if (new Set(orders).size !== orders.length) general = 'Part order values must be unique within the examination.';

    const hasRowErrors = rowErrors.some((e) => Object.keys(e).length > 0);
    return { rowErrors, general, valid: !general && !hasRowErrors };
}

export function partToPayload(values) {
    const payload = {
        name: values.name.trim(),
        description: values.description.trim(),
        question_count: Number(values.question_count),
        marks_per_question: String(values.marks_per_question).trim(),
        is_required: values.is_required,
        is_active: values.is_active,
    };
    // Inline parts may omit order: the backend assigns the lowest unused values.
    if (!isBlank(values.order)) payload.order = Number(values.order);
    return payload;
}

/**
 * Split a DRF list error (`parts` or `classes`) into a general message and
 * per-row errors. It is a list of strings (list-level), a list of objects
 * (per item), or an object keyed by row index.
 */
export function splitListError(listError, count) {
    const rowErrors = Array.from({ length: count }, () => ({}));
    let general = '';
    const addGeneral = (text) => {
        general = general ? `${general} ${text}` : text;
    };
    if (Array.isArray(listError)) {
        listError.forEach((item, index) => {
            if (typeof item === 'string') addGeneral(item);
            else if (item && typeof item === 'object' && index < count) rowErrors[index] = item;
        });
    } else if (listError && typeof listError === 'object') {
        Object.entries(listError).forEach(([key, value]) => {
            const index = Number(key);
            if (Number.isInteger(index) && index < count) {
                // Class errors arrive as { index: { field: [...] } } or { index: { non_field_errors: [...] } }.
                rowErrors[index] = value;
            } else if (Array.isArray(value)) {
                value.forEach((v) => typeof v === 'string' && addGeneral(v));
            }
        });
    }
    return { general, rowErrors };
}

// ---------- Classes (grade) and streams (profession) ----------

export function newClassValues() {
    return { grade_structure_code: '', from_level: '', to_level: '', profession_code: '', specialty_code: '', pass_mark: '' };
}

/** kind: 'GRADE' (promotion examinations) or 'PROFESSION'. */
export function validateClass(values, kind) {
    const errors = {};
    if (kind === 'GRADE') {
        if (!values.grade_structure_code) errors.grade_structure_code = 'Choose the salary structure.';
        if (isBlank(values.from_level)) errors.from_level = 'Choose the current level.';
        if (isBlank(values.to_level)) errors.to_level = 'Choose the level promoted to.';
        if (!errors.from_level && !errors.to_level && Number(values.to_level) <= Number(values.from_level)) {
            errors.to_level = 'The level promoted to must be higher than the current level.';
        }
    } else if (!values.profession_code) {
        errors.profession_code = 'Choose the profession.';
    }
    if (!isBlank(values.pass_mark) && (!isDecimal(values.pass_mark) || Number(values.pass_mark) > 100)) {
        errors.pass_mark = 'Pass mark must be between 0 and 100, or left blank to use the examination’s.';
    }
    return errors;
}

export function classToPayload(values, kind) {
    const payload =
        kind === 'GRADE'
            ? {
                  grade_structure_code: values.grade_structure_code,
                  from_level: Number(values.from_level),
                  to_level: Number(values.to_level),
              }
            : { profession_code: values.profession_code, specialty_code: values.specialty_code || null };
    payload.pass_mark = isBlank(values.pass_mark) ? null : String(values.pass_mark).trim();
    return payload;
}

/** The kind of class an examination type uses. */
export const classKindFor = (examType) => (examType === 'PROMOTION' ? 'GRADE' : 'PROFESSION');
