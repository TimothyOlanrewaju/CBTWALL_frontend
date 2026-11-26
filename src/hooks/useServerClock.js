import { useCallback, useEffect, useState } from 'react';

/**
 * Server-anchored clock.
 * - `sync(serverTime)` records the offset between the server clock (HTTP Date
 *   header of an API response) and this browser's clock.
 * - `now` is the current server time in ms, refreshed every `tickMs`.
 * The browser clock only interpolates between synchronisation points; it never
 * decides a deadline (deadlines come from the backend).
 */
export default function useServerClock(tickMs = 1000) {
    const [offset, setOffset] = useState(0);
    const [clientNow, setClientNow] = useState(() => Date.now());

    useEffect(() => {
        const id = window.setInterval(() => setClientNow(Date.now()), tickMs);
        return () => window.clearInterval(id);
    }, [tickMs]);

    const sync = useCallback((serverTime) => {
        if (typeof serverTime === 'number' && !Number.isNaN(serverTime)) {
            const client = Date.now();
            setOffset(serverTime - client);
            setClientNow(client);
        }
    }, []);

    return { now: clientNow + offset, sync };
}
