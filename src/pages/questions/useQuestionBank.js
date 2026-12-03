import { useCallback, useMemo } from 'react';

import { listPartQuestions, listQuestions } from '../../api/questions';
import useApi from '../../hooks/useApi';
import useExaminationParts from '../../hooks/useExaminationParts';

/**
 * Everything the question bank pages need for one institution: its questions
 * (with options), all part assignments (with audience rules), and its
 * examinations with their parts and classes.
 */
export default function useQuestionBank(slug) {
    const questionsApi = useApi(useCallback(() => listQuestions(slug), [slug]));
    const assignmentsApi = useApi(useCallback(() => listPartQuestions(slug), [slug]));
    const examParts = useExaminationParts(slug);

    return useMemo(() => {
        const questions = questionsApi.data ?? [];
        const assignments = assignmentsApi.data ?? [];
        const questionsById = new Map(questions.map((q) => [q.id, q]));
        const assignmentsByQuestion = new Map();
        const assignmentsByPart = new Map();
        assignments.forEach((pq) => {
            if (!assignmentsByQuestion.has(pq.question)) assignmentsByQuestion.set(pq.question, []);
            assignmentsByQuestion.get(pq.question).push(pq);
            if (!assignmentsByPart.has(pq.part)) assignmentsByPart.set(pq.part, []);
            assignmentsByPart.get(pq.part).push(pq);
        });
        assignmentsByPart.forEach((list) => list.sort((a, b) => a.order - b.order));

        return {
            loading: questionsApi.loading || assignmentsApi.loading || examParts.loading,
            error: questionsApi.error || assignmentsApi.error || examParts.error,
            reload: () => {
                questionsApi.reload();
                assignmentsApi.reload();
                examParts.reload();
            },
            questions,
            questionsById,
            assignmentsByQuestion,
            assignmentsByPart,
            exams: examParts.exams,
            partsById: examParts.partsById,
        };
    }, [questionsApi, assignmentsApi, examParts]);
}
