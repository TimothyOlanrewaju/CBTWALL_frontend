// Maps to the backend app `apps.examinations`.
// Endpoints return bare JSON (no envelope, no pagination).
import client from './client';

export async function listExaminations(params = {}) {
    const { data } = await client.get('/examinations/', { params });
    return data;
}

export async function getExamination(id) {
    const { data } = await client.get(`/examinations/${id}/`);
    return data;
}

/** Create an examination together with its parts (atomic on the backend). */
export async function createExaminationWithParts(payload) {
    const { data } = await client.post('/examinations/with-parts/', payload);
    return data;
}

export async function updateExamination(id, payload) {
    const { data } = await client.patch(`/examinations/${id}/`, payload);
    return data;
}

/** GET /api/part-types/ → [{ id, name, description, display_order, is_active }] (admin-managed catalogue) */
export async function listPartTypes(params = {}) {
    const { data } = await client.get('/part-types/', { params });
    return data;
}

export async function createExaminationPart(payload) {
    const { data } = await client.post('/examination-parts/', payload);
    return data;
}

export async function updateExaminationPart(id, payload) {
    const { data } = await client.patch(`/examination-parts/${id}/`, payload);
    return data;
}
