import FormField from '../../components/FormField';
import { SUGGESTED_PART_NAMES } from '../../constants/examinations';

/**
 * Fields for one ExaminationPart, matching the backend model. Part names are
 * free text (suggestions are offered); a name has no special behaviour.
 * Parts have no timers: the examination's duration covers every part.
 */
function PartFields({ idPrefix, values, errors = {}, onChange, disabled, orderRequired = false }) {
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

    const listId = `${idPrefix}-name-suggestions`;

    return (
        <div className="row g-3">
            <div className="col-md-8">
                <FormField {...field('name')} label="Part name" required maxLength={100} list={listId} />
                <datalist id={listId}>
                    {SUGGESTED_PART_NAMES.map((name) => (
                        <option key={name} value={name} />
                    ))}
                </datalist>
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
                <FormField {...field('description')} as="textarea" rows={2} label="Description" hint="Optional. Shown to candidates." />
            </div>
            <div className="col-sm-6">
                <FormField
                    {...field('question_count')}
                    type="number"
                    min={0}
                    step={1}
                    inputMode="numeric"
                    label="Questions per candidate"
                    required
                />
            </div>
            <div className="col-sm-6">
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
            <div className="col-12">
                <FormField {...check('is_active')} as="checkbox" label="Active (candidates get this part)" />
            </div>
        </div>
    );
}

export default PartFields;
