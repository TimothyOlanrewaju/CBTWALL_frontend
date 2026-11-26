import { useCallback, useMemo, useState } from 'react';

import useActiveInstitutions from './useActiveInstitutions';

const STORAGE_KEY = 'cbt.admin.institution';

function readStored() {
    try {
        return window.localStorage.getItem(STORAGE_KEY);
    } catch {
        return null;
    }
}

/**
 * The institution whose candidates/registrations/attempts are being managed.
 * Remembers the choice in this browser (a convenience only); defaults to the
 * first active institution.
 * Returns { loading, error, institutions, institution, slug, select(slug) }.
 */
export default function useSelectedInstitution() {
    const { loading, error, data } = useActiveInstitutions();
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
        const institutions = data ?? [];
        const institution = institutions.find((i) => i.slug === chosen) ?? institutions[0] ?? null;
        return { loading, error, institutions, institution, slug: institution?.slug ?? null, select };
    }, [loading, error, data, chosen, select]);
}
