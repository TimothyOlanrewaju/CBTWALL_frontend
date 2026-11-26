import axios from 'axios';

import { clearTokens, getAccessToken, getRefreshToken, setTokens } from '../auth/tokenStore';
import appConfig from '../config/app';

export const AUTH_EXPIRED_EVENT = 'cbt:auth-expired';

const client = axios.create({
    baseURL: appConfig.apiBaseUrl,
    // Django session auth (admin sign-in) remains supported alongside JWT.
    withCredentials: true,
    xsrfCookieName: 'csrftoken',
    xsrfHeaderName: 'X-CSRFToken',
    headers: { Accept: 'application/json' },
});

const TOKEN_PATHS = ['/auth/token/', '/auth/token/refresh/'];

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
        refreshPromise = (
            refresh
                ? client.post('/auth/token/refresh/', { refresh }).then(({ data }) => {
                      // ROTATE_REFRESH_TOKENS: a new refresh token may be returned.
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
        const canRetry =
            response?.status === 401 && config && !config._retried && !TOKEN_PATHS.includes(config.url);

        if (canRetry && getRefreshToken()) {
            config._retried = true;
            try {
                await refreshAccessToken();
                return client(config);
            } catch {
                clearTokens();
                window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
            }
        } else if (canRetry && getAccessToken()) {
            clearTokens();
            window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
        }
        return Promise.reject(error);
    },
);

/**
 * Convert an axios error into a user-safe shape.
 * - message: a readable summary (never a raw stack trace or server dump)
 * - fieldErrors: DRF validation errors keyed by field (only for 400 responses)
 */
export function normalizeError(error) {
    if (import.meta.env.DEV) {
        console.error('[api]', error);
    }

    const status = error?.response?.status ?? null;
    const data = error?.response?.data;

    if (!error?.response) {
        return {
            status,
            message: 'Unable to reach the server. Check your connection and try again.',
            fieldErrors: {},
        };
    }

    if (status === 400) {
        // Validation messages written by the backend for users.
        if (Array.isArray(data)) {
            return {
                status,
                message: toMessages(data)[0] || 'The request could not be completed.',
                fieldErrors: {},
            };
        }
        if (data && typeof data === 'object') {
            const { non_field_errors: nonField, detail, ...fieldErrors } = data;
            const general = toMessages(nonField).concat(toMessages(detail));
            return {
                status,
                message: general[0] || 'Please correct the highlighted fields and try again.',
                fieldErrors,
            };
        }
    }

    // Service-unavailable messages are written by the backend for users
    // (e.g. "StaffWall could not be reached").
    if (status === 503 && typeof data?.detail === 'string') {
        return { status, message: data.detail, fieldErrors: {} };
    }

    const messages = {
        401: 'Your session has ended or you are not signed in. Please sign in to continue.',
        403: 'You do not have permission to perform this action.',
        404: 'The requested record could not be found.',
    };

    return {
        status,
        message:
            messages[status] ||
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
