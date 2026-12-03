// A promotion examination's eligibility list (apps.candidates.eligibility_lists):
// generate from StaffWall → officers correct it → submit → the Eligibility
// Approver approves (publishes and locks) or returns it → enroll.
// Base path: /api/institutions/<slug>/examinations/<exam_id>/eligibility-list/
import client from './client';

const base = (slug, examId) =>
    `/institutions/${encodeURIComponent(slug)}/examinations/${examId}/eligibility-list`;

/** → { id, examination, status: DRAFT|AWAITING_APPROVAL|APPROVED, as_of, …, counts{entries,eligible,needs_review,enrolled} } */
export async function getEligibilityList(slug, examId) {
    const { data } = await client.get(`${base(slug, examId)}/`);
    return data;
}

/** Generate or refresh from StaffWall (draft only). */
export async function generateEligibilityList(slug, examId) {
    const { data } = await client.post(`${base(slug, examId)}/generate/`);
    return data;
}

/** filters: status, class, search */
export async function listEntries(slug, examId, params = {}) {
    const { data } = await client.get(`${base(slug, examId)}/entries/`, { params });
    return data;
}

/** Add a staff member the list omitted (looked up in StaffWall). */
export async function addEntry(slug, examId, { fileNumber, reason }) {
    const { data } = await client.post(`${base(slug, examId)}/entries/`, { file_number: fileNumber, reason });
    return data;
}

/** action: 'include' | 'exclude' | 'clear' (undo an officer decision); reason required. */
export async function decideEntry(slug, examId, entryId, action, reason) {
    const { data } = await client.post(`${base(slug, examId)}/entries/${entryId}/${action}/`, { reason });
    return data;
}

export async function submitEligibilityList(slug, examId) {
    const { data } = await client.post(`${base(slug, examId)}/submit/`);
    return data;
}

/** Eligibility Approver: publish and lock. */
export async function approveEligibilityList(slug, examId) {
    const { data } = await client.post(`${base(slug, examId)}/approve/`);
    return data;
}

/** Eligibility Approver: send back to draft with a reason. */
export async function returnEligibilityList(slug, examId, reason) {
    const { data } = await client.post(`${base(slug, examId)}/return/`, { reason });
    return data;
}

/** Superusers only: reopen an approved list (it then needs approving again). */
export async function reopenEligibilityList(slug, examId, reason) {
    const { data } = await client.post(`${base(slug, examId)}/reopen/`, { reason });
    return data;
}

/** Enroll all eligible staff, or the given entry ids. → { enrolled, skipped } */
export async function enrollEligibilityList(slug, examId, entryIds) {
    const { data } = await client.post(`${base(slug, examId)}/enroll/`, entryIds ? { entry_ids: entryIds } : {});
    return data;
}

/** Immutable history of the list. */
export async function listEvents(slug, examId) {
    const { data } = await client.get(`${base(slug, examId)}/events/`);
    return data;
}
