import { Link } from 'react-router-dom';
import { FiCheckCircle, FiEdit2, FiEye, FiUsers } from 'react-icons/fi';

import ActiveBadge from '../../components/ActiveBadge';
import { labelFor } from '../../constants/examinations';
import { DIFFICULTY } from '../../constants/questions';
import routePaths from '../../routes/routePaths';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * One question shown in full for reading and review: the complete text,
 * every option with the correct answer marked (icon + text, not colour
 * alone), and the explanation.
 *
 * number: position within its part (or list); marks: marks for this part.
 * returnState: router state so Edit comes back to this page.
 * onAudience: when given (assigned questions), opens the audience rules editor.
 */
function QuestionCard({ question, number, marks, assignment, returnState, onAudience }) {
    const options = [...(question.options ?? [])].sort((a, b) => a.order - b.order);
    const inactiveHere = assignment && !assignment.is_active;

    return (
        <article className="question-card" aria-labelledby={`q-${question.id}-title`}>
            <header className="question-card__header">
                <h3 id={`q-${question.id}-title`} className="question-card__number">
                    Question {number}
                    <span className="question-card__id">#{question.id}</span>
                </h3>
                <div className="question-card__meta">
                    {question.difficulty && (
                        <span className="question-chip">{labelFor(DIFFICULTY, question.difficulty)}</span>
                    )}
                    {marks != null && (
                        <span className="question-chip">
                            {marks} mark{Number(marks) === 1 ? '' : 's'}
                        </span>
                    )}
                    {!question.is_active && <ActiveBadge active={false} />}
                    {inactiveHere && <span className="question-chip question-chip--muted">Inactive in this part</span>}
                </div>
                <div className="question-card__actions">
                    <Link
                        to={routePaths.admin.questionDetail(question.id)}
                        className="btn btn-sm btn-icon"
                        aria-label={`View question #${question.id}`}
                        title="View details"
                    >
                        <FiEye aria-hidden="true" />
                    </Link>
                    <Link
                        to={routePaths.admin.questionEdit(question.id)}
                        state={returnState}
                        className="btn btn-sm btn-icon"
                        aria-label={`Edit question #${question.id}`}
                        title="Edit"
                    >
                        <FiEdit2 aria-hidden="true" />
                    </Link>
                </div>
            </header>

            <p className="question-text question-card__text">{question.text}</p>

            {options.length > 0 ? (
                <ol className="question-card__options" aria-label="Answer options">
                    {options.map((option, i) => (
                        <li
                            key={option.id}
                            className={`question-card__option${option.is_correct ? ' question-card__option--correct' : ''}`}
                        >
                            <span className="question-card__letter" aria-hidden="true">
                                {LETTERS[i] ?? i + 1}
                            </span>
                            <span className="question-card__option-text">{option.text}</span>
                            {option.is_correct && (
                                <span className="question-card__correct">
                                    <FiCheckCircle aria-hidden="true" /> Correct answer
                                </span>
                            )}
                        </li>
                    ))}
                </ol>
            ) : (
                <p className="short-warning">This question has no answer options yet.</p>
            )}

            {assignment && (
                <div className="audience-summary">
                    <FiUsers aria-hidden="true" />
                    <span>
                        {(assignment.audience_rules ?? []).length === 0
                            ? 'Who receives it: everyone in this part'
                            : `Who receives it: ${assignment.audience_rules.map((r) => r.description).join(' — or — ')}`}
                    </span>
                    {onAudience && (
                        <button type="button" className="btn btn-sm btn-outline-primary ms-auto" onClick={() => onAudience(assignment)}>
                            Change audience
                        </button>
                    )}
                </div>
            )}

            {question.explanation && (
                <details className="question-card__explanation">
                    <summary>Explanation</summary>
                    <p className="question-text">{question.explanation}</p>
                </details>
            )}
        </article>
    );
}

export default QuestionCard;
