import { useCallback } from 'react';

import { listInstitutions } from '../api/accounts';
import useApi from './useApi';

/** Active institutions for selection lists. */
export default function useActiveInstitutions() {
    const request = useCallback(() => listInstitutions({ is_active: true }), []);
    return useApi(request);
}
