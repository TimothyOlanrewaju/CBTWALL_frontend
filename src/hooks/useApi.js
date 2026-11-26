import { useCallback, useEffect, useState } from 'react';

import { normalizeError } from '../api/client';

/**
 * Run an async request and expose loading / error / success state.
 * `request` must be memoised (useCallback); a new identity triggers a refetch.
 */
export default function useApi(request) {
    const [nonce, setNonce] = useState(0);
    const [result, setResult] = useState({ request: null, nonce: -1, data: null, error: null });

    useEffect(() => {
        let cancelled = false;
        request()
            .then((data) => {
                if (!cancelled) setResult({ request, nonce, data, error: null });
            })
            .catch((err) => {
                if (!cancelled) setResult({ request, nonce, data: null, error: normalizeError(err) });
            });
        return () => {
            cancelled = true;
        };
    }, [request, nonce]);

    const reload = useCallback(() => setNonce((n) => n + 1), []);

    /** Replace the cached data locally (e.g. after a successful mutation). */
    const setData = useCallback(
        (updater) =>
            setResult((prev) => ({
                ...prev,
                data: typeof updater === 'function' ? updater(prev.data) : updater,
            })),
        [],
    );

    const loading = result.request !== request || result.nonce !== nonce;

    return {
        loading,
        data: loading ? null : result.data,
        error: loading ? null : result.error,
        reload,
        setData,
    };
}
