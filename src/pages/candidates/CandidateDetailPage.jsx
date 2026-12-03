import { useCallback, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiClipboard, FiKey, FiPlus } from 'react-icons/fi';

import { getCandidate, listRegistrations, resetCandidatePassword } from '../../api/candidates';
import { normalizeError } from '../../api/client';
import { can } from '../../auth/access';
import useAuth from '../../auth/useAuth';
import ConfirmDialog from '../../components/ConfirmDialog';
import useToast from '../../components/toast/useToast';
import ActiveBadge from '../../components/ActiveBadge';
import Breadcrumbs from '../../components/Breadcrumbs';
import DataTable from '../../components/DataTable';
import EmptyState from '../../components/EmptyState';
import ErrorState from '../../components/ErrorState';
import InstitutionGate from '../../components/InstitutionGate';
import LoadingSpinner from '../../components/LoadingSpinner';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import { CANDIDATE_TYPE, candidateName } from '../../constants/candidates';
import { labelFor } from '../../constants/examinations';
import useApi from '../../hooks/useApi';
import useSelectedInstitution from '../../hooks/useSelectedInstitution';
import routePaths from '../../routes/routePaths';
import { formatDateTime } from '../../utils/format';
import TemporaryPasswordNotice from './TemporaryPasswordNotice';

function RegistrationsCard({ slug, candidateId }) {
    const { loading, data, error, reload } = useApi(useCallback(() => listRegistrations(slug), [slug]));
    const rows = useMemo(() => (data ?? []).filter((r) => r.candidate?.id === candidateId), [data, candidateId]);

    const columns = [
        {
            key: 'exam',
            header: 'Examination',
            render: (r) => (
                <Link to={routePaths.admin.registrationDetail(r.id)} className="title-cell__link">
                    {r.examination_title} ({r.examination_year})
                </Link>
            ),
        },
        { key: 'status', header: 'Registration', render: (r) => <StatusBadge status={r.status} /> },
        {
            key: 'eligibility',
            header: 'Eligibility',
            render: (r) =>
                r.latest_eligibility ? (
                    <StatusBadge status={r.latest_eligibility.decision} />
                ) : (
                    <span className="cell-subtext">Not evaluated</span>
                ),
        },
        { key: 'registered_at', header: 'Registered', render: (r) => formatDateTime(r.registered_at) },
    ];

    return (
        <section className="cbt-card">
            <div className="cbt-card__header">
                <h2 className="cbt-card__title">
                    Examination registrations <span className="count-pill">{rows.length}</span>
                </h2>
                <Link
                    to={`${routePaths.admin.registrationCreate}?candidate=${candidateId}`}
                    className="btn btn-primary"
                >
                    <FiPlus aria-hidden="true" className="me-2" />
                    Register for an examination
                </Link>
            </div>
            {loading && <LoadingSpinner label="Loading registrations…" />}
            {error && <ErrorState error={error} onRetry={reload} title="Could not load registrations" />}
            {data && rows.length === 0 && (
                <EmptyState icon={FiClipboard} title="No registrations" message="This candidate is not registered for any examination." />
            )}
            {rows.length > 0 && <DataTable caption="Registrations" columns={columns} rows={rows} rowKey={(r) => r.id} />}
        </section>
    );
}

/** External candidates: issue a new temporary password (only the institution that created the account). */
function SignInCard({ slug, candidate }) {
    const toast = useToast();
    const [confirming, setConfirming] = useState(false);
    const [busy, setBusy] = useState(false);
    const [issued, setIssued] = useState(null);

    const reset = async () => {
        setBusy(true);
        try {
            setIssued(await resetCandidatePassword(slug, candidate.id));
            toast.success('A new temporary password was issued.');
        } catch (err) {
            toast.error(normalizeError(err).message);
        } finally {
            setBusy(false);
            setConfirming(false);
        }
    };

    return (
        <section className="cbt-card mb-4">
            <div className="cbt-card__header">
                <h2 className="cbt-card__title">Sign-in account</h2>
                <button type="button" className="btn btn-outline-primary" onClick={() => setConfirming(true)} disabled={busy}>
                    <FiKey aria-hidden="true" className="me-2" />
                    Reset password
                </button>
            </div>
            <div className="cbt-card__body">
                <p className="mb-0">
                    The candidate signs in with <strong>{candidate.external_profile?.email ?? candidate.user?.email}</strong>.
                    Resetting issues a new temporary password and unlocks the account; the candidate must choose their own
                    password at their next sign-in.
                </p>
                {issued && (
                    <div className="mt-3">
                        <TemporaryPasswordNotice
                            email={candidate.external_profile?.email}
                            password={issued.temporary_password}
                            expiresAt={issued.temporary_password_expires_at}
                        />
                    </div>
                )}
            </div>
            <ConfirmDialog
                open={confirming}
                title="Reset this candidate's password?"
                message={<p className="mb-0">Their current password stops working at once.</p>}
                confirmLabel="Reset password"
                tone="primary"
                busy={busy}
                onConfirm={reset}
                onCancel={() => !busy && setConfirming(false)}
            />
        </section>
    );
}

