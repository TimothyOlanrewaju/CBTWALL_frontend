import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiRefreshCw, FiSave, FiUsers } from 'react-icons/fi';

import { normalizeError } from '../../api/client';
import { getEligibilityPolicy, runEligibility, updateEligibilityPolicy } from '../../api/candidates';
import ConfirmDialog from '../../components/ConfirmDialog';
import ErrorState from '../../components/ErrorState';
import FormErrorAlert from '../../components/FormErrorAlert';
import FormField from '../../components/FormField';
import LoadingSpinner from '../../components/LoadingSpinner';
import useToast from '../../components/toast/useToast';
import useApi from '../../hooks/useApi';
import routePaths from '../../routes/routePaths';

const POLICY_FIELDS = [
    {
        name: 'senior_from_grade_level',
        label: 'Senior staff from grade level',
        hint: 'Staff on this grade level or above follow the senior promotion cycle.',
    },
    {
        name: 'senior_cycle_years',
        label: 'Senior promotion cycle (years)',
        hint: 'Years since the last promotion, counted to 1 January of the examination year.',
    },
    {
        name: 'junior_cycle_years',
        label: 'Junior promotion cycle (years)',
        hint: 'Years since the last promotion for staff below the senior grade level.',
    },
];

function toForm(policy) {
    return {
        senior_from_grade_level: String(policy.senior_from_grade_level),
        senior_cycle_years: String(policy.senior_cycle_years),
        junior_cycle_years: String(policy.junior_cycle_years),
        allow_previously_denied: policy.allow_previously_denied,
    };
}

function validate(values) {
    const errors = {};
    POLICY_FIELDS.forEach(({ name }) => {
        const n = Number(values[name]);
        if (values[name] === '' || !Number.isInteger(n) || n < 1) errors[name] = 'Enter a whole number of 1 or more.';
    });
    return errors;
}

function PolicyForm({ slug, examId, policy, onSaved }) {
    const toast = useToast();
    const [values, setValues] = useState(() => toForm(policy));
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState(null);
    const [saving, setSaving] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (saving) return;
        const clientErrors = validate(values);
        setErrors(clientErrors);
        setFormError(null);
        if (Object.keys(clientErrors).length) return;
        setSaving(true);
        try {
            const saved = await updateEligibilityPolicy(slug, examId, {
                senior_from_grade_level: Number(values.senior_from_grade_level),
                senior_cycle_years: Number(values.senior_cycle_years),
                junior_cycle_years: Number(values.junior_cycle_years),
                allow_previously_denied: values.allow_previously_denied,
            });
            toast.success('Eligibility policy saved.');
            onSaved(saved);
        } catch (err) {
            const normalized = normalizeError(err);
            setErrors(normalized.fieldErrors ?? {});
            setFormError({ message: normalized.message, status: normalized.status });
        } finally {
            setSaving(false);
        }
    };

    return (
        <form noValidate onSubmit={handleSubmit} aria-busy={saving}>
            <FormErrorAlert message={formError?.message} status={formError?.status} />
            <div className="row g-3">
                {POLICY_FIELDS.map((f) => (
                    <div className="col-md-4" key={f.name}>
                        <FormField
                            id={`policy-${f.name}`}
                            type="number"
                            min="1"
                            step="1"
                            inputMode="numeric"
                            label={f.label}
                            hint={f.hint}
                            required
                            value={values[f.name]}
                            error={errors[f.name]}
                            disabled={saving}
                            onChange={(e) => {
                                const { value } = e.target;
                                setValues((v) => ({ ...v, [f.name]: value }));
                                setErrors((er) => ({ ...er, [f.name]: undefined }));
                            }}
                        />
                    </div>
                ))}
            </div>
            <div className="form-check mt-3">
                <input
                    id="policy-allow-denied"
                    type="checkbox"
                    className="form-check-input"
                    checked={values.allow_previously_denied}
                    disabled={saving}
                    onChange={(e) => {
                        const { checked } = e.target;
                        setValues((v) => ({ ...v, allow_previously_denied: checked }));
                    }}
                />
                <label htmlFor="policy-allow-denied" className="form-check-label">
                    Staff denied promotion after their last promotion may sit this examination immediately
                </label>
            </div>
            <div className="d-flex justify-content-end mt-3">
                <button type="submit" className="btn btn-outline-primary" disabled={saving}>
                    {saving ? (
                        <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                    ) : (
                        <FiSave aria-hidden="true" className="me-2" />
                    )}
                    {saving ? 'Saving…' : 'Save policy'}
                </button>
            </div>
        </form>
    );
}

