// Presentation of backend examination data for candidates. These are labels
// only: whether an attempt may start is decided by the backend when the
// candidate presses Start.

import { formatDateTime } from '../../utils/format';

/** → { status, label } for StatusBadge, from exam.status and its schedule. */
export function availabilityOf(exam, now) {
    const start = exam.scheduled_start ? Date.parse(exam.scheduled_start) : null;
    const end = exam.scheduled_end ? Date.parse(exam.scheduled_end) : null;

    if (exam.status === 'OPEN') {
        if (start && now < start) return { status: 'PUBLISHED', label: `Opens ${formatDateTime(exam.scheduled_start)}` };
        if (end && now > end) return { status: 'CLOSED', label: 'Window ended' };
        return { status: 'OPEN', label: 'Open now' };
    }
    if (exam.status === 'PUBLISHED') return { status: 'PUBLISHED', label: 'Not open yet' };
    if (exam.status === 'CLOSED' || exam.status === 'ARCHIVED') return { status: 'CLOSED', label: 'Closed' };
    return { status: exam.status, label: 'Not available' };
}

/** The registration's attempt in progress, or null. */
export const activeAttemptOf = (registration) =>
    (registration.attempts ?? []).find((a) => a.id === registration.active_attempt_id) ?? null;

/** Attempts that have ended (submitted, time ran out, or ended for violations). */
export const endedAttemptsOf = (registration) =>
    (registration.attempts ?? []).filter((a) => a.status !== 'IN_PROGRESS' && a.status !== 'NOT_STARTED');
