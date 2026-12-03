// Maps to the backend's /api/auth/ endpoints (apps.accounts).
import client from './client';

/**
 * POST /api/auth/login/ → { access, refresh, user }
 * mode 'staff':     { file_number, password }  (checked by StaffWall; staff never choose an institution)
 * mode 'candidate': { email, password }        (external candidates)
 * mode 'admin':     { username, password }
 */
export async function login(mode, identifier, password) {
    const field = { staff: 'file_number', candidate: 'email', admin: 'username' }[mode];
    const { data } = await client.post('/auth/login/', { [field]: identifier, password });
    return data;
}

/** GET /api/auth/me/ → account, staff identities, candidate record, roles and permissions per institution. */
export async function getCurrentUser() {
    const { data } = await client.get('/auth/me/');
    return data;
}

/** POST /api/auth/logout/ — blacklists the refresh token. Best effort. */
export async function logout(refresh) {
    if (!refresh) return;
    try {
        await client.post('/auth/logout/', { refresh });
    } catch {
        /* the token may already be invalid; signing out locally is enough */
    }
}

/** POST /api/auth/password/change/ → { access, refresh, user } (old tokens stop working). */
export async function changePassword({ oldPassword, newPassword }) {
    const { data } = await client.post('/auth/password/change/', {
        old_password: oldPassword,
        new_password: newPassword,
    });
    return data;
}
