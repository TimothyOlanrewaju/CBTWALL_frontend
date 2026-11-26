import { useCallback, useEffect, useMemo, useState } from 'react';

import { endServerSession, getCurrentUser, obtainStaffToken, obtainToken } from '../api/auth';
import { AUTH_EXPIRED_EVENT } from '../api/client';
import AuthContext from './AuthContext';
import { clearTokens, setTokens } from './tokenStore';

function AuthProvider({ children }) {
    // The current user is resolved from the backend on load: a stored JWT or
    // an existing Django session both work.
    const [state, setState] = useState({ status: 'loading', user: null });

    useEffect(() => {
        let cancelled = false;
        getCurrentUser()
            .then((user) => !cancelled && setState({ status: 'authenticated', user }))
            .catch(() => !cancelled && setState({ status: 'anonymous', user: null }));

        const onExpired = () => setState({ status: 'anonymous', user: null });
        window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
        return () => {
            cancelled = true;
            window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
        };
    }, []);

    /** mode: 'admin' (username) or 'staff' (StaffWall file number). */
    const login = useCallback(async (identifier, password, mode = 'admin') => {
        const tokens =
            mode === 'staff' ? await obtainStaffToken(identifier, password) : await obtainToken(identifier, password);
        setTokens(tokens);
        const user = await getCurrentUser();
        setState({ status: 'authenticated', user });
        return user;
    }, []);

    const logout = useCallback(async () => {
        clearTokens();
        await endServerSession();
        setState({ status: 'anonymous', user: null });
    }, []);

    const value = useMemo(() => ({ ...state, login, logout }), [state, login, logout]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
