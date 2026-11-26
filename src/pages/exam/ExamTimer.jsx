import { FiClock } from 'react-icons/fi';

import { WARNING_MS, formatRemaining } from './examTime';

/**
 * Countdown to a backend-supplied deadline using server-anchored time.
 * label: e.g. "Time remaining"; secondary: optional smaller line (overall time).
 */
function ExamTimer({ remainingMs, label, secondary }) {
    const low = remainingMs <= WARNING_MS;
    return (
        <div className={`exam-timer${low ? ' exam-timer--low' : ''}`}>
            <FiClock aria-hidden="true" className="exam-timer__icon" />
            <div>
                <div className="exam-timer__label">
                    {label}
                    {low && <span className="exam-timer__flag"> · Time is running out</span>}
                </div>
                <div className="exam-timer__value" role="timer" aria-label={`${label}: ${formatRemaining(remainingMs)}`}>
                    {formatRemaining(remainingMs)}
                </div>
                {secondary && <div className="exam-timer__secondary">{secondary}</div>}
            </div>
        </div>
    );
}

export default ExamTimer;
