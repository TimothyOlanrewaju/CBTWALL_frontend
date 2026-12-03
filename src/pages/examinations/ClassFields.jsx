import FormField from '../../components/FormField';

/**
 * One grade class (promotion examinations: structure, current level, level
 * promoted to) or profession stream (other examinations: profession, optional
 * specialty), plus an optional pass mark of its own. Choices come from the
 * catalogue copied from StaffWall, so codes always match staff records.
 *
 * kind: 'GRADE' | 'PROFESSION'; catalogue: from useCatalogue()
 */
function ClassFields({ idPrefix, kind, values, errors = {}, onChange, disabled, catalogue }) {
    const field = (name) => ({
        id: `${idPrefix}-${name}`,
        name,
        value: values[name] ?? '',
        error: errors[name],
        disabled: disabled || catalogue.loading,
        onChange: (e) => onChange(name, e.target.value),
    });

    const placeholder = (text) => ({ value: '', label: catalogue.loading ? 'Loading…' : text });

    if (kind === 'GRADE') {
        const structure = catalogue.gradeStructures.find((g) => g.code === values.grade_structure_code);
        const levels = (structure?.levels ?? []).map((l) => ({ value: String(l.level), label: l.label || String(l.level) }));
        return (
            <div className="row g-3">
                <div className="col-md-4">
                    <FormField
                        {...field('grade_structure_code')}
                        as="select"
                        label="Salary structure"
                        required
                        options={[
                            placeholder('Choose a structure'),
                            ...catalogue.gradeStructures.map((g) => ({ value: g.code, label: `${g.code} – ${g.name}` })),
                        ]}
                        onChange={(e) => {
                            onChange('grade_structure_code', e.target.value);
                            onChange('from_level', '');
                            onChange('to_level', '');
                        }}
                    />
                </div>
                <div className="col-md-3">
                    <FormField
                        {...field('from_level')}
                        as="select"
                        label="Current level"
                        required
                        options={[placeholder(structure ? 'Choose' : 'Structure first'), ...levels]}
                        disabled={disabled || !structure}
                    />
                </div>
                <div className="col-md-3">
                    <FormField
                        {...field('to_level')}
                        as="select"
                        label="Promoted to"
                        required
                        options={[placeholder(structure ? 'Choose' : 'Structure first'), ...levels]}
                        disabled={disabled || !structure}
                        hint="Levels can skip numbers (CONHESS has no level 10)."
                    />
                </div>
                <div className="col-md-2">
                    <FormField
                        {...field('pass_mark')}
                        type="number"
                        min={0}
                        max={100}
                        step="0.01"
                        inputMode="decimal"
                        label="Pass mark %"
                        hint="Blank: exam's"
                    />
                </div>
            </div>
        );
    }

    const profession = catalogue.professions.find((p) => p.code === values.profession_code);
    const specialties = profession?.specialties ?? [];
    return (
        <div className="row g-3">
            <div className="col-md-5">
                <FormField
                    {...field('profession_code')}
                    as="select"
                    label="Profession"
                    required
                    options={[
                        placeholder('Choose a profession'),
                        ...catalogue.professions.map((p) => ({ value: p.code, label: p.name })),
                    ]}
                    onChange={(e) => {
                        onChange('profession_code', e.target.value);
                        onChange('specialty_code', '');
                    }}
                />
            </div>
            <div className="col-md-5">
                <FormField
                    {...field('specialty_code')}
                    as="select"
                    label="Specialty"
                    options={[
                        { value: '', label: specialties.length ? 'Any (general stream)' : 'No specialties' },
                        ...specialties.map((s) => ({ value: s.code, label: s.name })),
                    ]}
                    disabled={disabled || specialties.length === 0}
                    hint="Optional. A specialty stream takes precedence over the general one."
                />
            </div>
            <div className="col-md-2">
                <FormField
                    {...field('pass_mark')}
                    type="number"
                    min={0}
                    max={100}
                    step="0.01"
                    inputMode="decimal"
                    label="Pass mark %"
                    hint="Blank: exam's"
                />
            </div>
        </div>
    );
}

export default ClassFields;
