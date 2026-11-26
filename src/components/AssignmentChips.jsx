import { Link } from 'react-router-dom';
import { FiLayers } from 'react-icons/fi';

import routePaths from '../routes/routePaths';

/**
 * Where a question is used: one "Exam › Part" chip per part assignment.
 * assignments: [{ id, part, is_active }]  (from /api/part-questions/)
 * partsById: Map(part id → { name, examinationTitle, examinationId })
 * Inactive assignments are shown muted with an "inactive" text label.
 */
function AssignmentChips({ assignments, partsById, emptyLabel = 'Not assigned' }) {
    if (!assignments || assignments.length === 0) {
        return <span className="cell-subtext">{emptyLabel}</span>;
    }

    return (
        <ul className="assignment-chips">
            {assignments.map((a) => {
                const part = partsById.get(a.part);
                const label = part ? `${part.examinationTitle} › ${part.name}` : `Part #${a.part}`;
                return (
                    <li key={a.id}>
                        {part ? (
                            <Link
                                to={routePaths.admin.examinationDetail(part.examinationId)}
                                className={`assignment-chip${a.is_active ? '' : ' assignment-chip--inactive'}`}
                            >
                                <FiLayers aria-hidden="true" />
                                <span>{label}</span>
                                {!a.is_active && <span className="assignment-chip__flag">inactive</span>}
                            </Link>
                        ) : (
                            <span className="assignment-chip assignment-chip--inactive">{label}</span>
                        )}
                    </li>
                );
            })}
        </ul>
    );
}

export default AssignmentChips;
