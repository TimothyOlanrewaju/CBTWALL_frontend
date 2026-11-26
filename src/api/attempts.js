// Maps to the backend app `apps.attempts` (the attempt engine) plus the
// candidate's own registrations. Every rule (timing, navigation, submission)
// is enforced by the backend; these calls only request actions.
import client from './client';

const base = (slug) => `/institutions/${encodeURIComponent(slug)}`;
const sessionHeader = (sessionKey) => ({ headers: { 'X-Exam-Session': sessionKey || '' } });

/** Server clock from the HTTP Date header (ms since epoch), or null if absent. */
function serverTimeOf(response) {
    const value = Date.parse(response?.headers?.date ?? '');
    return Number.isNaN(value) ? null : value;
}

// ---------- Candidate: registrations ----------

/** GET /api/me/registrations/ — the signed-in candidate's registrations. */
export async function listMyRegistrations() {
    const response = await client.get('/me/registrations/');
    return { data: response.data, serverTime: serverTimeOf(response) };
}

// ---------- Candidate: attempt engine ----------

/** → { attempt_id, attempt_number, status, started_at, expires_at, session_key } */
export async function startAttempt(slug, registrationId) {
    const { data } = await client.post(`${base(slug)}/attempts/registrations/${registrationId}/start/`);
    return data;
}

export async function getAttempt(slug, attemptId, sessionKey) {
    const response = await client.get(`${base(slug)}/attempts/attempts/${attemptId}/`, sessionHeader(sessionKey));
    return { data: response.data, serverTime: serverTimeOf(response) };
}

export async function startPart(slug, attemptId, partId, sessionKey) {
    const response = await client.post(
        `${base(slug)}/attempts/attempts/${attemptId}/parts/${partId}/start/`,
        null,
        sessionHeader(sessionKey),
    );
    return { data: response.data, serverTime: serverTimeOf(response) };
}

export async function getPart(slug, attemptId, partId, sessionKey) {
    const response = await client.get(
        `${base(slug)}/attempts/attempts/${attemptId}/parts/${partId}/`,
        sessionHeader(sessionKey),
    );
    return { data: response.data, serverTime: serverTimeOf(response) };
}

export async function completePart(slug, attemptId, partId, sessionKey) {
    const { data } = await client.post(
        `${base(slug)}/attempts/attempts/${attemptId}/parts/${partId}/complete/`,
        null,
        sessionHeader(sessionKey),
    );
    return data;
}

/** → { detail, question_id, selected_option_id, answered_at } */
export async function saveAnswer(slug, attemptId, sessionKey, { questionId, optionId }) {
    const { data } = await client.post(
        `${base(slug)}/attempts/attempts/${attemptId}/answers/`,
        { question_id: questionId, option_id: optionId },
        sessionHeader(sessionKey),
    );
    return data;
}

/** → { detail, attempt_id, status, submitted_at } */
export async function submitAttempt(slug, attemptId, sessionKey) {
    const { data } = await client.post(
        `${base(slug)}/attempts/attempts/${attemptId}/submit/`,
        null,
        sessionHeader(sessionKey),
    );
    return data;
}

// ---------- Admin: attempt records (read-only) ----------

/** filters: examination, status, candidate */
export async function listAttemptRecords(slug, params = {}) {
    const { data } = await client.get(`${base(slug)}/attempt-records/`, { params });
    return data;
}

export async function getAttemptRecord(slug, id) {
    const { data } = await client.get(`${base(slug)}/attempt-records/${id}/`);
    return data;
}
