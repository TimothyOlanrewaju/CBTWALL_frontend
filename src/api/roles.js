// Role suspensions (apps.accounts): officer or candidate, never both. When
// someone holding an officer or admin role is registered for an examination,
// those roles are suspended; only the Institution Administrator restores them.
import client from './client';

const base = (slug) => `/institutions/${encodeURIComponent(slug)}/role-suspensions`;

/** status: 'open' (default) | 'restored' | 'all' */
export async function listRoleSuspensions(slug, status = 'open') {
    const { data } = await client.get(`${base(slug)}/`, { params: { status } });
    return data;
}

/** Restore a suspended role, with a reason. Refused while the person is sitting an examination. */
export async function restoreRole(slug, suspensionId, reason) {
    const { data } = await client.post(`${base(slug)}/${suspensionId}/restore/`, { reason });
    return data;
}
