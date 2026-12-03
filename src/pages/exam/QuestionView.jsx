import { FiAlertTriangle, FiCheckCircle, FiFlag, FiLoader, FiXCircle } from 'react-icons/fi';

const letter = (index) => String.fromCharCode(65 + index);

/**
 * One question with its options, a "Flag for review" toggle and "Clear answer".
 * `state`: { server: optionId|null, pending: optionId|null|'clear',
 *            status: 'idle'|'saving'|'failed'|'error', message, flagged, flagBusy }
 * The answer is shown as recorded only when the backend has confirmed it.
 */
function QuestionView({ question, index, total, partName, state, onSelect, onClear, onToggleFlag, disabled }) {
    const selected = state.pending === 'clear' ? null : (state.pending ?? state.server);
    const options = [...question.options].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    const groupId = `q-${question.question_id}`;

    let statusLine = null;
    if (state.status === 'saving') {
        statusLine = (
            <p className="answer-status answer-status--busy">
                <FiLoader aria-hidden="true" className="spin" /> Saving…
            </p>
        );
    } else if (state.status === 'failed') {
        statusLine = (
            <p className="answer-status answer-status--warn">
                <FiAlertTriangle aria-hidden="true" /> Not saved yet. It will be retried automatically.
            </p>
        );
    } else if (state.status === 'error') {
        statusLine = (
            <p className="answer-status answer-status--warn" role="alert">
                <FiAlertTriangle aria-hidden="true" /> {state.message}
            </p>
        );
    } else if (state.server != null) {
        statusLine = (
            <p className="answer-status answer-status--ok">
                <FiCheckCircle aria-hidden="true" /> Answer saved. You can still change it until you submit.
            </p>
        );
    }

    return (
        <section className="question-card" aria-labelledby={`${groupId}-heading`}>
            <div className="question-card__meta">
                <span>{partName}</span>
                <span id={`${groupId}-heading`} className="question-card__count">
                    Question {index + 1} of {total}
                </span>
            </div>
            <p className="question-card__text" id={`${groupId}-text`}>
                {question.question_text}
            </p>
            <fieldset aria-describedby={`${groupId}-text`}>
                <legend className="visually-hidden">Answer options for question {index + 1}</legend>
                <div className="answer-options">
                    {options.map((option, i) => {
                        const id = `${groupId}-opt-${option.id}`;
                        const isSelected = selected === option.id;
                        const confirmed = state.server === option.id && state.pending == null;
                        return (
                            <label
                                key={option.id}
                                htmlFor={id}
                                className={`answer-option${isSelected ? ' answer-option--selected' : ''}${
                                    confirmed ? ' answer-option--saved' : ''
                                }`}
                            >
                                <input
                                    id={id}
                                    type="radio"
                                    name={groupId}
                                    className="answer-option__input"
                                    checked={isSelected}
                                    disabled={disabled}
                                    onChange={() => onSelect(question, option.id)}
                                />
                                <span className="answer-option__letter" aria-hidden="true">
                                    {letter(i)}
                                </span>
                                <span className="answer-option__text">{option.text}</span>
                                {confirmed && <FiCheckCircle aria-hidden="true" className="answer-option__check" />}
                            </label>
                        );
                    })}
                </div>
            </fieldset>
            <div className="question-card__tools">
                <button
                    type="button"
                    className={`btn btn-sm ${state.flagged ? 'btn-warning' : 'btn-outline-secondary'}`}
                    aria-pressed={Boolean(state.flagged)}
                    onClick={() => onToggleFlag(question)}
                    disabled={state.flagBusy}
                >
                    <FiFlag aria-hidden="true" className="me-1" />
                    {state.flagged ? 'Flagged for review' : 'Flag for review'}
                </button>
                <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => onClear(question)}
                    disabled={disabled || state.server == null}
                >
                    <FiXCircle aria-hidden="true" className="me-1" />
                    Clear answer
                </button>
            </div>
            <div aria-live="polite">{statusLine}</div>
        </section>
    );
}

export default QuestionView;
