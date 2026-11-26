import { Link } from 'react-router-dom';
import { FiCheckCircle, FiClock, FiInfo } from 'react-icons/fi';

import StatusBadge from '../../components/StatusBadge';
import routePaths from '../../routes/routePaths';
import { formatDateTime } from '../../utils/format';

/**
 * Shown once the backend reports the attempt closed. Only backend-confirmed
 * facts are displayed; no score is shown here.
 * outcome: { status?, submittedAt?, auto?, message? }
 */
function ExamFinished({ outcome }) {
    const submitted = outcome.status === 'SUBMITTED';
    const timeUp = outcome.status === 'EXPIRED' || outcome.auto;

    let Icon = FiInfo;
    let title = 'This attempt has ended';
    if (submitted) {
        Icon = FiCheckCircle;
        title = 'Examination submitted';
    } else if (timeUp) {
        Icon = FiClock;
        title = 'Time is up';
    }

    return (
        <div className="exam-finished">
            <span className={`exam-finished__icon${submitted ? ' exam-finished__icon--ok' : ''}`} aria-hidden="true">
                <Icon />
            </span>
            <h1 className="exam-finished__title">{title}</h1>
            {outcome.status && (
                <p>
                    Status: <StatusBadge status={outcome.status} />
                </p>
            )}
            {outcome.submittedAt && <p>Recorded at {formatDateTime(outcome.submittedAt)}.</p>}
            {submitted && <p>Your answers have been recorded. You can now leave this page.</p>}
            {outcome.status === 'EXPIRED' && <p>Your attempt was submitted automatically when the time ran out.</p>}
            {outcome.message && <p>{outcome.message}</p>}
            <Link to={routePaths.candidate.dashboard} className="btn btn-primary mt-2">
                Back to my examinations
            </Link>
        </div>
    );
}

export default ExamFinished;
