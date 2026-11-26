const appConfig = {
    name: import.meta.env.VITE_APP_NAME || 'CBTWall',
    version: import.meta.env.VITE_APP_VERSION || '1.0.0',
    apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '/api',
    // Django session login/logout (the backend has no auth API yet). Served
    // through the dev proxy so the session cookie is set on this origin.
    backendLoginUrl: '/admin/login/',
    backendLogoutUrl: '/admin/logout/',
};

export default appConfig;
