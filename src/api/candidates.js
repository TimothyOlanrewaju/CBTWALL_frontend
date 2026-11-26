// Maps to the backend app `apps.candidates`. Admin endpoints are scoped to an
// institution (by slug) and checked against the user's institution roles.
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

// ---------- Registrations ----------

export async function listRegistrations(slug) {
    const { data } = await client.get(`${base(slug)}/registrations/`);
    return data;
}

export async function getRegistration(slug, id) {
    const { data } = await client.get(`${base(slug)}/registrations/${id}/`);
    return data;
}

/** The backend sets source=ADMIN and status=PENDING_REVIEW. */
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

// ---------- Eligibility ----------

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

// ---------- StaffWall (staff users only) ----------

/** Evaluate all ACTIVE StaffWall staff for an examination → { evaluated, eligible, ineligible, registered, already_registered } */
export async function runEligibility(slug, examinationId) {
    const { data } = await client.post(`${base(slug)}/examinations/${examinationId}/eligibility-run/`);
    return data;
}

/** → { senior_from_grade_level, senior_cycle_years, junior_cycle_years, allow_previously_denied, is_default } */
export async function getEligibilityPolicy(slug, examinationId) {
    const { data } = await client.get(`${base(slug)}/examinations/${examinationId}/eligibility-policy/`);
    return data;
}

export async function updateEligibilityPolicy(slug, examinationId, policy) {
    const { data } = await client.put(`${base(slug)}/examinations/${examinationId}/eligibility-policy/`, policy);
    return data;
}

/** StaffWall facts and a read-only eligibility preview → { staff, can_sign_in, examinations: [...] } */
export async function lookupStaff(slug, fileNumber) {
    const { data } = await client.get(`${base(slug)}/staff-lookup/`, { params: { file_number: fileNumber } });
    return data;
}
