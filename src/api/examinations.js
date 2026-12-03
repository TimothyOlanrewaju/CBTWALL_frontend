// Maps to the backend app `apps.examinations` (plus the classification
// catalogue). Every path is scoped to an institution: /api/institutions/<slug>/...
// Endpoints return bare JSON (no envelope, no pagination).
import client from './client';

const base = (slug) => `/institutions/${encodeURIComponent(slug)}`;

// ---------- Examinations ----------

/** filters: status, year, question_selection_mode, exam_type, candidate_category */
export async function listExaminations(slug, params = {}) {
    const { data } = await client.get(`${base(slug)}/examinations/`, { params });
    return data;
}

/** → { id, title, year, status, exam_type, candidate_category, …, max_violations, classes[], parts[] } */
export async function getExamination(slug, id) {
    const { data } = await client.get(`${base(slug)}/examinations/${id}/`);
    return data;
}

/** Create an examination with its parts and classes/streams in one request (all or nothing). */
export async function createExaminationWithParts(slug, payload) {
    const { data } = await client.post(`${base(slug)}/examinations/with-parts/`, payload);
    return data;
}

export async function updateExamination(slug, id, payload) {
    const { data } = await client.patch(`${base(slug)}/examinations/${id}/`, payload);
    return data;
}

// ---------- Parts ----------

export async function createExaminationPart(slug, payload) {
    const { data } = await client.post(`${base(slug)}/examination-parts/`, payload);
    return data;
}

export async function updateExaminationPart(slug, id, payload) {
    const { data } = await client.patch(`${base(slug)}/examination-parts/${id}/`, payload);
    return data;
}

// ---------- Classes (promotion: grade classes) and streams (others: professions) ----------

/**
 * Grade class:        { grade_structure_code, from_level, to_level, pass_mark? }
 * Profession stream:  { profession_code, specialty_code?, pass_mark? }
 * → { id, kind, label, pass_mark, effective_pass_mark, … }
 */
export async function createExaminationClass(slug, examinationId, payload) {
    const { data } = await client.post(`${base(slug)}/examinations/${examinationId}/classes/`, payload);
    return data;
}

export async function updateExaminationClass(slug, examinationId, classId, payload) {
    const { data } = await client.patch(`${base(slug)}/examinations/${examinationId}/classes/${classId}/`, payload);
    return data;
}

/** Only while the examination is a draft. */
export async function deleteExaminationClass(slug, examinationId, classId) {
    await client.delete(`${base(slug)}/examinations/${examinationId}/classes/${classId}/`);
}

// ---------- Readiness ----------

/**
 * Can every candidate audience (class × profession) fill every part?
 * → { ready, basis: 'registrations'|'configuration', audiences_checked,
 *     issues: [{ part{id,name}, audience{description,…}, candidates, required, available }] }
 */
export async function getReadiness(slug, examinationId) {
    const { data } = await client.get(`${base(slug)}/examinations/${examinationId}/readiness/`);
    return data;
}

// ---------- Notices (notice board) ----------

export async function listNotices(slug) {
    const { data } = await client.get(`${base(slug)}/notices/`);
    return data;
}

/** { title, body, examination?, is_published } */
export async function createNotice(slug, payload) {
    const { data } = await client.post(`${base(slug)}/notices/`, payload);
    return data;
}

export async function updateNotice(slug, id, payload) {
    const { data } = await client.patch(`${base(slug)}/notices/${id}/`, payload);
    return data;
}

export async function deleteNotice(slug, id) {
    await client.delete(`${base(slug)}/notices/${id}/`);
}

// ---------- Catalogue (mirrored from StaffWall) ----------

/**
 * Professions (with specialties) and salary structures (with levels) available
 * to the institution. → { professions: [{ code, name, specialties[] }],
 *                         grade_structures: [{ code, name, levels: [{ level, label }] }] }
 */
export async function getCatalogue(slug) {
    const { data } = await client.get(`${base(slug)}/catalogue/`);
    return data;
}
