// Maps to the backend app `apps.questions` (question bank, options, part assignments).
import client from './client';

// ---------- Questions ----------

/** GET /api/questions/ — filters: is_active, difficulty, question_type. Unpaginated. */
export async function listQuestions(params = {}) {
    const { data } = await client.get('/questions/', { params });
    return data;
}

export async function getQuestion(id) {
    const { data } = await client.get(`/questions/${id}/`);
    return data;
}

/**
 * Create one question with its options (and optionally assign it to a part)
 * atomically via POST /api/questions/bulk/. Returns the created question.
 */
export async function createQuestionWithOptions(question) {
    const { data } = await client.post('/questions/bulk/', { questions: [question] });
    return data[0];
}

export async function updateQuestion(id, payload) {
    const { data } = await client.patch(`/questions/${id}/`, payload);
    return data;
}

export async function deleteQuestion(id) {
    await client.delete(`/questions/${id}/`);
}

// ---------- Options ----------

export async function createOption(payload) {
    const { data } = await client.post('/question-options/', payload);
    return data;
}

export async function updateOption(id, payload) {
    const { data } = await client.patch(`/question-options/${id}/`, payload);
    return data;
}

export async function deleteOption(id) {
    await client.delete(`/question-options/${id}/`);
}

// ---------- Part assignments ----------

/** GET /api/part-questions/ — filters: part, question, is_active */
export async function listPartQuestions(params = {}) {
    const { data } = await client.get('/part-questions/', { params });
    return data;
}

export async function createPartQuestion(payload) {
    const { data } = await client.post('/part-questions/', payload);
    return data;
}

export async function updatePartQuestion(id, payload) {
    const { data } = await client.patch(`/part-questions/${id}/`, payload);
    return data;
}

export async function deletePartQuestion(id) {
    await client.delete(`/part-questions/${id}/`);
}
