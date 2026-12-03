// Maps to the backend app `apps.questions`: the institution's private question
// bank, options, part assignments and their audience rules. Every path is
// scoped to an institution: /api/institutions/<slug>/...
import client from './client';

const base = (slug) => `/institutions/${encodeURIComponent(slug)}`;

// ---------- Questions ----------

/** filters: is_active, difficulty, question_type. Unpaginated. */
export async function listQuestions(slug, params = {}) {
    const { data } = await client.get(`${base(slug)}/questions/`, { params });
    return data;
}

export async function getQuestion(slug, id) {
    const { data } = await client.get(`${base(slug)}/questions/${id}/`);
    return data;
}

/**
 * Create one question with its options (and optionally assign it to a part)
 * atomically via POST questions/bulk/. Returns the created question.
 */
export async function createQuestionWithOptions(slug, question) {
    const { data } = await client.post(`${base(slug)}/questions/bulk/`, { questions: [question] });
    return data[0];
}

export async function updateQuestion(slug, id, payload) {
    const { data } = await client.patch(`${base(slug)}/questions/${id}/`, payload);
    return data;
}

export async function deleteQuestion(slug, id) {
    await client.delete(`${base(slug)}/questions/${id}/`);
}

// ---------- Options ----------

export async function createOption(slug, payload) {
    const { data } = await client.post(`${base(slug)}/question-options/`, payload);
    return data;
}

export async function updateOption(slug, id, payload) {
    const { data } = await client.patch(`${base(slug)}/question-options/${id}/`, payload);
    return data;
}

export async function deleteOption(slug, id) {
    await client.delete(`${base(slug)}/question-options/${id}/`);
}

// ---------- Part assignments ----------

/** filters: part, question, is_active. Each assignment includes its audience_rules. */
export async function listPartQuestions(slug, params = {}) {
    const { data } = await client.get(`${base(slug)}/part-questions/`, { params });
    return data;
}

export async function createPartQuestion(slug, payload) {
    const { data } = await client.post(`${base(slug)}/part-questions/`, payload);
    return data;
}

export async function updatePartQuestion(slug, id, payload) {
    const { data } = await client.patch(`${base(slug)}/part-questions/${id}/`, payload);
    return data;
}

export async function deletePartQuestion(slug, id) {
    await client.delete(`${base(slug)}/part-questions/${id}/`);
}

// ---------- Audience rules (who receives an assigned question) ----------

/**
 * { candidate_type: '' | 'STAFF' | 'EXTERNAL', class_ids: [], profession_codes: [], specialty_codes: [] }
 * Inside a rule every condition that is set must match; a list matches any of
 * its values; an assignment matches if any one rule matches; no rules = everyone.
 * → { id, candidate_type, classes[{id,label}], profession_codes, specialty_codes, description }
 */
export async function createAudienceRule(slug, partQuestionId, payload) {
    const { data } = await client.post(`${base(slug)}/part-questions/${partQuestionId}/audience-rules/`, payload);
    return data;
}

export async function deleteAudienceRule(slug, partQuestionId, ruleId) {
    await client.delete(`${base(slug)}/part-questions/${partQuestionId}/audience-rules/${ruleId}/`);
}
