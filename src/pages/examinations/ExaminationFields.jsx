import FormField from '../../components/FormField';
import Section from '../../components/FormSection';
import { EXAM_STATUS, NAVIGATION_MODE, SELECTION_MODE } from '../../constants/examinations';


function institutionOptions(institutions, current) {
    const list = institutions.data ?? [];
    const options = list.map((i) => ({ value: i.id, label: `${i.name} (${i.code})` }));
    // Editing an examination whose institution is no longer active: keep it visible.
    if (current?.id && !list.some((i) => i.id === current.id)) {
        options.unshift({ value: current.id, label: `${current.name || 'Current institution'} (inactive)` });
    }
    const placeholder = institutions.loading ? 'Loading institutions…' : 'Select an institution';
    return [{ value: '', label: placeholder }, ...options];
}

function institutionHint(institutions) {
    if (institutions.error) return 'Institutions could not be loaded. Reload the page to try again.';
    if (!institutions.loading && (institutions.data ?? []).length === 0) {
        return 'No active institutions found. An administrator must create one first.';
    }
    return undefined;
}

/**
 * Examination configuration fields, matching the backend Examination model.
 * institutions: { loading, error, data } from useActiveInstitutions
 * currentInstitution: { id, name } of the saved examination (edit only)
 */
function ExaminationFields({ values, errors, onChange, disabled, institutions, currentInstitution }) {
    const field = (name) => ({
        id: `exam-${name}`,
        name,
        value: values[name],
        error: errors[name],
        disabled,
        onChange: (e) => onChange(name, e.target.value),
    });

    return (
        <>
            <Section title="Examination details">
                <div className="row g-3">
                    <div className="col-md-8">
                        <FormField {...field('title')} label="Title" required maxLength={200} />
                    </div>
                    <div className="col-md-4">
                        <FormField {...field('year')} label="Year" required type="number" min={1} step={1} inputMode="numeric" />
                    </div>
                    <div className="col-md-8">
                        <FormField
                            {...field('institution')}
                            as="select"
                            label="Institution"
                            required
                            options={institutionOptions(institutions, currentInstitution)}
                            disabled={disabled || institutions.loading}
                            hint={institutionHint(institutions)}
                        />
                    </div>
                    <div className="col-12">
                        <FormField
                            {...field('description')}
                            as="textarea"
                            label="Description"
                            rows={4}
                            hint="Optional. Describe the examination or include candidate instructions."
                        />
                    </div>
                </div>
            </Section>

            <Section
                title="Schedule and timing"
                description="The scheduled window controls when attempts may take place. The duration controls how long a single attempt lasts."
            >
                <div className="row g-3">
                    <div className="col-md-6">
                        <FormField
                            {...field('scheduled_start')}
                            type="datetime-local"
                            label="Scheduled start"
                            hint="Optional. Your local time."
                        />
                    </div>
                    <div className="col-md-6">
                        <FormField
                            {...field('scheduled_end')}
                            type="datetime-local"
                            label="Scheduled end"
                            hint="Optional. Must be after the start."
                        />
                    </div>
                    <div className="col-md-6">
                        <FormField
                            {...field('duration_minutes')}
                            type="number"
                            min={1}
                            step={1}
                            inputMode="numeric"
                            label="Attempt duration (minutes)"
                            required
                        />
                    </div>
                    <div className="col-md-6">
                        <FormField
                            {...field('max_attempts')}
                            type="number"
                            min={1}
                            step={1}
                            inputMode="numeric"
                            label="Maximum attempts"
                            required
                            hint="Maximum number of attempts permitted per candidate registration."
                        />
                    </div>
                </div>
            </Section>

            <Section title="Settings">
                <div className="row g-3">
                    <div className="col-md-6">
                        <FormField
                            {...field('pass_mark')}
                            type="number"
                            min={0}
                            max={100}
                            step="0.01"
                            inputMode="decimal"
                            label="Pass mark (%)"
                            required
                        />
                    </div>
                    <div className="col-md-6">
                        <FormField {...field('status')} as="select" label="Status" required options={EXAM_STATUS} />
                    </div>
                    <div className="col-md-6">
                        <FormField
                            {...field('navigation_mode')}
                            as="select"
                            label="Navigation mode"
                            required
                            options={NAVIGATION_MODE}
                        />
                    </div>
                    <div className="col-md-6">
                        <FormField
                            {...field('question_selection_mode')}
                            as="select"
                            label="Question selection mode"
                            required
                            options={SELECTION_MODE}
                        />
                    </div>
                </div>
            </Section>
        </>
    );
}

export default ExaminationFields;
