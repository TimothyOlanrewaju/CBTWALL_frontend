import { useCallback, useMemo } from 'react';

import { listExaminations } from '../api/examinations';
import useApi from './useApi';

/**
 * The institution's examinations with their parts and classes, for part
 * pickers and for labelling part ids. Returns { loading, error, exams, partsById, reload }.
 */
export default function useExaminationParts(slug) {
    const request = useCallback(() => listExaminations(slug), [slug]);
    const { loading, error, data, reload } = useApi(request);

    return useMemo(() => {
        const exams = data ?? [];
        const partsById = new Map();
        exams.forEach((exam) =>
            (exam.parts ?? []).forEach((part) =>
                partsById.set(part.id, { ...part, examinationTitle: exam.title, examinationId: exam.id, examination: exam }),
            ),
        );
        return { loading, error, exams, partsById, reload };
    }, [loading, error, data, reload]);
}
