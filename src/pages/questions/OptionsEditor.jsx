import { FiCheckCircle, FiPlus, FiX } from 'react-icons/fi';

import FormSection from '../../components/FormSection';

/**
 * Answer options for a new single-choice question. Exactly one option is
 * marked correct (radio). Options are saved in the order shown.
 * options: [{ key, text, is_correct }]
 */
function OptionsEditor({ options, rowErrors, generalError, onChange, onAdd, onRemove, disabled }) {
    return (
        <FormSection
            title="Answer options"
            description="Enter each option and select the one correct answer."
        >
            {generalError && (
                <div className="alert alert-danger" role="alert">
                    {generalError}
                </div>
            )}

            <fieldset>
                <legend className="visually-hidden">Answer options and correct answer</legend>
                <ol className="list-unstyled d-flex flex-column gap-3 mb-0">
                    {options.map((option, index) => {
                        const textId = `option-${option.key}-text`;
                        const errorId = `${textId}-error`;
                        const error = rowErrors[index]?.text;
                        return (
                            <li key={option.key} className={`option-row${option.is_correct ? ' option-row--correct' : ''}`}>
                                <div className="option-row__letter" aria-hidden="true">
                                    {String.fromCharCode(65 + index)}
                                </div>
                                <div className="option-row__body">
                                    <label htmlFor={textId} className="form-label">
                                        Option {String.fromCharCode(65 + index)}
                                        <span className="form-field__required" aria-hidden="true"> *</span>
                                    </label>
                                    <textarea
                                        id={textId}
                                        className={`form-control${error ? ' is-invalid' : ''}`}
                                        rows={2}
                                        value={option.text}
                                        disabled={disabled}
                                        aria-invalid={Boolean(error) || undefined}
                                        aria-describedby={error ? errorId : undefined}
                                        onChange={(e) => onChange(index, 'text', e.target.value)}
                                    />
                                    {error && (
                                        <div id={errorId} className="invalid-feedback d-block">
                                            {error}
                                        </div>
                                    )}
                                    <div className="form-check mt-2">
                                        <input
                                            id={`option-${option.key}-correct`}
                                            type="radio"
                                            name="correct-option"
                                            className="form-check-input"
                                            checked={option.is_correct}
                                            disabled={disabled}
                                            onChange={() => onChange(index, 'is_correct', true)}
                                        />
                                        <label className="form-check-label" htmlFor={`option-${option.key}-correct`}>
                                            Correct answer
                                        </label>
                                        {option.is_correct && (
                                            <span className="option-row__correct-tag">
                                                <FiCheckCircle aria-hidden="true" /> Marked correct
                                            </span>
                                        )}
                                    </div>
                                </div>
                                {options.length > 1 && (
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-icon btn-icon--danger"
                                        aria-label={`Remove option ${String.fromCharCode(65 + index)}`}
                                        title="Remove option"
                                        onClick={() => onRemove(index)}
                                        disabled={disabled}
                                    >
                                        <FiX aria-hidden="true" />
                                    </button>
                                )}
                            </li>
                        );
                    })}
                </ol>
            </fieldset>

            <button type="button" className="btn btn-outline-primary mt-3" onClick={onAdd} disabled={disabled}>
                <FiPlus aria-hidden="true" className="me-1" />
                Add option
            </button>
        </FormSection>
    );
}

export default OptionsEditor;
