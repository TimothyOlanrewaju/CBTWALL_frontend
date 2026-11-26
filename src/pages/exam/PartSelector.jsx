import { FiCheckCircle, FiLock, FiPlayCircle } from 'react-icons/fi';

import StatusBadge from '../../components/StatusBadge';
import { formatMinutes } from '../../utils/format';

/**
 * Choose which part to work on. Availability shown here is a hint; the
 * backend validates every start against the examination's navigation mode.
 * parts: attempt.part_attempts; partInfo: Map(part_id → examination part config)
 */
function PartSelector({ parts, partInfo, navigationMode, busyPartId, onOpen, onSubmit, submitting }) {
    const firstOpenIndex = parts.findIndex((p) => p.status !== 'COMPLETED');
    const allDone = firstOpenIndex === -1;

    return (
        <section className="question-card" aria-labelledby="parts-heading">
            <h2 id="parts-heading" className="h4 fw-bold mb-1">
                {allDone ? 'All parts finished' : 'Choose a part'}
            </h2>
            <p className="mb-4">
                {allDone
                    ? 'You have finished every part. Submit your examination to complete it.'
                    : navigationMode === 'SEQUENTIAL'
                      ? 'Parts are taken in order. Starting a part starts its timer.'
                      : 'You may take the parts in any order. Starting a part starts its timer.'}
            </p>

            <ol className="part-list">
                {parts.map((p, index) => {
                    const info = partInfo.get(p.part_id);
                    const locked = navigationMode === 'SEQUENTIAL' && index > firstOpenIndex && firstOpenIndex !== -1;
                    const done = p.status === 'COMPLETED';
                    return (
                        <li key={p.id} className={`part-list__item${done ? ' part-list__item--done' : ''}`}>
                            <div className="part-list__body">
                                <div className="fw-bold">{p.part_name}</div>
                                <div className="cell-subtext">
                                    {info ? `${info.question_count} questions` : ''}
                                    {info?.duration_minutes ? ` · ${formatMinutes(info.duration_minutes)} limit` : ''}
                                    {info && !info.is_required ? ' · Optional' : ''}
                                </div>
                            </div>
                            <StatusBadge status={p.status} />
                            {done ? (
                                <span className="part-list__state">
                                    <FiCheckCircle aria-hidden="true" /> Finished
                                </span>
                            ) : locked ? (
                                <span className="part-list__state">
                                    <FiLock aria-hidden="true" /> Finish earlier parts first
                                </span>
                            ) : (
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    onClick={() => onOpen(p)}
                                    disabled={busyPartId != null}
                                >
                                    {busyPartId === p.part_id ? (
                                        <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                                    ) : (
                                        <FiPlayCircle aria-hidden="true" className="me-2" />
                                    )}
                                    {p.status === 'IN_PROGRESS' ? `Continue ${p.part_name}` : `Start ${p.part_name}`}
                                </button>
                            )}
                        </li>
                    );
                })}
            </ol>

            {allDone && (
                <button type="button" className="btn btn-primary btn-lg mt-4" onClick={onSubmit} disabled={submitting}>
                    Submit examination
                </button>
            )}
        </section>
    );
}

export default PartSelector;
