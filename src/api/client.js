import axios from 'axios';

import { clearTokens, getAccessToken, getRefreshToken, setTokens } from '../auth/tokenStore';
import appConfig from '../config/app';

/** Fired when the session can no longer be renewed: the user must sign in again. */
export const AUTH_EXPIRED_EVENT = 'cbt:auth-expired';
/** Fired when the backend says a temporary password must be replaced first. */
export const PASSWORD_CHANGE_REQUIRED_EVENT = 'cbt:password-change-required';

const client = axios.create({
    baseURL: appConfig.apiBaseUrl,
    headers: { Accept: 'application/json' },
});

// Requests that must never carry (or try to renew) the access token.
const TOKEN_PATHS = ['/auth/login/', '/auth/refresh/'];

client.interceptors.request.use((config) => {
    const token = getAccessToken();
    if (token && !TOKEN_PATHS.includes(config.url)) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// One refresh at a time; concurrent 401s wait for the same request.
let refreshPromise = null;

function refreshAccessToken() {
    if (!refreshPromise) {
        const refresh = getRefreshToken();
        const sentWith = refresh;
        refreshPromise = (
            refresh
                ? client.post('/auth/refresh/', { refresh }).then(({ data }) => {
                      // A new sign-in happened meanwhile: keep its tokens.
                      if (getRefreshToken() !== sentWith) return getAccessToken();
                      // Refresh tokens are single use: the response carries the next one.
                      setTokens({ access: data.access, refresh: data.refresh ?? refresh });
                      return data.access;
                  })
                : Promise.reject(new Error('No refresh token'))
        ).finally(() => {
            refreshPromise = null;
        });
    }
    return refreshPromise;
}

client.interceptors.response.use(
    (response) => response,
    async (error) => {
        const { config, response } = error;

        if (response?.status === 403 && response.data?.code === 'password_change_required') {
            window.dispatchEvent(new Event(PASSWORD_CHANGE_REQUIRED_EVENT));
            return Promise.reject(error);
        }

        const canRetry =
            response?.status === 401 && config && !config._retried && !TOKEN_PATHS.includes(config.url);

        // Only end the session if the tokens that failed are still the current
        // ones. A request from an earlier session must not sign out a newer one.
        const refreshAtFailure = getRefreshToken();
        const sentAccess = config?.headers?.Authorization;
        const stillCurrent = () =>
            getRefreshToken() === refreshAtFailure && sentAccess === `Bearer ${getAccessToken()}`;

        if (canRetry && refreshAtFailure) {
            config._retried = true;
            try {
                await refreshAccessToken();
                return client(config);
            } catch {
                if (getRefreshToken() === refreshAtFailure) {
                    clearTokens();
                    window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
                }
            }
        } else if (canRetry && getAccessToken() && stillCurrent()) {
            clearTokens();
            window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
        }
        return Promise.reject(error);
    },
);

const STATUS_MESSAGES = {
    401: 'Your session has ended or you are not signed in. Please sign in to continue.',
    403: 'You do not have permission to perform this action.',
    404: 'The requested record could not be found.',
    429: 'Too many attempts. Please wait a moment and try again.',
};

/**
 * Convert an axios error into a user-safe shape.
 * - status:      HTTP status, or null when the server could not be reached
 * - code:        the backend's machine-readable error code, when it sent one
 * - message:     a readable summary (never a raw stack trace or server dump)
 * - fieldErrors: DRF validation errors keyed by field (only for 400 responses)
 */
export function normalizeError(error) {
    if (import.meta.env.DEV) {
        console.error('[api]', error);
    }

    const status = error?.response?.status ?? null;
    const data = error?.response?.data;
    const code = typeof data?.code === 'string' ? data.code : null;

    if (!error?.response) {
        return {
            status,
            code,
            message: 'Unable to reach the server. Check your connection and try again.',
            fieldErrors: {},
        };
    }

    if (status === 400) {
        // Validation and business-rule messages written by the backend for users.
        if (Array.isArray(data)) {
            return {
                status,
                code,
                message: toMessages(data)[0] || 'The request could not be completed.',
                fieldErrors: {},
            };
        }
        if (data && typeof data === 'object') {
            // eslint-disable-next-line no-unused-vars
            const { non_field_errors: nonField, detail, code: _code, ...fieldErrors } = data;
            const general = toMessages(nonField).concat(toMessages(detail));
            return {
                status,
                code,
                message: general[0] || 'Please correct the highlighted fields and try again.',
                fieldErrors,
            };
        }
    }

    // Messages the backend writes for users on these statuses (e.g. "Staff
    // sign-in is temporarily unavailable", "Set a new password in StaffWall").
    if ([409, 502, 503].includes(status) && typeof data?.detail === 'string') {
        return { status, code, message: data.detail, fieldErrors: {} };
    }

    return {
        status,
        code,
        message:
            STATUS_MESSAGES[status] ||
            (status >= 500
                ? 'The server encountered a problem. Please try again later.'
                : 'Something went wrong. Please try again.'),
        fieldErrors: {},
    };
}

/** Normalise a DRF error value (string | string[] | nested) into a list of strings. */
export function toMessages(value) {
    if (value == null) return [];
    if (typeof value === 'string') return [value];
    if (Array.isArray(value)) return value.filter((v) => typeof v === 'string');
    return [];
}

export default client;
