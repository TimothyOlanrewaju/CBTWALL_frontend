// JWT storage for this browser tab. sessionStorage keeps the user signed in
// across reloads but not after the tab is closed. Every access is guarded:
// storage can be unavailable (private mode, blocked site data).

const ACCESS_KEY = 'cbt.auth.access';
const REFRESH_KEY = 'cbt.auth.refresh';

function read(key) {
    try {
        return window.sessionStorage.getItem(key);
    } catch {
        return null;
    }
}

function write(key, value) {
    try {
        if (value) window.sessionStorage.setItem(key, value);
        else window.sessionStorage.removeItem(key);
    } catch {
        /* storage unavailable: tokens live only in memory for this page */
    }
}

let memoryAccess = read(ACCESS_KEY);
let memoryRefresh = read(REFRESH_KEY);

export function getAccessToken() {
    return memoryAccess;
}

export function getRefreshToken() {
    return memoryRefresh;
}

export function setTokens({ access, refresh }) {
    if (access !== undefined) {
        memoryAccess = access || null;
        write(ACCESS_KEY, memoryAccess);
    }
    if (refresh !== undefined) {
        memoryRefresh = refresh || null;
        write(REFRESH_KEY, memoryRefresh);
    }
}

export function clearTokens() {
    setTokens({ access: null, refresh: null });
}
