import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiCheck, FiPlayCircle, FiShield, FiX } from 'react-icons/fi';

import {
    evaluateEligibility,
    getRegistration,
    listApprovalHistory,
    listEligibilityDecisions,
    overrideEligibility,
    reviewRegistration,
} from '../../api/candidates';
import { normalizeError } from '../../api/client';
import Breadcrumbs from '../../components/Breadcrumbs';
import DataTable from '../../components/DataTable';
import EmptyState from '../../components/EmptyState';
import ErrorState from '../../components/ErrorState';
import FormErrorAlert from '../../components/FormErrorAlert';
import FormField from '../../components/FormField';
import InstitutionGate from '../../components/InstitutionGate';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import useToast from '../../components/toast/useToast';
import {
    APPROVAL_ACTION,
    ELIGIBILITY_SOURCE,
    REGISTRATION_SOURCE,
    candidateName,
} from '../../constants/candidates';
import { labelFor } from '../../constants/examinations';
import useApi from '../../hooks/useApi';
import useSelectedInstitution from '../../hooks/useSelectedInstitution';
import routePaths from '../../routes/routePaths';
import { formatDateTime } from '../../utils/format';

/** Approve / reject (action) with an optional reason. */
function ReviewModal({ slug, registration, action, onClose, onDone }) {
    const toast = useToast();
    const [reason, setReason] = useState('');
    const [formError, setFormError] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const approving = action === 'APPROVED';

    const submit = async (event) => {
        event.preventDefault();
        if (submitting) return;
        setSubmitting(true);
        setFormError(null);
        try {
            await reviewRegistration(slug, registration.id, { action, reason: reason.trim() });
            toast.success(approving ? 'Registration approved.' : 'Registration rejected.');
            onDone();
        } catch (err) {
            const normalized = normalizeError(err);
            setFormError({ message: normalized.message, status: normalized.status });
            setSubmitting(false);
        }
    };

    return (
        <Modal
            open
            title={approving ? 'Approve registration?' : 'Reject registration?'}
            onClose={onClose}
            busy={submitting}
            footer={
                <>
                    <button type="button" className="btn btn-outline-secondary" onClick={onClose} disabled={submitting}>
                        Cancel
                    </button>
                    <button
                        type="submit"
                        form="review-form"
                        className={`btn btn-${approving ? 'success' : 'danger'}`}
                        disabled={submitting}
                    >
                        {submitting && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
                        {submitting ? 'Saving…' : approving ? 'Approve' : 'Reject'}
                    </button>
                </>
            }
        >
            <form id="review-form" noValidate onSubmit={submit}>
                <FormErrorAlert message={formError?.message} status={formError?.status} />
                <p>
                    {approving ? 'Approve' : 'Reject'} the registration of <strong>{candidateName(registration.candidate)}</strong>{' '}
                    for <strong>{registration.examination_title}</strong>. This decision is recorded in the approval
                    history and cannot be changed here afterwards.
                </p>
                <FormField
                    id="review-reason"
                    as="textarea"
                    rows={3}
                    label="Reason"
                    hint="Optional."
                    value={reason}
                    disabled={submitting}
                    onChange={(e) => setReason(e.target.value)}
                />
            </form>
        </Modal>
    );
}

function OverrideModal({ slug, registration, onClose, onDone }) {
    const toast = useToast();
    const [values, setValues] = useState({ decision: '', reason: '' });
    const [errors, setErrors] = useState({});
    const [formError, setFormError] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const submit = async (event) => {
        event.preventDefault();
        if (submitting) return;
        const clientErrors = {};
        if (!values.decision) clientErrors.decision = 'Select the decision.';
        if (!values.reason.trim()) clientErrors.reason = 'A reason is required for an override.';
        setErrors(clientErrors);
        if (Object.keys(clientErrors).length) return;
        setSubmitting(true);
        setFormError(null);
        try {
            await overrideEligibility(slug, registration.id, { decision: values.decision, reason: values.reason.trim() });
            toast.success('Eligibility override recorded.');
            onDone();
        } catch (err) {
            const normalized = normalizeError(err);
            setErrors(normalized.fieldErrors);
            setFormError({ message: normalized.message, status: normalized.status });
            setSubmitting(false);
        }
    };

    return (
        <Modal
            open
            title="Record eligibility override"
            onClose={onClose}
            busy={submitting}
            footer={
                <>
                    <button type="button" className="btn btn-outline-secondary" onClick={onClose} disabled={submitting}>
                        Cancel
                    </button>
                    <button type="submit" form="override-form" className="btn btn-primary" disabled={submitting}>
                        {submitting && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
                        {submitting ? 'Saving…' : 'Record override'}
                    </button>
                </>
            }
        >
            <form id="override-form" noValidate onSubmit={submit}>
                <FormErrorAlert message={formError?.message} status={formError?.status} />
                <p className="text-muted-custom">
                    An override adds a new decision. Earlier decisions are kept in the history.
                </p>
                <div className="d-flex flex-column gap-3">
                    <FormField
                        id="override-decision"
                        as="select"
                        label="Decision"
                        required
                        value={values.decision}
                        error={errors.decision}
                        disabled={submitting}
                        onChange={(e) => setValues((v) => ({ ...v, decision: e.target.value }))}
                        options={[
                            { value: '', label: 'Select a decision' },
                            { value: 'ELIGIBLE', label: 'Eligible' },
                            { value: 'INELIGIBLE', label: 'Ineligible' },
                        ]}
                    />
                    <FormField
                        id="override-reason"
                        as="textarea"
                        rows={3}
                        label="Reason"
                        required
                        value={values.reason}
                        error={errors.reason}
                        disabled={submitting}
                        onChange={(e) => setValues((v) => ({ ...v, reason: e.target.value }))}
                    />
                </div>
            </form>
        </Modal>
    );
}

function EligibilityCard({ slug, registration, onChanged }) {
    const toast = useToast();
    const request = useCallback(() => listEligibilityDecisions(slug, registration.id), [slug, registration.id]);
    const { loading, data, error, reload } = useApi(request);
    const [evaluating, setEvaluating] = useState(false);
    const [overrideKey, setOverrideKey] = useState(null);
    const identities = registration.candidate?.staff_identities ?? [];
    const [identity, setIdentity] = useState('');

    const evaluate = async () => {
        setEvaluating(true);
        try {
            const payload = identity ? { staff_identity_id: identity } : {};
            const decision = await evaluateEligibility(slug, registration.id, payload);
            toast.success(`Eligibility evaluated: ${decision.decision.replace('_', ' ').toLowerCase()}.`);
            reload();
            onChanged();
        } catch (err) {
            toast.error(normalizeError(err).message);
        } finally {
            setEvaluating(false);
        }
    };

    const current = registration.latest_eligibility;

    return (
        <section className="cbt-card mb-4">
            <div className="cbt-card__header">
                <h2 className="cbt-card__title">Eligibility</h2>
                <div className="d-flex flex-wrap gap-2">
                    <button type="button" className="btn btn-outline-primary" onClick={evaluate} disabled={evaluating}>
                        {evaluating ? (
                            <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                        ) : (
                            <FiPlayCircle aria-hidden="true" className="me-2" />
                        )}
                        {evaluating ? 'Evaluating…' : 'Run evaluation'}
                    </button>
                    <button type="button" className="btn btn-primary" onClick={() => setOverrideKey(`ov-${Date.now()}`)}>
                        <FiShield aria-hidden="true" className="me-2" />
                        Record override
                    </button>
                </div>
            </div>
            <div className="cbt-card__body">
                <p className="mb-2">
                    Current decision:{' '}
                    {current ? <StatusBadge status={current.decision} /> : <span className="cell-subtext">Not evaluated</span>}
                </p>
                {current?.reason && <p className="mb-0 text-body">{current.reason}</p>}
                {registration.candidate?.candidate_type === 'STAFF' && identities.length > 1 && (
                    <div className="mt-3" style={{ maxWidth: 420 }}>
                        <FormField
                            id="eligibility-identity"
                            as="select"
                            label="Staff identity to evaluate"
                            value={identity}
                            onChange={(e) => setIdentity(e.target.value)}
                            options={[
                                { value: '', label: 'Select the identity' },
                                ...identities.map((s) => ({
                                    value: s.staff_identity,
                                    label: `${s.institution_code} · ${s.file_number}`,
                                })),
                            ]}
                        />
                    </div>
                )}
            </div>
            {loading && <LoadingSpinner label="Loading eligibility history…" />}
            {error && <ErrorState error={error} onRetry={reload} title="Could not load eligibility history" />}
            {data && data.length > 0 && (
                <DataTable
                    caption="Eligibility decisions"
                    rowKey={(d) => d.id}
                    rows={data}
                    columns={[
                        { key: 'decision', header: 'Decision', render: (d) => <StatusBadge status={d.decision} /> },
                        { key: 'source', header: 'Source', render: (d) => labelFor(ELIGIBILITY_SOURCE, d.source) },
                        { key: 'reason', header: 'Reason', render: (d) => d.reason || '—' },
                        { key: 'by', header: 'By', render: (d) => d.evaluated_by_username || 'System' },
                        { key: 'at', header: 'When', render: (d) => formatDateTime(d.evaluated_at) },
                    ]}
                />
            )}
            {data && data.length === 0 && <p className="card-note">No eligibility decisions have been recorded.</p>}

            {overrideKey && (
                <OverrideModal
                    key={overrideKey}
                    slug={slug}
                    registration={registration}
                    onClose={() => setOverrideKey(null)}
                    onDone={() => {
                        setOverrideKey(null);
                        reload();
                        onChanged();
                    }}
                />
            )}
        </section>
    );
}

function ApprovalHistoryCard({ slug, registrationId }) {
    const request = useCallback(() => listApprovalHistory(slug, registrationId), [slug, registrationId]);
    const { loading, data, error, reload } = useApi(request);
    return (
        <section className="cbt-card">
            <div className="cbt-card__header">
                <h2 className="cbt-card__title">Approval history</h2>
            </div>
            {loading && <LoadingSpinner label="Loading approval history…" />}
            {error && <ErrorState error={error} onRetry={reload} title="Could not load approval history" />}
            {data && data.length === 0 && <EmptyState title="No decisions yet" message="This registration has not been reviewed." />}
            {data && data.length > 0 && (
                <DataTable
                    caption="Approval history"
                    rowKey={(h) => h.id}
                    rows={data}
                    columns={[
                        { key: 'action', header: 'Action', render: (h) => <StatusBadge status={h.action} label={labelFor(APPROVAL_ACTION, h.action)} /> },
                        { key: 'reason', header: 'Reason', render: (h) => h.reason || '—' },
                        { key: 'by', header: 'By', render: (h) => h.performed_by_username || '—' },
                        { key: 'at', header: 'When', render: (h) => formatDateTime(h.performed_at) },
                    ]}
                />
            )}
        </section>
    );
}

function RegistrationDetail({ slug, id }) {
    const request = useCallback(() => getRegistration(slug, id), [slug, id]);
    const { loading, data: registration, error, reload, setData } = useApi(request);
    const [review, setReview] = useState(null); // { action, key }
    const [historyVersion, setHistoryVersion] = useState(0);

    if (loading) return <LoadingSpinner label="Loading registration…" />;
    if (error) return <ErrorState error={error} onRetry={reload} title="Could not load the registration" />;

    const candidate = registration.candidate;
    const pending = registration.status === 'PENDING_REVIEW';
    const refreshRegistration = () => getRegistration(slug, id).then(setData).catch(() => {});

    return (
        <>
            <PageHeader
                title={candidateName(candidate)}
                subtitle={`Registration for ${registration.examination_title} (${registration.examination_year})`}
                actions={
                    pending && (
                        <>
                            <button
                                type="button"
                                className="btn btn-success"
                                onClick={() => setReview({ action: 'APPROVED', key: `a-${Date.now()}` })}
                            >
                                <FiCheck aria-hidden="true" className="me-2" />
                                Approve
                            </button>
                            <button
                                type="button"
                                className="btn btn-outline-danger"
                                onClick={() => setReview({ action: 'REJECTED', key: `r-${Date.now()}` })}
                            >
                                <FiX aria-hidden="true" className="me-2" />
                                Reject
                            </button>
                        </>
                    )
                }
            />

            <section className="cbt-card mb-4">
                <div className="cbt-card__header">
                    <h2 className="cbt-card__title">Registration</h2>
                    <StatusBadge status={registration.status} />
                </div>
                <div className="cbt-card__body">
                    <dl className="detail-list">
                        <div>
                            <dt>Candidate</dt>
                            <dd>
                                <Link to={routePaths.admin.candidateDetail(candidate.id)}>{candidateName(candidate)}</Link>
                            </dd>
                        </div>
                        <div>
                            <dt>Examination</dt>
                            <dd>
                                <Link to={routePaths.admin.examinationDetail(registration.examination)}>
                                    {registration.examination_title} ({registration.examination_year})
                                </Link>
                            </dd>
                        </div>
                        <div>
                            <dt>Source</dt>
                            <dd>{labelFor(REGISTRATION_SOURCE, registration.source)}</dd>
                        </div>
                        <div>
                            <dt>Registered</dt>
                            <dd>{formatDateTime(registration.registered_at)}</dd>
                        </div>
                        <div>
                            <dt>Reviewed</dt>
                            <dd>{registration.reviewed_at ? formatDateTime(registration.reviewed_at) : 'Not reviewed'}</dd>
                        </div>
                        <div className="detail-list__wide">
                            <dt>Review note</dt>
                            <dd className="detail-list__prose">{registration.review_note || '—'}</dd>
                        </div>
                    </dl>
                </div>
                <p className="card-note">
                    Approval and eligibility are separate. A candidate can start the examination only when the backend
                    confirms both, while the examination is open.{' '}
                    <Link to={`${routePaths.admin.attempts}?examination=${registration.examination}`}>View attempts</Link>
                </p>
            </section>

            <EligibilityCard slug={slug} registration={registration} onChanged={refreshRegistration} />
            {/* Remounts (refetches) after each review. */}
            <ApprovalHistoryCard key={historyVersion} slug={slug} registrationId={registration.id} />

            {review && (
                <ReviewModal
                    key={review.key}
                    slug={slug}
                    registration={registration}
                    action={review.action}
                    onClose={() => setReview(null)}
                    onDone={() => {
                        setReview(null);
                        refreshRegistration();
                        setHistoryVersion((v) => v + 1);
                    }}
                />
            )}
        </>
    );
}

function RegistrationDetailPage() {
    const { id } = useParams();
    const selection = useSelectedInstitution();
    return (
        <>
            <Breadcrumbs
                items={[
                    { label: 'Home', to: routePaths.admin.root },
                    { label: 'Candidates', to: routePaths.admin.candidates },
                    { label: 'Registrations', to: routePaths.admin.registrations },
                    { label: 'Registration' },
                ]}
            />
            <InstitutionGate selection={selection} loadingLabel="Loading registration…">
                {(slug) => <RegistrationDetail key={slug} slug={slug} id={id} />}
            </InstitutionGate>
        </>
    );
}

export default RegistrationDetailPage;
