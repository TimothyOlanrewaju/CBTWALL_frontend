// Maps to the backend app `apps.attempts` (the attempt engine) plus the
// candidate's own registrations. Every rule (timing, violations, grading) is
// enforced by the backend; these calls only request actions.
//
// Paths: /api/institutions/<slug>/attempts/... ; the exam session key goes in
// the X-Exam-Session header after start or resume.
import client from './client';

const base = (slug) => `/institutions/${encodeURIComponent(slug)}/attempts`;
const sessionHeader = (sessionKey) => ({ headers: { 'X-Exam-Session': sessionKey || '' } });

/** Server clock from the HTTP Date header (ms since epoch), or null if absent. */
function serverTimeOf(response) {
    const value = Date.parse(response?.headers?.date ?? '');
    return Number.isNaN(value) ? null : value;
}

// ---------- Candidate: registrations ----------

/**
 * GET /api/me/registrations/ — the signed-in candidate's registrations in every
 * institution: [{ id, status, institution, examination{parts…}, exam_class,
 * eligibility, attempts[], active_attempt_id, attempts_remaining }].
 */
export async function listMyRegistrations() {
    const response = await client.get('/me/registrations/');
    return { data: response.data, serverTime: serverTimeOf(response) };
}

// ---------- Candidate: the sitting ----------

/** → { attempt_id, attempt_number, status, started_at, expires_at, violation_count, max_violations, session_key } */
export async function startAttempt(slug, registrationId) {
    const { data } = await client.post(`${base(slug)}/registrations/${registrationId}/start/`);
    return data;
}

/**
 * Continue after a lost tab. Counts as a violation and issues a new session key
 * (the old window stops working). → { ended, session, outcome }
 */
export async function resumeAttempt(slug, registrationId) {
    const { data } = await client.post(`${base(slug)}/registrations/${registrationId}/resume/`);
    return data;
}

/** → attempt summary { id, examination_title, expires_at, violation_count, max_violations, part_attempts } */
export async function getAttempt(slug, attemptId, sessionKey) {
    const response = await client.get(`${base(slug)}/attempts/${attemptId}/`, sessionHeader(sessionKey));
    return { data: response.data, serverTime: serverTimeOf(response) };
}

/** → the whole paper: attempt summary + parts[{ part_id, part_name, answers[{ question_id, question_text, options, selected_option_id, is_flagged }] }] */
export async function getPaper(slug, attemptId, sessionKey) {
    const response = await client.get(`${base(slug)}/attempts/${attemptId}/paper/`, sessionHeader(sessionKey));
    return { data: response.data, serverTime: serverTimeOf(response) };
}

/** Save, change or clear (optionId null) an answer. → { question_id, selected_option_id, answered_at } */
export async function saveAnswer(slug, attemptId, sessionKey, { questionId, optionId }) {
    const { data } = await client.post(
        `${base(slug)}/attempts/${attemptId}/answers/`,
        { question_id: questionId, option_id: optionId ?? null },
        sessionHeader(sessionKey),
    );
    return data;
}

/** Mark or unmark a question for review. → { question_id, is_flagged } */
export async function flagQuestion(slug, attemptId, sessionKey, { questionId, flagged }) {
    const { data } = await client.post(
        `${base(slug)}/attempts/${attemptId}/flags/`,
        { question_id: questionId, flagged },
        sessionHeader(sessionKey),
    );
    return data;
}

/** The candidate left the exam window. → { violation_count, max_violations, ended, outcome } */
export async function recordViolation(slug, attemptId, sessionKey) {
    const { data } = await client.post(`${base(slug)}/attempts/${attemptId}/violations/`, null, sessionHeader(sessionKey));
    return data;
}

/** → outcome { status, message, score, total_marks, percentage, submitted_at, violation_count } */
export async function submitAttempt(slug, attemptId, sessionKey) {
    const { data } = await client.post(`${base(slug)}/attempts/${attemptId}/submit/`, null, sessionHeader(sessionKey));
    return data;
}

/** How an ended attempt ended, with score and percentage (owner only; no session key). */
export async function getOutcome(slug, attemptId) {
    const { data } = await client.get(`${base(slug)}/attempts/${attemptId}/outcome/`);
    return data;
}

// ---------- Administrators: attempt monitoring (read-only) ----------

/** filters: examination, status, candidate */
export async function listAttemptRecords(slug, params = {}) {
    const { data } = await client.get(`${base(slug)}/records/`, { params });
    return data;
}

export async function getAttemptRecord(slug, id) {
    const { data } = await client.get(`${base(slug)}/records/${id}/`);
    return data;
}
