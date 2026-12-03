// Maps to the backend app `apps.candidates`. Every path is scoped to an
// institution (by slug) and checked against the user's role in it.
import client from './client';

const base = (slug) => `/institutions/${encodeURIComponent(slug)}`;

// ---------- Candidates ----------

export async function listCandidates(slug) {
    const { data } = await client.get(`${base(slug)}/candidates/`);
    return data;
}

export async function getCandidate(slug, id) {
    const { data } = await client.get(`${base(slug)}/candidates/${id}/`);
    return data;
}

/**
 * Create an external candidate and their sign-in account, owned by this institution.
 * { first_name, middle_name?, last_name, email, phone_number?, date_of_birth?, gender?,
 *   address?, profession_code, specialty_code? }
 * → the candidate plus a one-time temporary_password and temporary_password_expires_at.
 */
export async function createExternalCandidate(slug, payload) {
    const { data } = await client.post(`${base(slug)}/candidates/external/`, payload);
    return data;
}

/** New temporary password for an external candidate this institution owns. → { temporary_password, temporary_password_expires_at } */
export async function resetCandidatePassword(slug, candidateId) {
    const { data } = await client.post(`${base(slug)}/candidates/${candidateId}/reset-password/`);
    return data;
}

// ---------- Registrations ----------

export async function listRegistrations(slug) {
    const { data } = await client.get(`${base(slug)}/registrations/`);
    return data;
}

export async function getRegistration(slug, id) {
    const { data } = await client.get(`${base(slug)}/registrations/${id}/`);
    return data;
}

/**
 * The backend sets source=ADMIN and status=PENDING_REVIEW, and places an
 * external candidate in the stream matching their profession. Staff join
 * examinations that have classes through the eligibility list instead.
 */
export async function createRegistration(slug, { candidate, examination }) {
    const { data } = await client.post(`${base(slug)}/registrations/create/`, { candidate, examination });
    return data;
}

/** action: 'APPROVED' | 'REJECTED' → { registration, history } */
export async function reviewRegistration(slug, id, { action, reason }) {
    const { data } = await client.post(`${base(slug)}/registrations/${id}/approval/`, { action, reason });
    return data;
}

export async function listApprovalHistory(slug, id) {
    const { data } = await client.get(`${base(slug)}/registrations/${id}/approval-history/`);
    return data;
}

// ---------- Eligibility on a registration ----------

export async function listEligibilityDecisions(slug, id) {
    const { data } = await client.get(`${base(slug)}/registrations/${id}/eligibility/`);
    return data;
}

/** Runs the backend evaluation (StaffWall for staff; NOT_REQUIRED for external). */
export async function evaluateEligibility(slug, id, payload = {}) {
    const { data } = await client.post(`${base(slug)}/registrations/${id}/eligibility/`, payload);
    return data;
}

/** decision: 'ELIGIBLE' | 'INELIGIBLE'; reason required. */
export async function overrideEligibility(slug, id, { decision, reason }) {
    const { data } = await client.post(`${base(slug)}/registrations/${id}/eligibility/override/`, {
        decision,
        reason,
    });
    return data;
}
