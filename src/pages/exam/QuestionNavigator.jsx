import { FiAlertTriangle, FiCheck, FiFlag } from 'react-icons/fi';

/**
 * Question grid for the whole paper, grouped by part. Every state has colour
 * plus a second cue: current = thick border; answered (backend-confirmed) =
 * filled + check; unanswered = outline only; flagged = flag icon; not saved =
 * warning icon. Numbers run through the whole examination.
 *
 * groups: [{ partId, partName, items: [{ question, index }] }]
 */
function QuestionNavigator({ groups, states, currentIndex, onJump }) {
    const all = groups.flatMap((g) => g.items);
    const answered = all.filter(({ question }) => states[question.question_id]?.server != null).length;
    const flagged = all.filter(({ question }) => states[question.question_id]?.flagged).length;

    return (
        <nav className="question-nav" aria-label="Question navigation">
            <p className="question-nav__summary">
                {answered} of {all.length} answered
                {flagged > 0 && ` · ${flagged} flagged`}
            </p>
            {groups.map((group) => (
                <div key={group.partId} className="question-nav__part">
                    <p className="question-nav__part-name">{group.partName}</p>
                    <ol className="question-nav__grid">
                        {group.items.map(({ question, index }) => {
                            const state = states[question.question_id] ?? {};
                            const isAnswered = state.server != null;
                            const failed = state.status === 'failed' || state.status === 'error';
                            const current = index === currentIndex;
                            const description = [
                                isAnswered ? 'answered' : 'not answered',
                                state.flagged ? 'flagged for review' : null,
                                failed ? 'not saved' : null,
                            ]
                                .filter(Boolean)
                                .join(', ');
                            return (
                                <li key={question.question_id}>
                                    <button
                                        type="button"
                                        className={`qnav-btn${isAnswered ? ' qnav-btn--answered' : ''}${
                                            current ? ' qnav-btn--current' : ''
                                        }${failed ? ' qnav-btn--failed' : ''}${state.flagged ? ' qnav-btn--flagged' : ''}`}
                                        aria-current={current ? 'step' : undefined}
                                        aria-label={`Question ${index + 1}, ${description}`}
                                        onClick={() => onJump(index)}
                                    >
                                        {index + 1}
                                        {isAnswered && !failed && <FiCheck aria-hidden="true" className="qnav-btn__icon" />}
                                        {failed && <FiAlertTriangle aria-hidden="true" className="qnav-btn__icon" />}
                                        {state.flagged && <FiFlag aria-hidden="true" className="qnav-btn__flag" />}
                                    </button>
                                </li>
                            );
                        })}
                    </ol>
                </div>
            ))}
            <ul className="question-nav__legend">
                <li>
                    <span className="qnav-key qnav-key--current" aria-hidden="true" /> Current
                </li>
                <li>
                    <span className="qnav-key qnav-key--answered" aria-hidden="true">
                        <FiCheck />
                    </span>{' '}
                    Answered
                </li>
                <li>
                    <span className="qnav-key" aria-hidden="true" /> Not answered
                </li>
                <li>
                    <span className="qnav-key qnav-key--flagged" aria-hidden="true">
                        <FiFlag />
                    </span>{' '}
                    Flagged
                </li>
            </ul>
        </nav>
    );
}

export default QuestionNavigator;
