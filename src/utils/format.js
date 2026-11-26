const dateTimeFormatter = new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
});

const dateFormatter = new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short', day: '2-digit' });

/** A calendar date such as "2024-01-01" (no time zone shift). */
export function formatDate(isoDate) {
    if (!isoDate) return '';
    const [y, m, d] = String(isoDate).slice(0, 10).split('-').map(Number);
    const date = new Date(y, (m || 1) - 1, d || 1);
    return Number.isNaN(date.getTime()) ? '' : dateFormatter.format(date);
}

export function formatDateTime(iso) {
    if (!iso) return '';
    const date = new Date(iso);
    return Number.isNaN(date.getTime()) ? '' : dateTimeFormatter.format(date);
}

export function formatMinutes(minutes) {
    if (minutes == null || minutes === '') return '—';
    return `${minutes} min${Number(minutes) === 1 ? '' : 's'}`;
}

/** ISO string from the API -> value for <input type="datetime-local"> (local time). */
export function isoToLocalInput(iso) {
    if (!iso) return '';
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    const pad = (n) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
        date.getHours(),
    )}:${pad(date.getMinutes())}`;
}

/** <input type="datetime-local"> value (local time) -> ISO string, or null when empty. */
export function localInputToIso(value) {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
}
