import { useCallback, useEffect, useMemo, useState } from 'react';

import * as authApi from '../api/auth';
import { AUTH_EXPIRED_EVENT, PASSWORD_CHANGE_REQUIRED_EVENT } from '../api/client';
import AuthContext from './AuthContext';
import { clearTokens, getRefreshToken, setTokens } from './tokenStore';

function AuthProvider({ children }) {
    // The current user is resolved from the backend on load, using a stored JWT.
    const [state, setState] = useState({ status: 'loading', user: null });

    useEffect(() => {
        let cancelled = false;
        authApi
            .getCurrentUser()
            .then((user) => !cancelled && setState({ status: 'authenticated', user }))
            .catch(() => !cancelled && setState({ status: 'anonymous', user: null }));

        const onExpired = () => setState({ status: 'anonymous', user: null });
        // The backend refused a request until a temporary password is replaced:
        // reflect that in the user so the route guards send them to the form.
        const onPasswordChangeRequired = () =>
            setState((s) => (s.user ? { ...s, user: { ...s.user, must_change_password: true } } : s));
        window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
        window.addEventListener(PASSWORD_CHANGE_REQUIRED_EVENT, onPasswordChangeRequired);
        return () => {
            cancelled = true;
            window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
            window.removeEventListener(PASSWORD_CHANGE_REQUIRED_EVENT, onPasswordChangeRequired);
        };
    }, []);

    /** mode: 'staff' (file number), 'candidate' (email) or 'admin' (username). */
    const login = useCallback(async (mode, identifier, password) => {
        // Start clean: tokens left from an earlier session must not interfere.
        clearTokens();
        const { access, refresh, user } = await authApi.login(mode, identifier, password);
        setTokens({ access, refresh });
        setState({ status: 'authenticated', user });
        return user;
    }, []);

    const logout = useCallback(async () => {
        await authApi.logout(getRefreshToken());
        clearTokens();
        setState({ status: 'anonymous', user: null });
    }, []);

    /** Replace a (temporary) password. The old tokens stop working; new ones are returned. */
    const changePassword = useCallback(async (oldPassword, newPassword) => {
        const { access, refresh, user } = await authApi.changePassword({ oldPassword, newPassword });
        setTokens({ access, refresh });
        setState({ status: 'authenticated', user });
        return user;
    }, []);

    /** Reload the account, e.g. after roles changed. */
    const refreshUser = useCallback(async () => {
        const user = await authApi.getCurrentUser();
        setState({ status: 'authenticated', user });
        return user;
    }, []);

    const value = useMemo(
        () => ({ ...state, login, logout, changePassword, refreshUser }),
        [state, login, logout, changePassword, refreshUser],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
