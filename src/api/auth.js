// Maps to the backend app `apps.accounts` (authentication).
import client from './client';
import appConfig from '../config/app';

/** POST /api/auth/token/ → { access, refresh } */
export async function obtainToken(username, password) {
    const { data } = await client.post('/auth/token/', { username, password });
    return data;
}

/**
 * Staff sign-in with a StaffWall file number and the shared staff password.
 * POST /api/auth/staff-token/ → { access, refresh }
 */
export async function obtainStaffToken(fileNumber, password) {
    const { data } = await client.post('/auth/staff-token/', { file_number: fileNumber, password });
    return data;
}

/** GET /api/auth/me/ → { id, username, display_name, is_staff, candidate: {id, candidate_type} | null, … } */
export async function getCurrentUser() {
    const { data } = await client.get('/auth/me/');
    return data;
}

/** End a Django session too, if one exists (admin sign-in). Best effort. */
export async function endServerSession() {
    try {
        await client.post(appConfig.backendLogoutUrl, null, { baseURL: '' });
    } catch {
        /* no session to end */
    }
}
