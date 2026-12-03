import FormField from '../../components/FormField';
import Section from '../../components/FormSection';
import {
    CANDIDATE_CATEGORY,
    EXAM_STATUS,
    EXAM_TYPE,
    MIN_VIOLATIONS,
    SELECTION_MODE,
} from '../../constants/examinations';

/**
 * Examination configuration fields, matching the backend Examination model.
 * The institution is the one being managed (it comes from the URL, never the form).
 * typeLocked: the type cannot change once classes or streams exist (backend rule).
 */
function ExaminationFields({ values, errors, onChange, disabled, typeLocked = false, showStatus = true }) {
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
                        <FormField
                            {...field('title')}
                            label="Title"
                            required
                            maxLength={200}
                            hint="Descriptive only. Grades and professions come from the classes or streams below, never from the title."
                        />
                    </div>
                    <div className="col-md-4">
                        <FormField {...field('year')} label="Year" required type="number" min={1} step={1} inputMode="numeric" />
                    </div>
                    <div className="col-md-6">
                        <FormField
                            {...field('exam_type')}
                            as="select"
                            label="Examination type"
                            required
                            options={EXAM_TYPE}
                            disabled={disabled || typeLocked}
                            hint={
                                typeLocked
                                    ? 'Remove the existing classes or streams to change the type.'
                                    : 'Promotion examinations use grade classes; the others use profession streams.'
                            }
                        />
                    </div>
                    <div className="col-md-6">
                        <FormField
                            {...field('candidate_category')}
                            as="select"
                            label="Candidates"
                            required
                            options={CANDIDATE_CATEGORY}
                            hint={values.exam_type === 'PROMOTION' ? 'A promotion examination is for staff only.' : undefined}
                        />
                    </div>
                    <div className="col-12">
                        <FormField
                            {...field('description')}
                            as="textarea"
                            label="Description"
                            rows={4}
                            hint="Optional. Shown to candidates on the instructions page."
                        />
                    </div>
                </div>
            </Section>

            <Section
                title="Schedule and timing"
                description="Candidates can start only inside the scheduled window. The duration is one timer for the whole examination: parts have no timers of their own."
            >
                <div className="row g-3">
                    <div className="col-md-6">
                        <FormField {...field('scheduled_start')} type="datetime-local" label="Scheduled start" hint="Optional. Your local time." />
                    </div>
                    <div className="col-md-6">
                        <FormField {...field('scheduled_end')} type="datetime-local" label="Scheduled end" hint="Optional. Must be after the start." />
                    </div>
                    <div className="col-md-6">
                        <FormField
                            {...field('duration_minutes')}
                            type="number"
                            min={1}
                            step={1}
                            inputMode="numeric"
                            label="Duration (minutes)"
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
                            hint="Per candidate registration."
                        />
                    </div>
                </div>
            </Section>

            <Section title="Rules">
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
                            hint="A class or stream can set its own. Candidates see their score and percentage, never pass or fail."
                        />
                    </div>
                    <div className="col-md-6">
                        <FormField
                            {...field('max_violations')}
                            type="number"
                            min={MIN_VIOLATIONS}
                            step={1}
                            inputMode="numeric"
                            label="Violation limit"
                            required
                            hint={`Leaving the exam window is a violation. The examination ends and is graded on this violation (at least ${MIN_VIOLATIONS}).`}
                        />
                    </div>
                    <div className="col-md-6">
                        <FormField
                            {...field('question_selection_mode')}
                            as="select"
                            label="Question selection"
                            required
                            options={SELECTION_MODE}
                        />
                    </div>
                    {showStatus && (
                        <div className="col-md-6">
                            <FormField {...field('status')} as="select" label="Status" required options={EXAM_STATUS} />
                        </div>
                    )}
                </div>
            </Section>
        </>
    );
}

export default ExaminationFields;
