import FormField from '../../components/FormField';
import { DIFFICULTY, QUESTION_TYPE } from '../../constants/questions';
import Section from '../../components/FormSection';

/** Question fields matching the backend Question model. */
function QuestionFields({ values, errors, onChange, disabled }) {
    const field = (name) => ({
        id: `question-${name}`,
        name,
        value: values[name],
        error: errors[name],
        disabled,
        onChange: (e) => onChange(name, e.target.value),
    });

    return (
        <Section title="Question">
            <div className="row g-3">
                <div className="col-12">
                    <FormField {...field('text')} as="textarea" rows={4} label="Question text" required />
                </div>
                <div className="col-md-4">
                    <FormField {...field('question_type')} as="select" label="Question type" required options={QUESTION_TYPE} />
                </div>
                <div className="col-md-4">
                    <FormField
                        {...field('difficulty')}
                        as="select"
                        label="Difficulty"
                        options={[{ value: '', label: 'Not set' }, ...DIFFICULTY]}
                    />
                </div>
                <div className="col-md-4">
                    <FormField
                        {...field('default_marks')}
                        type="number"
                        min="0.01"
                        step="0.01"
                        inputMode="decimal"
                        label="Default marks"
                        required
                    />
                </div>
                <div className="col-12">
                    <FormField
                        {...field('explanation')}
                        as="textarea"
                        rows={2}
                        label="Explanation"
                        hint="Optional. Shown to administrators only."
                    />
                </div>
                <div className="col-12">
                    <FormField
                        id="question-is_active"
                        name="is_active"
                        as="checkbox"
                        label="Active (available for examinations)"
                        checked={values.is_active}
                        disabled={disabled}
                        onChange={(e) => onChange('is_active', e.target.checked)}
                    />
                </div>
            </div>
        </Section>
    );
}

export default QuestionFields;
