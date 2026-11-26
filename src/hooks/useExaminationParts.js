import { useCallback, useMemo } from 'react';

import { listExaminations } from '../api/examinations';
import useApi from './useApi';

/**
 * All examinations with their parts, for part pickers and for labelling
 * part ids. Returns { loading, error, exams, partsById }.
 */
export default function useExaminationParts() {
    const request = useCallback(() => listExaminations(), []);
    const { loading, error, data, reload } = useApi(request);

    return useMemo(() => {
        const exams = data ?? [];
        const partsById = new Map();
        exams.forEach((exam) =>
            (exam.parts ?? []).forEach((part) =>
                partsById.set(part.id, { ...part, examinationTitle: exam.title, examinationId: exam.id }),
            ),
        );
        return { loading, error, exams, partsById, reload };
    }, [loading, error, data, reload]);
}
