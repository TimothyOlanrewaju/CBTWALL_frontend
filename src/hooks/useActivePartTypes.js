import { useCallback, useMemo } from 'react';

import { listPartTypes } from '../api/examinations';
import useApi from './useApi';

/**
 * Active part types (Professional, General, PSR, …) for the part-name dropdown.
 * Returns { loading, error, names }.
 */
export default function useActivePartTypes() {
    const request = useCallback(() => listPartTypes({ is_active: true }), []);
    const { loading, error, data } = useApi(request);
    return useMemo(() => ({ loading, error, names: (data ?? []).map((t) => t.name) }), [loading, error, data]);
}
