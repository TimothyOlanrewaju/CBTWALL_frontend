import { FiAlertTriangle, FiCheck } from 'react-icons/fi';

/**
 * Question grid. States use colour plus a second cue:
 * current = thick border; answered (backend-confirmed) = filled + check;
 * unanswered = outline only; not saved = warning icon.
 */
function QuestionNavigator({ questions, states, currentIndex, onJump }) {
    const answered = questions.filter((q) => states[q.question_id]?.server != null).length;

    return (
        <nav className="question-nav" aria-label="Question navigation">
            <p className="question-nav__summary">
                {answered} of {questions.length} answered
            </p>
            <ol className="question-nav__grid">
                {questions.map((q, i) => {
                    const state = states[q.question_id] ?? {};
                    const isAnswered = state.server != null;
                    const failed = state.status === 'failed' || state.status === 'error';
                    const current = i === currentIndex;
                    const description = [isAnswered ? 'answered' : 'not answered', failed ? 'not saved' : null]
                        .filter(Boolean)
                        .join(', ');
                    return (
                        <li key={q.question_id}>
                            <button
                                type="button"
                                className={`qnav-btn${isAnswered ? ' qnav-btn--answered' : ''}${current ? ' qnav-btn--current' : ''}${
                                    failed ? ' qnav-btn--failed' : ''
                                }`}
                                aria-current={current ? 'step' : undefined}
                                aria-label={`Question ${i + 1}, ${description}`}
                                onClick={() => onJump(i)}
                            >
                                {i + 1}
                                {isAnswered && !failed && <FiCheck aria-hidden="true" className="qnav-btn__icon" />}
                                {failed && <FiAlertTriangle aria-hidden="true" className="qnav-btn__icon" />}
                            </button>
                        </li>
                    );
                })}
            </ol>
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
            </ul>
        </nav>
    );
}

export default QuestionNavigator;
