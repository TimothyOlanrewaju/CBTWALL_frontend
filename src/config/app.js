const appConfig = {
    name: import.meta.env.VITE_APP_NAME || 'CBTWall',
    version: import.meta.env.VITE_APP_VERSION || '1.0.0',
    // Relative by default: in development Vite proxies /api to the backend.
    apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '/api',
    // Where staff set or change their one WALL password (the StaffWall frontend).
    staffWallUrl: import.meta.env.VITE_STAFFWALL_URL || 'http://localhost:5174',
};

export default appConfig;
