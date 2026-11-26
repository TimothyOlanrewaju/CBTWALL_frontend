import FormField from '../../components/FormField';

/**
 * Part name chosen from the admin-managed part types (the backend only accepts
 * active part type names).
 * partTypes: { loading, error, names: string[] } from useActivePartTypes
 * currentName: the saved name when editing; kept selectable if its type was deactivated.
 */
function PartNameField({ id, value, error, onChange, disabled, partTypes, currentName }) {
    const names = partTypes.names ?? [];
    const options = names.map((n) => ({ value: n, label: n }));
    if (currentName && !names.some((n) => n.toLowerCase() === currentName.toLowerCase())) {
        options.unshift({ value: currentName, label: `${currentName} (inactive)` });
    }

    let hint;
    if (partTypes.error) hint = 'Part types could not be loaded. Reload the page to try again.';
    else if (!partTypes.loading && names.length === 0)
        hint = 'No part types available. An administrator must add them in Django admin (Examinations → Part types).';

    return (
        <FormField
            id={id}
            name="name"
            as="select"
            label="Part name"
            required
            value={value}
            error={error}
            hint={hint}
            disabled={disabled || partTypes.loading}
            onChange={(e) => onChange('name', e.target.value)}
            options={[
                { value: '', label: partTypes.loading ? 'Loading part types…' : 'Select a part type' },
                ...options,
            ]}
        />
    );
}

/** Fields for one ExaminationPart, matching the backend model. */
function PartFields({ idPrefix, values, errors = {}, onChange, disabled, orderRequired = false, partTypes, currentName }) {
    const field = (name) => ({
        id: `${idPrefix}-${name}`,
        name,
        value: values[name],
        error: errors[name],
        disabled,
        onChange: (e) => onChange(name, e.target.value),
    });

    const check = (name) => ({
        id: `${idPrefix}-${name}`,
        name,
        checked: values[name],
        error: errors[name],
        disabled,
        onChange: (e) => onChange(name, e.target.checked),
    });

    return (
        <div className="row g-3">
            <div className="col-md-8">
                <PartNameField
                    id={`${idPrefix}-name`}
                    value={values.name}
                    error={errors.name}
                    onChange={onChange}
                    disabled={disabled}
                    partTypes={partTypes}
                    currentName={currentName}
                />
            </div>
            <div className="col-md-4">
                <FormField
                    {...field('order')}
                    type="number"
                    min={1}
                    step={1}
                    inputMode="numeric"
                    label="Display order"
                    required={orderRequired}
                    hint={orderRequired ? undefined : 'Optional. Assigned automatically if blank.'}
                />
            </div>
            <div className="col-12">
                <FormField {...field('description')} as="textarea" rows={2} label="Description" />
            </div>
            <div className="col-sm-6 col-lg-4">
                <FormField
                    {...field('question_count')}
                    type="number"
                    min={0}
                    step={1}
                    inputMode="numeric"
                    label="Question count"
                    required
                />
            </div>
            <div className="col-sm-6 col-lg-4">
                <FormField
                    {...field('marks_per_question')}
                    type="number"
                    min="0.01"
                    step="0.01"
                    inputMode="decimal"
                    label="Marks per question"
                    required
                />
            </div>
            <div className="col-sm-6 col-lg-4">
                <FormField
                    {...field('duration_minutes')}
                    type="number"
                    min={1}
                    step={1}
                    inputMode="numeric"
                    label="Part time limit (minutes)"
                    hint="Leave blank to use the overall examination timer."
                />
            </div>
            <div className="col-12 d-flex flex-wrap gap-4">
                <FormField {...check('is_required')} as="checkbox" label="Required part" />
                <FormField {...check('is_active')} as="checkbox" label="Active" />
            </div>
        </div>
    );
}

export default PartFields;
