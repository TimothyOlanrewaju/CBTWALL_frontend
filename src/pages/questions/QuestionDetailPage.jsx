import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';

import { normalizeError } from '../../api/client';
import { deleteQuestion, getQuestion, listPartQuestions } from '../../api/questions';
import ActiveBadge from '../../components/ActiveBadge';
import AssignmentChips from '../../components/AssignmentChips';
import Breadcrumbs from '../../components/Breadcrumbs';
import ConfirmDialog from '../../components/ConfirmDialog';
import ErrorState from '../../components/ErrorState';
import LoadingSpinner from '../../components/LoadingSpinner';
import PageHeader from '../../components/PageHeader';
import useToast from '../../components/toast/useToast';
import { labelFor } from '../../constants/examinations';
import { DIFFICULTY, QUESTION_TYPE } from '../../constants/questions';
import useApi from '../../hooks/useApi';
import useExaminationParts from '../../hooks/useExaminationParts';
import withInstitution from '../../components/withInstitution';
import routePaths from '../../routes/routePaths';
import { formatDateTime } from '../../utils/format';
import AssignmentsCard from './AssignmentsCard';
import OptionsCard from './OptionsCard';

import './questions.css';

function QuestionDetailPage({ slug }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const toast = useToast();
    const { loading, data: question, error, reload } = useApi(useCallback(() => getQuestion(slug, id), [slug, id]));
    const examParts = useExaminationParts(slug);
    const assignmentsApi = useApi(useCallback(() => listPartQuestions(slug, { question: id }), [slug, id]));
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const handleDelete = async () => {
        setDeleting(true);
        try {
            await deleteQuestion(slug, question.id);
            toast.success(`Question #${question.id} was deleted.`);
            navigate(routePaths.admin.questions);
        } catch (err) {
            toast.error(normalizeError(err).message);
            setDeleting(false);
            setConfirmDelete(false);
        }
    };

    return (
        <>
            <Breadcrumbs
                items={[
                    { label: 'Home', to: routePaths.admin.root },
                    { label: 'Question Bank', to: routePaths.admin.questions },
                    { label: question ? `Question #${question.id}` : 'Details' },
                ]}
            />
            {loading && (
                <div className="cbt-card">
                    <LoadingSpinner label="Loading question…" />
                </div>
            )}
            {error && (
                <div className="cbt-card">
                    <ErrorState error={error} onRetry={reload} title="Could not load the question" />
                </div>
            )}
            {question && (
                <>
                    <PageHeader
                        title={`Question #${question.id}`}
                        subtitle={labelFor(QUESTION_TYPE, question.question_type)}
                        actions={
                            <>
                                <Link to={routePaths.admin.questionEdit(question.id)} className="btn btn-primary">
                                    <FiEdit2 aria-hidden="true" className="me-2" />
                                    Edit question
                                </Link>
                                <button
                                    type="button"
                                    className="btn btn-outline-danger"
                                    onClick={() => setConfirmDelete(true)}
                                >
                                    <FiTrash2 aria-hidden="true" className="me-2" />
                                    Delete
                                </button>
                            </>
                        }
                    />

                    <section className="cbt-card mb-4">
                        <div className="cbt-card__header">
                            <h2 className="cbt-card__title">Question</h2>
                            <ActiveBadge active={question.is_active} />
                        </div>
                        <div className="cbt-card__body">
                            <p className="question-text mb-3">{question.text}</p>
                            <div className="mb-4 d-flex flex-wrap align-items-center gap-2">
                                <span className="fw-semibold">Used in:</span>
                                {assignmentsApi.loading ? (
                                    <span className="cell-subtext">Loading…</span>
                                ) : (
                                    <AssignmentChips
                                        assignments={assignmentsApi.data ?? []}
                                        partsById={examParts.partsById}
                                        emptyLabel="Not assigned to any examination yet"
                                    />
                                )}
                            </div>
                            <dl className="detail-list">
                                <div>
                                    <dt>Difficulty</dt>
                                    <dd>{question.difficulty ? labelFor(DIFFICULTY, question.difficulty) : 'Not set'}</dd>
                                </div>
                                <div>
                                    <dt>Default marks</dt>
                                    <dd>{question.default_marks}</dd>
                                </div>
                                <div>
                                    <dt>Created</dt>
                                    <dd>{formatDateTime(question.created_at)}</dd>
                                </div>
                                <div>
                                    <dt>Last updated</dt>
                                    <dd>{formatDateTime(question.updated_at)}</dd>
                                </div>
                                <div className="detail-list__wide">
                                    <dt>Explanation</dt>
                                    <dd className="detail-list__prose">{question.explanation || 'No explanation provided.'}</dd>
                                </div>
                            </dl>
                        </div>
                    </section>

                    <OptionsCard slug={slug} question={question} onChanged={reload} />
                    <AssignmentsCard slug={slug} question={question} examParts={examParts} assignmentsApi={assignmentsApi} />

                    <ConfirmDialog
                        open={confirmDelete}
                        title="Delete question?"
                        message={
                            <p className="mb-0">
                                Question <strong>#{question.id}</strong> and its options will be permanently deleted.
                                Questions that are assigned to a part or were used in an attempt cannot be deleted.
                            </p>
                        }
                        confirmLabel="Delete question"
                        busy={deleting}
                        onConfirm={handleDelete}
                        onCancel={() => !deleting && setConfirmDelete(false)}
                    />
                </>
            )}
        </>
    );
}

export default withInstitution(QuestionDetailPage, 'Loading question…');
