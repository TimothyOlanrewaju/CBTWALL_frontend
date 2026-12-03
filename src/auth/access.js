// Which area a signed-in user belongs in, read from GET /api/auth/me/.
// These are display hints only: the backend checks every request.
//
// Officer or candidate, never both (confirmed 2026-11-30): a user with any
// permission in an institution (or a superuser) uses the admin area. When an
// officer is registered for an examination the backend suspends their roles,
// their permissions disappear, and they use the candidate area instead.

import routePaths from '../routes/routePaths';

/** "Ngozi Eze", falling back to the username or email. */
export function displayName(user) {
    if (!user) return '';
    const full = [user.first_name, user.last_name].filter(Boolean).join(' ').trim();
    return full || user.username || user.email || 'Signed-in user';
}

/** Institutions where the user may work in the admin area: [{ institution, roles, permissions, all_permissions }]. */
export function adminInstitutions(user) {
    return (user?.institutions ?? []).filter((i) => i.all_permissions || i.permissions.length > 0);
}

export function isAdmin(user) {
    return Boolean(user?.is_superuser) || adminInstitutions(user).length > 0;
}

/** Candidates (staff or external) and staff without admin access use the candidate area. */
export function isCandidateArea(user) {
    if (!user || isAdmin(user)) return false;
    return Boolean(user.candidate) || user.account_type === 'STAFF';
}

/** Whether the user holds `permission` ("app.codename") in the institution with this slug. */
export function can(user, slug, permission) {
    if (user?.is_superuser) return true;
    const entry = (user?.institutions ?? []).find((i) => i.institution.slug === slug);
    return Boolean(entry && (entry.all_permissions || entry.permissions.includes(permission)));
}

/** Whether the user holds `permission` in any institution. */
export function canAnywhere(user, permission) {
    if (user?.is_superuser) return true;
    return (user?.institutions ?? []).some((i) => i.all_permissions || i.permissions.includes(permission));
}

/** A temporary password must be replaced before anything else (ADMIN and EXTERNAL accounts). */
export function mustChangePassword(user) {
    return Boolean(user?.must_change_password);
}

/** The area a signed-in user belongs in. */
export function homePathFor(user) {
    if (mustChangePassword(user)) return routePaths.account.changePassword;
    if (isAdmin(user)) return routePaths.admin.root;
    if (isCandidateArea(user)) return routePaths.candidate.dashboard;
    return routePaths.account.noAccess;
}

/** Whether this user's area includes the given in-app path. */
export function canVisit(user, path) {
    if (!path) return false;
    if (mustChangePassword(user)) return path === routePaths.account.changePassword;
    if (path === '/admin' || path.startsWith('/admin/')) return isAdmin(user);
    if (path === routePaths.candidate.root || path.startsWith(`${routePaths.candidate.root}/`)) {
        return isCandidateArea(user);
    }
    return true;
}

/**
 * Where to go after signing in: the remembered `next` page when this account
 * may open it, otherwise the account's own home.
 */
export function destinationAfterSignIn(user, next) {
    return next && canVisit(user, next) ? next : homePathFor(user);
}
