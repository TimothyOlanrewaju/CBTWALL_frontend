// Maps to the backend app `apps.accounts`.
import client from './client';

/** GET /api/institutions/ → [{ id, name, code, slug, is_active }] */
export async function listInstitutions(params = {}) {
    const { data } = await client.get('/institutions/', { params });
    return data;
}