/** Staff eligibility for one examination: the policy and the StaffWall eligibility run. */
function EligibilityCard({ exam }) {
    const toast = useToast();
    const slug = exam.institution_slug;
    const policyApi = useApi(useCallback(() => getEligibilityPolicy(slug, exam.id), [slug, exam.id]));
    const [confirmRun, setConfirmRun] = useState(false);
    const [running, setRunning] = useState(false);
    const [result, setResult] = useState(null);

    const run = async () => {
        setRunning(true);
        try {
            const counts = await runEligibility(slug, exam.id);
            setResult(counts);
            toast.success(`${counts.registered} newly eligible staff registered.`);
        } catch (err) {
            toast.error(normalizeError(err).message);
        } finally {
            setRunning(false);
            setConfirmRun(false);
        }
    };

    const visibleToStaff = exam.status === 'PUBLISHED' || exam.status === 'OPEN';

    return (
        <section className="cbt-card mb-4">
            <div className="cbt-card__header">
                <h2 className="cbt-card__title">Staff eligibility</h2>
                <button
                    type="button"
                    className="btn btn-primary"
                    disabled={running}
                    onClick={() => setConfirmRun(true)}
                >
                    <FiRefreshCw aria-hidden="true" className="me-2" />
                    Run eligibility from StaffWall
                </button>
            </div>
            <div className="cbt-card__body">
                <p className="mb-3">
                    Staff are not added by hand. Registry keeps each staff member’s grade and promotion dates in
                    StaffWall, and CBTWall registers staff who meet this policy. Eligible staff sign in with their{' '}
                    <strong>file number</strong> and the staff password.{' '}
                    {visibleToStaff
                        ? 'Staff are also checked automatically when they sign in.'
                        : 'Staff will see this examination once it is Published or Open.'}
                </p>

                {result && (
                    <div className="eligibility-result mb-4" role="status">
                        <dl className="detail-list">
                            <div>
                                <dt>Staff evaluated</dt>
                                <dd>{result.evaluated}</dd>
                            </div>
                            <div>
                                <dt>Eligible</dt>
                                <dd>{result.eligible}</dd>
                            </div>
                            <div>
                                <dt>Not eligible</dt>
                                <dd>{result.ineligible}</dd>
                            </div>
                            <div>
                                <dt>Newly registered</dt>
                                <dd>{result.registered}</dd>
                            </div>
                            <div>
                                <dt>Already registered</dt>
                                <dd>{result.already_registered}</dd>
                            </div>
                        </dl>
                        <Link
                            to={`${routePaths.admin.registrations}?examination=${exam.id}`}
                            className="btn btn-sm btn-outline-primary mt-2"
                        >
                            <FiUsers aria-hidden="true" className="me-2" />
                            View registrations for this examination
                        </Link>
                    </div>
                )}

                <h3 className="h6 fw-bold mb-1">Eligibility policy</h3>
                <p className="cell-subtext mb-3">
                    {policyApi.data?.is_default
                        ? 'Using the default policy. Saving creates a policy for this examination.'
                        : 'Changes apply to future evaluations; decisions already recorded are kept.'}
                </p>
                {policyApi.loading && <LoadingSpinner label="Loading policy…" />}
                {policyApi.error && (
                    <ErrorState error={policyApi.error} onRetry={policyApi.reload} title="Could not load the policy" />
                )}
                {policyApi.data && (
                    <PolicyForm
                        key={JSON.stringify(policyApi.data)}
                        slug={slug}
                        examId={exam.id}
                        policy={policyApi.data}
                        onSaved={policyApi.setData}
                    />
                )}
            </div>

            <ConfirmDialog
                open={confirmRun}
                title="Run eligibility from StaffWall?"
                message={
                    <p className="mb-0">
                        Every active staff member in StaffWall is checked against this examination’s policy. Eligible
                        staff are registered and approved; nobody is removed. You can run this again at any time.
                    </p>
                }
                confirmLabel="Run eligibility"
                busy={running}
                onConfirm={run}
                onCancel={() => !running && setConfirmRun(false)}
            />
        </section>
    );
}

export default EligibilityCard;
