// Maps to the backend app `apps.results` (administrators). Results are
// published as they are generated, so they appear here as soon as an attempt
// ends. Candidates see their own score and percentage elsewhere (/me/registrations/).
import client from './client';

const base = (slug) => `/institutions/${encodeURIComponent(slug)}`;

/**
 * GET results/?examination= → newest first:
 * [{ id, candidate{name, identifier, candidate_type}, examination_id, examination_title,
 *    exam_class{id,label}, profession_code, attempt_status, violation_count, submitted_at,
 *    score, total_marks, pass_mark, percentage, outcome }]
 */
export async function listResults(slug, params = {}) {
    const { data } = await client.get(`${base(slug)}/results/`, { params });
    return data;
}

export async function getResult(slug, id) {
    const { data } = await client.get(`${base(slug)}/results/${id}/`);
    return data;
}

/**
 * Download an examination's result sheet (PDF). Fetched with the signed-in
 * user's token, then saved through a temporary link.
 */
export async function downloadResultSheet(slug, examinationId) {
    const response = await client.get(`${base(slug)}/examinations/${examinationId}/results/pdf/`, {
        responseType: 'blob',
        headers: { Accept: 'application/pdf' },
    });
    const disposition = response.headers['content-disposition'] ?? '';
    const match = /filename="?([^";]+)"?/i.exec(disposition);
    const filename = match ? match[1] : `results-${examinationId}.pdf`;

    const url = window.URL.createObjectURL(response.data);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    return filename;
}
