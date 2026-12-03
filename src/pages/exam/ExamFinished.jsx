import { Link } from 'react-router-dom';
import { FiAlertOctagon, FiCheckCircle, FiClock, FiInfo } from 'react-icons/fi';

import routePaths from '../../routes/routePaths';
import { formatDateTime } from '../../utils/format';

const ENDINGS = {
    SUBMITTED: { Icon: FiCheckCircle, title: 'Examination submitted', tone: 'ok' },
    EXPIRED: { Icon: FiClock, title: 'Time is up', tone: 'warn' },
    TERMINATED: { Icon: FiAlertOctagon, title: 'Examination ended', tone: 'danger' },
};

/**
 * Shown once the backend reports the attempt ended. The score and percentage
 * come from the backend (confirmed 2026-11-30: shown after every ending);
 * candidates are never shown pass or fail.
 *
 * outcome: { status, message, score, total_marks, percentage, submitted_at, violation_count }
 *          or { message } when the attempt can no longer be used here.
 */
function ExamFinished({ outcome }) {
    const ending = ENDINGS[outcome.status] ?? { Icon: FiInfo, title: 'This examination is closed here', tone: 'info' };
    const { Icon } = ending;
    const hasScore = outcome.score != null;

    return (
        <div className="exam-finished">
            <span className={`exam-finished__icon exam-finished__icon--${ending.tone}`} aria-hidden="true">
                <Icon />
            </span>
            <h1 className="exam-finished__title">{ending.title}</h1>
            {outcome.message && <p className="exam-finished__message">{outcome.message}</p>}

            {hasScore && (
                <div className="exam-score" role="group" aria-label="Your result">
                    <div className="exam-score__item">
                        <span className="exam-score__label">Score</span>
                        <span className="exam-score__value">
                            {outcome.score} <span className="exam-score__of">/ {outcome.total_marks}</span>
                        </span>
                    </div>
                    <div className="exam-score__item">
                        <span className="exam-score__label">Percentage</span>
                        <span className="exam-score__value">{outcome.percentage != null ? `${outcome.percentage}%` : '—'}</span>
                    </div>
                </div>
            )}

            {outcome.submitted_at && <p className="cell-subtext">Recorded {formatDateTime(outcome.submitted_at)}.</p>}
            <Link to={routePaths.candidate.dashboard} className="btn btn-primary mt-2">
                Back to my examinations
            </Link>
        </div>
    );
}

export default ExamFinished;
