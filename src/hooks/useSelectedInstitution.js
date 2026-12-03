import { useCallback, useMemo, useState } from 'react';

import { adminInstitutions } from '../auth/access';
import useAuth from '../auth/useAuth';

const STORAGE_KEY = 'cbt.admin.institution';

function readStored() {
    try {
        return window.localStorage.getItem(STORAGE_KEY);
    } catch {
        return null;
    }
}

/**
 * The institution being managed in the admin area, chosen from the
 * institutions where the signed-in user holds permissions (GET /api/auth/me/).
 * Remembers the choice in this browser (a convenience only) and defaults to
 * the first one.
 *
 * Returns { loading, error, institutions, institution, slug, access, select(slug) }:
 * institutions are [{ code, slug, name }]; access is the matching me.institutions
 * entry ({ roles, permissions, all_permissions }).
 */
export default function useSelectedInstitution() {
    const { status, user } = useAuth();
    const [chosen, setChosen] = useState(readStored);

    const select = useCallback((slug) => {
        setChosen(slug);
        try {
            window.localStorage.setItem(STORAGE_KEY, slug);
        } catch {
            /* preference not persisted */
        }
    }, []);

    return useMemo(() => {
        const entries = adminInstitutions(user);
        const institutions = entries.map((e) => e.institution);
        const access = entries.find((e) => e.institution.slug === chosen) ?? entries[0] ?? null;
        const institution = access?.institution ?? null;
        return {
            loading: status === 'loading',
            error: null,
            institutions,
            institution,
            slug: institution?.slug ?? null,
            access,
            select,
        };
    }, [status, user, chosen, select]);
}
