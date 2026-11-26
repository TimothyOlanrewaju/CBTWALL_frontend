import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiSearch, FiUserCheck } from 'react-icons/fi';

import { normalizeError } from '../../api/client';
import { lookupStaff } from '../../api/candidates';
import Breadcrumbs from '../../components/Breadcrumbs';
import DataTable from '../../components/DataTable';
import EmptyState from '../../components/EmptyState';
import FormErrorAlert from '../../components/FormErrorAlert';
import FormField from '../../components/FormField';
import InstitutionGate from '../../components/InstitutionGate';
import InstitutionSelect from '../../components/InstitutionSelect';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import { REGISTRATION_STATUS } from '../../constants/candidates';
import { labelFor } from '../../constants/examinations';
import useSelectedInstitution from '../../hooks/useSelectedInstitution';
import routePaths from '../../routes/routePaths';
import { formatDate, formatDateTime } from '../../utils/format';
import CandidatesTabs from './CandidatesTabs';

function StaffLookup({ slug }) {
    const [fileNumber, setFileNumber] = useState('');
    const [fieldError, setFieldError] = useState('');
    const [formError, setFormError] = useState(null);
    const [searching, setSearching] = useState(false);
    const [result, setResult] = useState(null);

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (searching) return;
        if (!fileNumber.trim()) {
            setFieldError('Enter a file number.');
            return;
        }
        setSearching(true);
        setFormError(null);
        try {
            setResult(await lookupStaff(slug, fileNumber.trim()));
        } catch (err) {
            const normalized = normalizeError(err);
            setResult(null);
            setFormError({
                message:
                    normalized.status === 404
                        ? 'No staff member with that file number was found in StaffWall.'
                        : normalized.message,
            });
        } finally {
            setSearching(false);
        }
    };

    const staff = result?.staff;

    return (
        <>
            <section className="cbt-card mb-4">
                <div className="cbt-card__body">
                    <form noValidate onSubmit={handleSubmit} className="staff-lookup-form" aria-busy={searching}>
                        <FormField
                            id="lookup-file-number"
                            label="Staff file number"
                            hint="The full file number (e.g. FMC/KF/3452) or its number part when it is unique."
                            value={fileNumber}
                            error={fieldError}
                            disabled={searching}
                            onChange={(e) => {
                                setFileNumber(e.target.value);
                                setFieldError('');
                            }}
                        />
                        <button type="submit" className="btn btn-primary" disabled={searching}>
                            {searching ? (
                                <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                            ) : (
                                <FiSearch aria-hidden="true" className="me-2" />
                            )}
                            {searching ? 'Checking…' : 'Check eligibility'}
                        </button>
                    </form>
                    <FormErrorAlert message={formError?.message} status={formError?.status} />
                </div>
            </section>

            {!result && !formError && (
                <div className="cbt-card">
                    <EmptyState
                        icon={FiUserCheck}
                        title="Check a staff member"
                        message="See the staff record from StaffWall and whether they can sit each published or open examination. Nothing is recorded."
                    />
                </div>
            )}

            {staff && (
                <>
                    <section className="cbt-card mb-4">
                        <div className="cbt-card__header">
                            <h2 className="cbt-card__title">{staff.full_name || staff.file_number}</h2>
                            <StatusBadge status={`STAFF_${staff.status}`} label={staff.status.charAt(0) + staff.status.slice(1).toLowerCase()} />
                        </div>
                        <div className="cbt-card__body">
                            <dl className="detail-list">
                                <div>
                                    <dt>File number</dt>
                                    <dd>{staff.file_number}</dd>
                                </div>
                                <div>
                                    <dt>Grade level</dt>
                                    <dd>{staff.grade_level ?? 'Not recorded'}</dd>
                                </div>
                                <div>
                                    <dt>Last promotion</dt>
                                    <dd>{staff.last_promotion_date ? formatDate(staff.last_promotion_date) : 'Not recorded'}</dd>
                                </div>
                                <div>
                                    <dt>Denied promotion since</dt>
                                    <dd>{staff.previously_denied ? 'Yes' : 'No'}</dd>
                                </div>
                                <div className="detail-list__wide">
                                    <dt>Can sign in</dt>
                                    <dd>
                                        {result.can_sign_in
                                            ? 'Yes: file number and the staff password.'
                                            : 'No: only active staff can sign in.'}
                                    </dd>
                                </div>
                            </dl>
                            {(staff.grade_level == null || !staff.last_promotion_date) && (
                                <p className="card-note mb-0">
                                    Grade level and last promotion are recorded by Registry in StaffWall. Without them
                                    eligibility cannot be established.
                                </p>
                            )}
                        </div>
                    </section>

                    {result.can_sign_in && (
                        <section className="cbt-card">
                            <div className="cbt-card__header">
                                <h2 className="cbt-card__title">Published and open examinations</h2>
                            </div>
                            {result.examinations.length === 0 ? (
                                <EmptyState
                                    icon={FiUserCheck}
                                    title="No examinations available"
                                    message="No examination for this institution is published or open."
                                />
                            ) : (
                                <DataTable
                                    caption="Eligibility preview"
                                    rowKey={(r) => r.examination}
                                    rows={result.examinations}
                                    columns={[
                                        {
                                            key: 'exam',
                                            header: 'Examination',
                                            render: (r) => (
                                                <div>
                                                    <Link
                                                        to={routePaths.admin.examinationDetail(r.examination)}
                                                        className="title-cell__link"
                                                    >
                                                        {r.examination_title}
                                                    </Link>
                                                    <div className="cell-subtext">
                                                        {r.examination_year}
                                                        {r.scheduled_start ? ` · opens ${formatDateTime(r.scheduled_start)}` : ''}
                                                    </div>
                                                </div>
                                            ),
                                        },
                                        {
                                            key: 'decision',
                                            header: 'Eligibility',
                                            render: (r) => (
                                                <div>
                                                    <StatusBadge status={r.preview_decision} />
                                                    <div className="cell-subtext">{r.preview_reason}</div>
                                                </div>
                                            ),
                                        },
                                        {
                                            key: 'registration',
                                            header: 'Registration',
                                            render: (r) =>
                                                r.registration_id ? (
                                                    <Link to={routePaths.admin.registrationDetail(r.registration_id)}>
                                                        {labelFor(REGISTRATION_STATUS, r.registration_status)}
                                                    </Link>
                                                ) : (
                                                    <span className="cell-subtext">Registered at first sign-in</span>
                                                ),
                                        },
                                    ]}
                                />
                            )}
                        </section>
                    )}
                </>
            )}
        </>
    );
}

function StaffLookupPage() {
    const selection = useSelectedInstitution();
    return (
        <>
            <Breadcrumbs
                items={[
                    { label: 'Dashboard', to: routePaths.admin.dashboard },
                    { label: 'Candidates', to: routePaths.admin.candidates },
                    { label: 'Staff eligibility lookup' },
                ]}
            />
            <PageHeader
                title="Staff Eligibility Lookup"
                subtitle="Check a staff member’s StaffWall record and eligibility before they sign in."
                actions={<InstitutionSelect selection={selection} />}
            />
            <CandidatesTabs />
            <InstitutionGate selection={selection}>{(slug) => <StaffLookup key={slug} slug={slug} />}</InstitutionGate>
        </>
    );
}

export default StaffLookupPage;
