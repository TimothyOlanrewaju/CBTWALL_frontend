import { useState } from 'react';
import { FiTrash2, FiUsers } from 'react-icons/fi';

import { normalizeError } from '../../api/client';
import { createAudienceRule, deleteAudienceRule } from '../../api/questions';
import FormErrorAlert from '../../components/FormErrorAlert';
import FormField from '../../components/FormField';
import Modal from '../../components/Modal';
import useToast from '../../components/toast/useToast';

const CANDIDATE_TYPES = [
    { value: '', label: 'Any candidate' },
    { value: 'STAFF', label: 'Staff only' },
    { value: 'EXTERNAL', label: 'External candidates only' },
];

const EMPTY_RULE = { candidate_type: '', class_ids: [], profession_codes: [], specialty_codes: [] };

function toggle(list, value) {
    return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

/** A group of checkboxes for picking several values. */
function CheckList({ legend, hint, items, selected, onToggle, disabled, idPrefix }) {
    return (
        <fieldset className="audience-checklist">
            <legend className="form-label mb-1">{legend}</legend>
            {hint && <div className="form-text mt-0 mb-2">{hint}</div>}
            {items.length === 0 ? (
                <p className="cell-subtext mb-0">None available.</p>
            ) : (
                <div className="audience-checklist__items">
                    {items.map((item) => (
                        <div key={item.value} className="form-check">
                            <input
                                id={`${idPrefix}-${item.value}`}
                                type="checkbox"
                                className="form-check-input"
                                checked={selected.includes(item.value)}
                                onChange={() => onToggle(item.value)}
                                disabled={disabled}
                            />
                            <label htmlFor={`${idPrefix}-${item.value}`} className="form-check-label">
                                {item.label}
                            </label>
                        </div>
                    ))}
                </div>
            )}
        </fieldset>
    );
}

/**
 * Who receives an assigned question. The rules belong to the assignment, never
 * to the reusable question, so the same question can reach different people in
 * different examinations.
 *
 * assignment: a part-question with audience_rules; exam: its examination (with
 * classes); catalogue: from useCatalogue(); onChanged: reload after a change.
 */
function AudienceRulesModal({ slug, assignment, exam, catalogue, onClose, onChanged }) {
    const toast = useToast();
    const [rule, setRule] = useState(EMPTY_RULE);
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState(null);
    const [busy, setBusy] = useState(false);
    // Kept here and updated from each response, so the dialog stays open while
    // the page reloads in the background (onChanged).
    const [rules, setRules] = useState(() => assignment.audience_rules ?? []);
    const classes = exam?.classes ?? [];
    const classNoun = exam?.exam_type === 'PROMOTION' ? 'Grade classes' : 'Profession streams';

    const chosenProfessions = catalogue.professions.filter((p) => rule.profession_codes.includes(p.code));
    const specialties = chosenProfessions.flatMap((p) =>
        p.specialties.map((s) => ({ value: s.code, label: `${p.name} / ${s.name}` })),
    );
    const empty =
        !rule.candidate_type && !rule.class_ids.length && !rule.profession_codes.length && !rule.specialty_codes.length;

    const addRule = async (event) => {
        event.preventDefault();
        if (busy) return;
        if (empty) {
            setFormError({ message: 'Choose at least one condition. A question with no rules already reaches everyone.' });
            return;
        }
        setBusy(true);
        setFormError(null);
        try {
            const created = await createAudienceRule(slug, assignment.id, rule);
            setRules((list) => [...list, created]);
            toast.success('Audience rule added.');
            setRule(EMPTY_RULE);
            setErrors({});
            onChanged();
        } catch (err) {
            const normalized = normalizeError(err);
            setErrors(normalized.fieldErrors);
            setFormError({ message: normalized.message, status: normalized.status });
        } finally {
            setBusy(false);
        }
    };

    const removeRule = async (ruleId) => {
        setBusy(true);
        try {
            await deleteAudienceRule(slug, assignment.id, ruleId);
            setRules((list) => list.filter((r) => r.id !== ruleId));
            toast.success('Audience rule removed.');
            onChanged();
        } catch (err) {
            toast.error(normalizeError(err).message);
        } finally {
            setBusy(false);
        }
    };

    return (
        <Modal
            open
            size="lg"
            title="Who receives this question?"
            onClose={onClose}
            busy={busy}
            footer={
                <button type="button" className="btn btn-outline-secondary" onClick={onClose} disabled={busy}>
                    Done
                </button>
            }
        >
            <p className="text-body">
                {rules.length === 0 ? (
                    <strong>No rules: every candidate in this part can receive this question.</strong>
                ) : (
                    <>
                        The question reaches a candidate who matches <strong>any one</strong> of these rules:
                    </>
                )}
            </p>
            {rules.length > 0 && (
                <ul className="list-unstyled audience-rules">
                    {rules.map((r) => (
                        <li key={r.id} className="audience-rules__item">
                            <FiUsers aria-hidden="true" className="me-2" />
                            <span className="flex-grow-1">{r.description}</span>
                            <button
                                type="button"
                                className="btn btn-sm btn-icon btn-icon--danger"
                                aria-label={`Remove rule: ${r.description}`}
                                title="Remove rule"
                                onClick={() => removeRule(r.id)}
                                disabled={busy}
                            >
                                <FiTrash2 aria-hidden="true" />
                            </button>
                        </li>
                    ))}
                </ul>
            )}

            <hr />
            <h3 className="h6 fw-bold">Add a rule</h3>
            <p className="form-text mt-0">
                Every condition you set must match. Ticking several boxes in one list means any of them. Leave a list empty
                to not restrict by it. General and PSR questions usually target classes; Professional questions target a
                class and a profession.
            </p>
            <form noValidate onSubmit={addRule}>
                <FormErrorAlert message={formError?.message} status={formError?.status} />
                <div className="row g-3">
                    <div className="col-md-6">
                        <FormField
                            id="rule-candidate-type"
                            as="select"
                            label="Candidates"
                            value={rule.candidate_type}
                            options={CANDIDATE_TYPES}
                            error={errors.candidate_type}
                            onChange={(e) => setRule((r) => ({ ...r, candidate_type: e.target.value }))}
                            disabled={busy}
                        />
                    </div>
                    <div className="col-12">
                        <CheckList
                            idPrefix="rule-class"
                            legend={classNoun}
                            hint={classes.length ? undefined : 'This examination has no classes or streams.'}
                            items={classes.map((c) => ({ value: c.id, label: c.label }))}
                            selected={rule.class_ids}
                            onToggle={(id) => setRule((r) => ({ ...r, class_ids: toggle(r.class_ids, id) }))}
                            disabled={busy}
                        />
                        {errors.class_ids && <div className="invalid-feedback d-block">{[].concat(errors.class_ids).join(' ')}</div>}
                    </div>
                    <div className="col-12">
                        <CheckList
                            idPrefix="rule-profession"
                            legend="Professions"
                            hint="The candidate's main profession, from StaffWall for staff or the profile for external candidates. Never the department."
                            items={catalogue.professions.map((p) => ({ value: p.code, label: p.name }))}
                            selected={rule.profession_codes}
                            onToggle={(code) =>
                                setRule((r) => {
                                    const profession_codes = toggle(r.profession_codes, code);
                                    const allowed = new Set(
                                        catalogue.professions
                                            .filter((p) => profession_codes.includes(p.code))
                                            .flatMap((p) => p.specialties.map((s) => s.code)),
                                    );
                                    return {
                                        ...r,
                                        profession_codes,
                                        specialty_codes: r.specialty_codes.filter((s) => allowed.has(s)),
                                    };
                                })
                            }
                            disabled={busy || catalogue.loading}
                        />
                        {errors.profession_codes && (
                            <div className="invalid-feedback d-block">{[].concat(errors.profession_codes).join(' ')}</div>
                        )}
                    </div>
                    {specialties.length > 0 && (
                        <div className="col-12">
                            <CheckList
                                idPrefix="rule-specialty"
                                legend="Specialties (optional)"
                                items={specialties}
                                selected={rule.specialty_codes}
                                onToggle={(code) => setRule((r) => ({ ...r, specialty_codes: toggle(r.specialty_codes, code) }))}
                                disabled={busy}
                            />
                            {errors.specialty_codes && (
                                <div className="invalid-feedback d-block">{[].concat(errors.specialty_codes).join(' ')}</div>
                            )}
                        </div>
                    )}
                </div>
                <button type="submit" className="btn btn-primary mt-3" disabled={busy || empty}>
                    {busy && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
                    Add rule
                </button>
            </form>
        </Modal>
    );
}

export default AudienceRulesModal;
