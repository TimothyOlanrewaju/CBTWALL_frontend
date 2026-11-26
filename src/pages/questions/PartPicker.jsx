import FormField from '../../components/FormField';

/**
 * Examination → part selection for assigning a question.
 * examParts: result of useExaminationParts(); value: { examination, part }
 */
function PartPicker({ idPrefix, examParts, value, onChange, errors = {}, disabled, required = false }) {
    const exam = examParts.exams.find((e) => String(e.id) === String(value.examination));
    const parts = [...(exam?.parts ?? [])].sort((a, b) => a.order - b.order);

    let hint;
    if (examParts.error) hint = 'Examinations could not be loaded. Reload the page to try again.';
    else if (!examParts.loading && examParts.exams.length === 0) hint = 'No examinations exist yet.';

    return (
        <div className="row g-3">
            <div className="col-md-6">
                <FormField
                    id={`${idPrefix}-examination`}
                    as="select"
                    label="Examination"
                    required={required}
                    value={value.examination}
                    error={errors.examination}
                    hint={hint}
                    disabled={disabled || examParts.loading}
                    onChange={(e) => onChange({ examination: e.target.value, part: '' })}
                    options={[
                        { value: '', label: examParts.loading ? 'Loading examinations…' : 'Select an examination' },
                        ...examParts.exams.map((e) => ({ value: String(e.id), label: `${e.title} (${e.year})` })),
                    ]}
                />
            </div>
            <div className="col-md-6">
                <FormField
                    id={`${idPrefix}-part`}
                    as="select"
                    label="Examination part"
                    required={required}
                    value={value.part}
                    error={errors.part}
                    hint={exam && parts.length === 0 ? 'This examination has no parts.' : undefined}
                    disabled={disabled || !exam}
                    onChange={(e) => onChange({ ...value, part: e.target.value })}
                    options={[
                        { value: '', label: exam ? 'Select a part' : 'Select an examination first' },
                        ...parts.map((p) => ({ value: String(p.id), label: p.name })),
                    ]}
                />
            </div>
        </div>
    );
}

export default PartPicker;
