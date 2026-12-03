import { useCallback, useMemo } from 'react';

import { getCatalogue } from '../api/examinations';
import useApi from './useApi';

/**
 * The institution's professions (with specialties) and salary structures (with
 * levels), copied from StaffWall. Returns { loading, error, reload,
 * professions, gradeStructures, professionName(code), specialtyName(code) }.
 */
export default function useCatalogue(slug) {
    const request = useCallback(() => getCatalogue(slug), [slug]);
    const { loading, data, error, reload } = useApi(request);

    return useMemo(() => {
        const professions = data?.professions ?? [];
        const gradeStructures = data?.grade_structures ?? [];
        const professionNames = new Map(professions.map((p) => [p.code, p.name]));
        const specialtyNames = new Map(professions.flatMap((p) => p.specialties.map((s) => [s.code, s.name])));
        return {
            loading,
            error,
            reload,
            professions,
            gradeStructures,
            professionName: (code) => professionNames.get(code) ?? code,
            specialtyName: (code) => specialtyNames.get(code) ?? code,
        };
    }, [loading, data, error, reload]);
}
