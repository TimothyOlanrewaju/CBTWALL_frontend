// The backend returns an attempt's session key exactly once (when the attempt
// starts) and requires it on every attempt request. It is kept for this
// browser tab so a page reload can continue the attempt. It is a credential
// for the attempt only; answers are never stored locally.

const key = (attemptId) => `cbt.exam.${attemptId}`;

export function saveExamSession(attemptId, { sessionKey, slug, registrationId }) {
    try {
        window.sessionStorage.setItem(key(attemptId), JSON.stringify({ sessionKey, slug, registrationId }));
    } catch {
        /* storage unavailable: the attempt continues only while this page stays open */
    }
}

export function readExamSession(attemptId) {
    try {
        const raw = window.sessionStorage.getItem(key(attemptId));
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

export function clearExamSession(attemptId) {
    try {
        window.sessionStorage.removeItem(key(attemptId));
    } catch {
        /* nothing to clear */
    }
}
