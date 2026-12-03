import { useCallback, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FiSave } from 'react-icons/fi';

import { createRegistration, listCandidates } from '../../api/candidates';
import { normalizeError } from '../../api/client';
import { listExaminations } from '../../api/examinations';
import Breadcrumbs from '../../components/Breadcrumbs';
import FormErrorAlert from '../../components/FormErrorAlert';
import FormField from '../../components/FormField';
import FormSection from '../../components/FormSection';
import InstitutionGate from '../../components/InstitutionGate';
import PageHeader from '../../components/PageHeader';
import useToast from '../../components/toast/useToast';
import { CANDIDATE_TYPE, candidateName } from '../../constants/candidates';
import { EXAM_STATUS, labelFor } from '../../constants/examinations';
import useApi from '../../hooks/useApi';
import useSelectedInstitution from '../../hooks/useSelectedInstitution';
import routePaths from '../../routes/routePaths';

function RegistrationForm({ slug, institution }) {
    const navigate = useNavigate();
    const toast = useToast();
    const [params] = useSearchParams();

    const candidatesApi = useApi(useCallback(() => listCandidates(slug), [slug]));
    const examsApi = useApi(useCallback(() => listExaminations(slug), [slug]));

    const [values, setValues] = useState({ candidate: params.get('candidate') ?? '', examination: '' });
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const candidateOptions = useMemo(
        () =>
            [...(candidatesApi.data ?? [])]
                // Staff are registered automatically from StaffWall eligibility.
                .filter((c) => c.is_active && c.candidate_type === 'EXTERNAL')
                .sort((a, b) => candidateName(a).localeCompare(candidateName(b)))
                .map((c) => ({
                    value: c.id,
                    label: `${candidateName(c)} — ${labelFor(CANDIDATE_TYPE, c.candidate_type)}${c.user?.username ? ` (${c.user.username})` : ''}`,
                })),
        [candidatesApi.data],
    );

    const examOptions = useMemo(
        () =>
            (examsApi.data ?? [])
                // External candidates cannot join staff-only examinations (the backend refuses them).
                .filter((e) => e.candidate_category !== 'STAFF')
                .map((e) => ({
                    value: String(e.id),
                    label: `${e.title} (${e.year}) — ${labelFor(EXAM_STATUS, e.status)}`,
                })),
        [examsApi.data],
    );

    const change = (name) => (e) => {
        setValues((v) => ({ ...v, [name]: e.target.value }));
        setErrors((er) => ({ ...er, [name]: undefined }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (submitting) return;
        const clientErrors = {};
        if (!values.candidate) clientErrors.candidate = 'Select the candidate.';
        if (!values.examination) clientErrors.examination = 'Select the examination.';
        setErrors(clientErrors);
        setFormError(null);
        if (Object.keys(clientErrors).length) return;

        setSubmitting(true);
        try {
            const created = await createRegistration(slug, {
                candidate: values.candidate,
                examination: Number(values.examination),
            });
            toast.success('Candidate registered. The registration is pending review.');
            navigate(routePaths.admin.registrationDetail(created.id));
        } catch (err) {
            const normalized = normalizeError(err);
            setErrors(normalized.fieldErrors);
            setFormError({ message: normalized.message, status: normalized.status });
            setSubmitting(false);
        }
    };

    return (
        <form noValidate onSubmit={handleSubmit} aria-busy={submitting}>
            <FormErrorAlert message={formError?.message} status={formError?.status} />
            <FormSection
                title="Registration"
                description="The registration starts as pending review. Approval and eligibility are recorded separately afterwards."
            >
                <div className="row g-3">
                    <div className="col-md-6">
                        <FormField
                            id="reg-candidate"
                            as="select"
                            label="Candidate"
                            required
                            value={values.candidate}
                            error={errors.candidate}
                            disabled={submitting || candidatesApi.loading}
                            hint={
                                candidatesApi.error
                                    ? 'Candidates could not be loaded.'
                                    : !candidatesApi.loading && candidateOptions.length === 0
                                      ? 'No active candidates in this institution.'
                                      : undefined
                            }
                            onChange={change('candidate')}
                            options={[
                                { value: '', label: candidatesApi.loading ? 'Loading candidates…' : 'Select a candidate' },
                                ...candidateOptions,
                            ]}
                        />
                    </div>
                    <div className="col-md-6">
                        <FormField
                            id="reg-examination"
                            as="select"
                            label="Examination"
                            required
                            value={values.examination}
                            error={errors.examination}
                            disabled={submitting || examsApi.loading}
                            hint={
                                examsApi.error
                                    ? 'Examinations could not be loaded.'
                                    : !examsApi.loading && examOptions.length === 0
                                      ? `${institution.name} has no examinations.`
                                      : 'The backend accepts registrations only while an examination is available for registration.'
                            }
                            onChange={change('examination')}
                            options={[
                                { value: '', label: examsApi.loading ? 'Loading examinations…' : 'Select an examination' },
                                ...examOptions,
                            ]}
                        />
                    </div>
                </div>
            </FormSection>
            <div className="form-actions">
                <Link to={routePaths.admin.registrations} className="btn btn-outline-secondary">
                    Cancel
                </Link>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                    {submitting ? (
                        <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                    ) : (
                        <FiSave aria-hidden="true" className="me-2" />
                    )}
                    {submitting ? 'Registering…' : 'Register candidate'}
                </button>
            </div>
        </form>
    );
}

function RegistrationCreatePage() {
    const selection = useSelectedInstitution();
    return (
        <>
            <Breadcrumbs
                items={[
                    { label: 'Home', to: routePaths.admin.root },
                    { label: 'Candidates', to: routePaths.admin.candidates },
                    { label: 'Registrations', to: routePaths.admin.registrations },
                    { label: 'Register candidate' },
                ]}
            />
            <PageHeader
                title="Register External Candidate"
                subtitle="Register an external (non-staff) candidate for an examination. Staff do not need registering: they are registered automatically from StaffWall when they are eligible."
            />
            <InstitutionGate selection={selection}>
                {(slug, institution) => <RegistrationForm key={slug} slug={slug} institution={institution} />}
            </InstitutionGate>
        </>
    );
}

export default RegistrationCreatePage;
