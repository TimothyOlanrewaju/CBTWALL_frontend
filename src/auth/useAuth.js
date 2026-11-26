import { useContext } from 'react';

import AuthContext from './AuthContext';

/**
 * { status: 'loading' | 'authenticated' | 'anonymous', user, login(username, password), logout(), refreshUser() }
 * `user` is whatever GET /api/auth/me/ returned; the backend still enforces every permission.
 */
export default function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
    return context;
}
