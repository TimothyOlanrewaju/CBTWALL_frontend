import { toMessages } from '../api/client';

/**
 * Labelled form control with required marker, hint and inline error.
 * as: 'input' (default) | 'select' | 'textarea' | 'checkbox'
 * options (select): [{ value, label }]
 * error: string | string[] (DRF field errors are lists)
 */
function FormField({ id, label, as = 'input', required = false, hint, error, options = [], className = '', ...controlProps }) {
    const errors = toMessages(error);
    const invalid = errors.length > 0;
    const hintId = hint ? `${id}-hint` : undefined;
    const errorId = invalid ? `${id}-error` : undefined;
    const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

    const common = {
        id,
        required,
        'aria-invalid': invalid || undefined,
        'aria-describedby': describedBy,
        ...controlProps,
    };

    const feedback = (
        <>
            {hint && (
                <div id={hintId} className="form-text">
                    {hint}
                </div>
            )}
            {invalid && (
                <div id={errorId} className="invalid-feedback d-block" role="alert">
                    {errors.join(' ')}
                </div>
            )}
        </>
    );

    if (as === 'checkbox') {
        return (
            <div className={`form-check ${className}`}>
                <input type="checkbox" className={`form-check-input${invalid ? ' is-invalid' : ''}`} {...common} />
                <label className="form-check-label" htmlFor={id}>
                    {label}
                </label>
                {feedback}
            </div>
        );
    }

    let control;
    if (as === 'select') {
        control = (
            <select className={`form-select${invalid ? ' is-invalid' : ''}`} {...common}>
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
        );
    } else if (as === 'textarea') {
        control = <textarea className={`form-control${invalid ? ' is-invalid' : ''}`} rows={3} {...common} />;
    } else {
        control = <input className={`form-control${invalid ? ' is-invalid' : ''}`} {...common} />;
    }

    return (
        <div className={`form-field ${className}`}>
            <label htmlFor={id} className="form-label">
                {label}
                {required && (
                    <>
                        <span className="form-field__required" aria-hidden="true">
                            {' '}
                            *
                        </span>
                        <span className="visually-hidden"> (required)</span>
                    </>
                )}
            </label>
            {control}
            {feedback}
        </div>
    );
}

export default FormField;
