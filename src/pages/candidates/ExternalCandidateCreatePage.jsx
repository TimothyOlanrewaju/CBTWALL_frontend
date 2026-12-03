import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiPlus, FiSave, FiUser } from 'react-icons/fi';

import { createExternalCandidate } from '../../api/candidates';
import { normalizeError } from '../../api/client';
import Breadcrumbs from '../../components/Breadcrumbs';
import FormErrorAlert from '../../components/FormErrorAlert';
import FormField from '../../components/FormField';
import Section from '../../components/FormSection';
import PageHeader from '../../components/PageHeader';
import useToast from '../../components/toast/useToast';
import withInstitution from '../../components/withInstitution';
import useCatalogue from '../../hooks/useCatalogue';
import routePaths from '../../routes/routePaths';
import TemporaryPasswordNotice from './TemporaryPasswordNotice';

const EMPTY = {
    first_name: '',
    middle_name: '',
    last_name: '',
    email: '',
    phone_number: '',
    date_of_birth: '',
    gender: '',
    address: '',
    profession_code: '',
    specialty_code: '',
};

// Mirrors ExternalAccountCreateSerializer.gender choices.
const GENDERS = [
    { value: '', label: 'Not recorded' },
    { value: 'MALE', label: 'Male' },
    { value: 'FEMALE', label: 'Female' },
    { value: 'OTHER', label: 'Other' },
    { value: 'PREFER_NOT_TO_SAY', label: 'Prefer not to say' },
];

/**
 * A Candidate Manager creates an external candidate's account. The candidate
 * never exists in StaffWall; their profession places them in an examination
 * stream and targets professional questions.
 */
function ExternalCandidateCreatePage({ slug, institution }) {
    const toast = useToast();
    const catalogue = useCatalogue(slug);
    const [values, setValues] = useState(EMPTY);
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [created, setCreated] = useState(null);

    const profession = catalogue.professions.find((p) => p.code === values.profession_code);
    const specialties = profession?.specialties ?? [];

    const field = (name) => ({
        id: `external-${name}`,
        name,
        value: values[name],
        error: errors[name],
        disabled: submitting,
        onChange: (e) => {
            const value = e.target.value;
            setValues((v) => ({ ...v, [name]: value, ...(name === 'profession_code' ? { specialty_code: '' } : {}) }));
            setErrors((er) => ({ ...er, [name]: undefined }));
        },
    });

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (submitting) return;
        const clientErrors = {};
        if (!values.first_name.trim()) clientErrors.first_name = 'Enter the first name.';
        if (!values.last_name.trim()) clientErrors.last_name = 'Enter the last name.';
        if (!values.email.trim()) clientErrors.email = 'Enter the email address the candidate will sign in with.';
        setErrors(clientErrors);
        setFormError(null);
        if (Object.keys(clientErrors).length) {
            setFormError({ message: 'Please correct the highlighted fields and try again.' });
            return;
        }

        setSubmitting(true);
        try {
            const payload = Object.fromEntries(
                Object.entries(values)
                    .map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v])
                    .filter(([, v]) => v !== ''),
            );
            const result = await createExternalCandidate(slug, payload);
            toast.success(`Account created for ${values.first_name.trim()} ${values.last_name.trim()}.`);
            setCreated(result);
            setValues(EMPTY);
        } catch (err) {
            const normalized = normalizeError(err);
            setErrors(normalized.fieldErrors);
            setFormError({ message: normalized.message, status: normalized.status });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <>
            <Breadcrumbs
                items={[
                    { label: 'Home', to: routePaths.admin.root },
                    { label: 'Candidates', to: routePaths.admin.candidates },
                    { label: 'New external candidate' },
                ]}
            />
            <PageHeader
                title="New external candidate"
                subtitle={`An applicant who is not staff of ${institution.name}, for example an intending house officer or recruitment applicant.`}
            />

            {created && (
                <div className="cbt-card mb-4">
                    <div className="cbt-card__body">
                        <TemporaryPasswordNotice
                            email={created.external_profile?.email}
                            password={created.temporary_password}
                            expiresAt={created.temporary_password_expires_at}
                        />
                        <div className="d-flex flex-wrap gap-2 mt-3">
                            <Link to={routePaths.admin.candidateDetail(created.id)} className="btn btn-outline-primary">
                                <FiUser aria-hidden="true" className="me-2" />
                                Open the candidate
                            </Link>
                            <Link
                                to={`${routePaths.admin.registrationCreate}?candidate=${created.id}`}
                                className="btn btn-primary"
                            >
                                <FiPlus aria-hidden="true" className="me-2" />
                                Register for an examination
                            </Link>
                        </div>
                    </div>
                </div>
            )}

            <form noValidate onSubmit={handleSubmit} aria-busy={submitting}>
                <FormErrorAlert message={formError?.message} status={formError?.status} />
                <Section title="Personal details">
                    <div className="row g-3">
                        <div className="col-md-4">
                            <FormField {...field('first_name')} label="First name" required maxLength={100} />
                        </div>
                        <div className="col-md-4">
                            <FormField {...field('middle_name')} label="Middle name" maxLength={100} />
                        </div>
                        <div className="col-md-4">
                            <FormField {...field('last_name')} label="Last name" required maxLength={100} />
                        </div>
                        <div className="col-md-6">
                            <FormField
                                {...field('email')}
                                type="email"
                                label="Email address"
                                required
                                hint="The candidate signs in with this email."
                            />
                        </div>
                        <div className="col-md-6">
                            <FormField {...field('phone_number')} type="tel" label="Phone number" maxLength={30} />
                        </div>
                        <div className="col-md-6">
                            <FormField {...field('date_of_birth')} type="date" label="Date of birth" />
                        </div>
                        <div className="col-md-6">
                            <FormField {...field('gender')} as="select" label="Gender" options={GENDERS} />
                        </div>
                        <div className="col-12">
                            <FormField {...field('address')} as="textarea" rows={2} label="Address" />
                        </div>
                    </div>
                </Section>

                <Section
                    title="Profession"
                    description="Places the candidate in the matching stream of an examination and decides which professional questions they receive."
                >
                    <div className="row g-3">
                        <div className="col-md-6">
                            <FormField
                                {...field('profession_code')}
                                as="select"
                                label="Profession"
                                hint="Needed for examinations with profession streams: without it the candidate cannot be registered for them."
                                disabled={submitting || catalogue.loading}
                                options={[
                                    { value: '', label: catalogue.loading ? 'Loading…' : 'Choose a profession' },
                                    ...catalogue.professions.map((p) => ({ value: p.code, label: p.name })),
                                ]}
                            />
                        </div>
                        <div className="col-md-6">
                            <FormField
                                {...field('specialty_code')}
                                as="select"
                                label="Specialty"
                                disabled={submitting || specialties.length === 0}
                                options={[
                                    { value: '', label: specialties.length ? 'None' : 'No specialties' },
                                    ...specialties.map((s) => ({ value: s.code, label: s.name })),
                                ]}
                            />
                        </div>
                    </div>
                </Section>

                <div className="form-actions">
                    <Link to={routePaths.admin.candidates} className="btn btn-outline-secondary">
                        Back to candidates
                    </Link>
                    <button type="submit" className="btn btn-primary" disabled={submitting}>
                        {submitting ? (
                            <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                        ) : (
                            <FiSave aria-hidden="true" className="me-2" />
                        )}
                        {submitting ? 'Creating…' : 'Create account'}
                    </button>
                </div>
            </form>
        </>
    );
}

export default withInstitution(ExternalCandidateCreatePage, 'Loading…');