function CandidateDetail({ slug, id }) {
    const { user } = useAuth();
    const { loading, data: candidate, error, reload } = useApi(useCallback(() => getCandidate(slug, id), [slug, id]));

    if (loading) return <LoadingSpinner label="Loading candidate…" />;
    if (error) return <ErrorState error={error} onRetry={reload} title="Could not load the candidate" />;

    const profile = candidate.external_profile;
    const identities = candidate.staff_identities ?? [];

    return (
        <>
            <PageHeader title={candidateName(candidate)} subtitle={`${labelFor(CANDIDATE_TYPE, candidate.candidate_type)} candidate`} />

            <section className="cbt-card mb-4">
                <div className="cbt-card__header">
                    <h2 className="cbt-card__title">Candidate</h2>
                    <ActiveBadge active={candidate.is_active} />
                </div>
                <div className="cbt-card__body">
                    <dl className="detail-list">
                        <div>
                            <dt>Candidate type</dt>
                            <dd>{labelFor(CANDIDATE_TYPE, candidate.candidate_type)}</dd>
                        </div>
                        <div>
                            <dt>Account username</dt>
                            <dd>{candidate.user?.username || 'No account linked'}</dd>
                        </div>
                        {candidate.user?.email && (
                            <div>
                                <dt>Account email</dt>
                                <dd>{candidate.user.email}</dd>
                            </div>
                        )}
                        {profile && (
                            <>
                                <div>
                                    <dt>Email</dt>
                                    <dd>{profile.email}</dd>
                                </div>
                                <div>
                                    <dt>Phone number</dt>
                                    <dd>{profile.phone_number || '—'}</dd>
                                </div>
                                <div>
                                    <dt>Date of birth</dt>
                                    <dd>{profile.date_of_birth || '—'}</dd>
                                </div>
                                <div>
                                    <dt>Profession</dt>
                                    <dd>
                                        {profile.profession_code || 'Not recorded'}
                                        {profile.specialty_code ? ` / ${profile.specialty_code}` : ''}
                                    </dd>
                                </div>
                                <div className="detail-list__wide">
                                    <dt>Address</dt>
                                    <dd className="detail-list__prose">{profile.address || '—'}</dd>
                                </div>
                            </>
                        )}
                        <div>
                            <dt>Created</dt>
                            <dd>{formatDateTime(candidate.created_at)}</dd>
                        </div>
                    </dl>
                </div>
            </section>

            {candidate.candidate_type === 'EXTERNAL' && can(user, slug, 'candidates.change_candidate') && (
                <SignInCard slug={slug} candidate={candidate} />
            )}

            {candidate.candidate_type === 'STAFF' && (
                <section className="cbt-card mb-4">
                    <div className="cbt-card__header">
                        <h2 className="cbt-card__title">Institutional staff identities</h2>
                    </div>
                    {identities.length === 0 ? (
                        <EmptyState title="No staff identities" message="No institutional staff identity is linked to this candidate." />
                    ) : (
                        <DataTable
                            caption="Staff identities"
                            rowKey={(s) => s.id}
                            rows={identities}
                            columns={[
                                { key: 'institution', header: 'Institution', render: (s) => `${s.institution_name} (${s.institution_code})` },
                                { key: 'file_number', header: 'File number' },
                                { key: 'staffwall_staff_id', header: 'StaffWall ID', render: (s) => s.staffwall_staff_id || '—' },
                                { key: 'is_primary', header: 'Primary', render: (s) => (s.is_primary ? 'Yes' : 'No') },
                            ]}
                        />
                    )}
                    <p className="card-note">Staff identity and employment data are sourced from StaffWall.</p>
                </section>
            )}

            <RegistrationsCard slug={slug} candidateId={candidate.id} />
        </>
    );
}

function CandidateDetailPage() {
    const { id } = useParams();
    const selection = useSelectedInstitution();
    return (
        <>
            <Breadcrumbs
                items={[
                    { label: 'Home', to: routePaths.admin.root },
                    { label: 'Candidates', to: routePaths.admin.candidates },
                    { label: 'Candidate' },
                ]}
            />
            <InstitutionGate selection={selection} loadingLabel="Loading candidate…">{(slug) => <CandidateDetail key={slug} slug={slug} id={id} />}</InstitutionGate>
        </>
    );
}

export default CandidateDetailPage;
