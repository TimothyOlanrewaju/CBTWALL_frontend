import { useMemo } from 'react';

import { adminInstitutions } from '../auth/access';
import useAuth from '../auth/useAuth';

/**
 * Institutions the signed-in user may manage, for selection lists:
 * { loading, error, data: [{ code, slug, name }] }. Read from GET /api/auth/me/.
 */
export default function useActiveInstitutions() {
    const { status, user } = useAuth();
    return useMemo(
        () => ({
            loading: status === 'loading',
            error: null,
            data: adminInstitutions(user).map((entry) => entry.institution),
        }),
        [status, user],
    );
}
