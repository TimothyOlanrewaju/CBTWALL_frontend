// Maps to the backend app `apps.results` (administrators only).
import client from './client';

const base = (slug) => `/institutions/${encodeURIComponent(slug)}/results`;

/** GET /api/institutions/<slug>/results/ → results, newest first */
export async function listResults(slug) {
    const { data } = await client.get(`${base(slug)}/`);
    return data;
}

export async function getResult(slug, id) {
    const { data } = await client.get(`${base(slug)}/${id}/`);
    return data;
}
