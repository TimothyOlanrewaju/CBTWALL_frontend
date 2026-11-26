// Form helpers for examinations and parts. Client-side checks mirror the
// backend model/serializer rules for faster feedback; the backend remains the
// authority and its errors are always shown.
import { EXAM_DEFAULTS, PART_DEFAULTS } from '../../constants/examinations';
import { isoToLocalInput, localInputToIso } from '../../utils/format';

const isBlank = (v) => v === '' || v == null;
const isWholeNumber = (v) => /^\d+$/.test(String(v).trim());
const isDecimal = (v) => /^\d+(\.\d{1,2})?$/.test(String(v).trim());

// ---------- Examination ----------

export function examToFormValues(exam) {
    if (!exam) return { ...EXAM_DEFAULTS };
    return {
        title: exam.title ?? '',
        institution: exam.institution ?? '',
        year: exam.year != null ? String(exam.year) : '',
        description: exam.description ?? '',
        status: exam.status ?? EXAM_DEFAULTS.status,
        scheduled_start: isoToLocalInput(exam.scheduled_start),
        scheduled_end: isoToLocalInput(exam.scheduled_end),
        duration_minutes: exam.duration_minutes != null ? String(exam.duration_minutes) : '',
        max_attempts: exam.max_attempts != null ? String(exam.max_attempts) : '',
        pass_mark: exam.pass_mark != null ? String(exam.pass_mark) : '',
        navigation_mode: exam.navigation_mode ?? EXAM_DEFAULTS.navigation_mode,
        question_selection_mode: exam.question_selection_mode ?? EXAM_DEFAULTS.question_selection_mode,
    };
}

// Same text the backend returns for a duplicate title.
export const DUPLICATE_TITLE_MESSAGE = 'This title has already been used. Please choose another title.';

const normaliseTitle = (title) => String(title ?? '').trim().toLowerCase();

/** Lower-cased titles of existing examinations, optionally excluding one (when editing). */
export function takenTitleSet(exams, excludeId) {
    return new Set((exams ?? []).filter((e) => e.id !== excludeId).map((e) => normaliseTitle(e.title)));
}

export function isTitleTaken(title, takenTitles) {
    const key = normaliseTitle(title);
    return Boolean(key) && Boolean(takenTitles?.has(key));
}

/** takenTitles: Set from takenTitleSet(); the backend re-checks on save. */
export function validateExam(values, { takenTitles } = {}) {
    const errors = {};
    if (!values.title.trim()) errors.title = 'Enter the examination title.';
    else if (values.title.trim().length > 200) errors.title = 'Title must be 200 characters or fewer.';
    else if (isTitleTaken(values.title, takenTitles)) errors.title = DUPLICATE_TITLE_MESSAGE;

    if (!values.institution) errors.institution = 'Select the institution.';

    if (isBlank(values.year)) errors.year = 'Enter the examination year.';
    else if (!isWholeNumber(values.year)) errors.year = 'Year must be a whole number.';

    if (isBlank(values.duration_minutes)) errors.duration_minutes = 'Enter the attempt duration.';
    else if (!isWholeNumber(values.duration_minutes) || Number(values.duration_minutes) < 1)
        errors.duration_minutes = 'Duration must be a whole number of at least 1 minute.';

    // PositiveSmallIntegerField, min 1
    if (isBlank(values.max_attempts)) errors.max_attempts = 'Enter the maximum number of attempts.';
    else if (!isWholeNumber(values.max_attempts) || Number(values.max_attempts) < 1 || Number(values.max_attempts) > 32767)
        errors.max_attempts = 'Maximum attempts must be a whole number of at least 1.';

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
        institution: values.institution,
        year: Number(values.year),
        description: values.description.trim(),
        status: values.status,
        scheduled_start: localInputToIso(values.scheduled_start),
        scheduled_end: localInputToIso(values.scheduled_end),
        duration_minutes: Number(values.duration_minutes),
        max_attempts: Number(values.max_attempts),
        pass_mark: String(values.pass_mark).trim(),
        navigation_mode: values.navigation_mode,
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
        duration_minutes: part.duration_minutes != null ? String(part.duration_minutes) : '',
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

    if (!isBlank(values.duration_minutes) && (!isWholeNumber(values.duration_minutes) || Number(values.duration_minutes) < 1)) {
        errors.duration_minutes = 'Time limit must be a whole number of at least 1 minute, or left blank.';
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
        duration_minutes: isBlank(values.duration_minutes) ? null : Number(values.duration_minutes),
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
 * Split a DRF `parts` error into a general message and per-row errors.
 * It is either a list of strings (list-level) or a list of objects (per item).
 */
export function splitPartsError(partsError, count) {
    const rowErrors = Array.from({ length: count }, () => ({}));
    let general = '';
    if (Array.isArray(partsError)) {
        partsError.forEach((item, index) => {
            if (typeof item === 'string') general = general ? `${general} ${item}` : item;
            else if (item && typeof item === 'object' && index < count) rowErrors[index] = item;
        });
    } else if (partsError && typeof partsError === 'object') {
        // DRF may key list errors by index for nested serializers.
        Object.entries(partsError).forEach(([key, value]) => {
            const index = Number(key);
            if (Number.isInteger(index) && index < count) rowErrors[index] = value;
        });
    }
    return { general, rowErrors };
}
