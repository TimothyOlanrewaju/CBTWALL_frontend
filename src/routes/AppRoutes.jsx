import { Navigate, Route, Routes } from 'react-router-dom';
import { FiLock } from 'react-icons/fi';

import { can } from '../auth/access';
import RequireAuth from '../auth/RequireAuth';
import useAuth from '../auth/useAuth';
import EmptyState from '../components/EmptyState';
import useSelectedInstitution from '../hooks/useSelectedInstitution';
import AdminLayout from '../layouts/AdminLayout';
import { firstAdminPath } from '../layouts/adminNavigation';
import CandidateLayout from '../layouts/CandidateLayout';
import PublicLayout from '../layouts/PublicLayout';
import AttemptDetailPage from '../pages/attempts/AttemptDetailPage';
import AttemptListPage from '../pages/attempts/AttemptListPage';
import ChangePasswordPage from '../pages/auth/ChangePasswordPage';
import LoginPage from '../pages/auth/LoginPage';
import NoAccessPage from '../pages/auth/NoAccessPage';
import CandidateDashboardPage from '../pages/candidate/CandidateDashboardPage';
import ExamInstructionsPage from '../pages/candidate/ExamInstructionsPage';
import { NoticeBoardPage, PublishedListPage } from '../pages/candidate/NoticeBoardPage';
import CandidateDetailPage from '../pages/candidates/CandidateDetailPage';
import CandidateListPage from '../pages/candidates/CandidateListPage';
import RegistrationCreatePage from '../pages/candidates/RegistrationCreatePage';
import RegistrationDetailPage from '../pages/candidates/RegistrationDetailPage';
import RegistrationListPage from '../pages/candidates/RegistrationListPage';
import ExternalCandidateCreatePage from '../pages/candidates/ExternalCandidateCreatePage';
import ExamPage from '../pages/exam/ExamPage';
import ExaminationCreatePage from '../pages/examinations/ExaminationCreatePage';
import ExaminationDetailPage from '../pages/examinations/ExaminationDetailPage';
import ExaminationEditPage from '../pages/examinations/ExaminationEditPage';
import EligibilityListPage from '../pages/examinations/EligibilityListPage';
import ExaminationListPage from '../pages/examinations/ExaminationListPage';
import NoticesPage from '../pages/examinations/NoticesPage';
import HomePage from '../pages/public/HomePage';
import QuestionCreatePage from '../pages/questions/QuestionCreatePage';
import QuestionDetailPage from '../pages/questions/QuestionDetailPage';
import QuestionEditPage from '../pages/questions/QuestionEditPage';
import ExamQuestionsPage from '../pages/questions/ExamQuestionsPage';
import QuestionListPage from '../pages/questions/QuestionListPage';
import ResultListPage from '../pages/results/ResultListPage';
import RoleSuspensionsPage from '../pages/roles/RoleSuspensionsPage';

import routePaths from './routePaths';

const admin = routePaths.admin;

/** /admin: open the first section this user may use in the selected institution. */
function AdminHome() {
    const { user } = useAuth();
    const { slug } = useSelectedInstitution();
    const target = firstAdminPath((permission) => can(user, slug, permission));
    if (target) return <Navigate to={target} replace />;
    return (
        <EmptyState
            icon={FiLock}
            title="No sections available"
            message="Your role in this institution does not open any admin section yet. Ask your Institution Administrator."
        />
    );
}

function AppRoutes() {
    return (
        <Routes>
            <Route
                path={routePaths.public.home}
                element={
                    <PublicLayout>
                        <HomePage />
                    </PublicLayout>
                }
            />
            <Route path={routePaths.auth.login} element={<LoginPage />} />

            {/* Account pages: any signed-in user */}
            <Route
                path={routePaths.account.changePassword}
                element={
                    <RequireAuth area="any">
                        <ChangePasswordPage />
                    </RequireAuth>
                }
            />
            <Route
                path={routePaths.account.noAccess}
                element={
                    <RequireAuth area="any">
                        <NoAccessPage />
                    </RequireAuth>
                }
            />

            {/* Admin layout: officers and administrators only */}
            <Route
                path={admin.root}
                element={
                    <RequireAuth area="admin">
                        <AdminLayout />
                    </RequireAuth>
                }
            >
                <Route index element={<AdminHome />} />
                <Route path={admin.examinations} element={<ExaminationListPage />} />
                <Route path={admin.examinationCreate} element={<ExaminationCreatePage />} />
                <Route path={admin.examinationDetail()} element={<ExaminationDetailPage />} />
                <Route path={admin.examinationEdit()} element={<ExaminationEditPage />} />
                <Route path={admin.eligibilityList()} element={<EligibilityListPage />} />
                <Route path={admin.notices} element={<NoticesPage />} />

                <Route path={admin.questions} element={<QuestionListPage />} />
                <Route path={admin.questionsByExam()} element={<ExamQuestionsPage />} />
                <Route path={admin.questionsUnassigned} element={<ExamQuestionsPage unassigned />} />
                <Route path={admin.questionCreate} element={<QuestionCreatePage />} />
                <Route path={admin.questionDetail()} element={<QuestionDetailPage />} />
                <Route path={admin.questionEdit()} element={<QuestionEditPage />} />

                <Route path={admin.candidates} element={<CandidateListPage />} />
                <Route path={admin.registrations} element={<RegistrationListPage />} />
                <Route path={admin.registrationCreate} element={<RegistrationCreatePage />} />
                <Route path={admin.registrationDetail()} element={<RegistrationDetailPage />} />
                <Route path={admin.externalCandidateCreate} element={<ExternalCandidateCreatePage />} />
                <Route path={admin.candidateDetail()} element={<CandidateDetailPage />} />
                <Route path={admin.results} element={<ResultListPage />} />
                <Route path={admin.roleSuspensions} element={<RoleSuspensionsPage />} />

                <Route path={admin.attempts} element={<AttemptListPage />} />
                <Route path={admin.attemptDetail()} element={<AttemptDetailPage />} />

                <Route path="*" element={<AdminHome />} />
            </Route>

            {/* Candidate layout: candidates (staff or external) outside an active examination */}
            <Route
                path={routePaths.candidate.root}
                element={
                    <RequireAuth area="candidate">
                        <CandidateLayout />
                    </RequireAuth>
                }
            >
                <Route index element={<Navigate to={routePaths.candidate.dashboard} replace />} />
                <Route path={routePaths.candidate.dashboard} element={<CandidateDashboardPage />} />
                <Route path={routePaths.candidate.instructions()} element={<ExamInstructionsPage />} />
                <Route path={routePaths.candidate.noticeBoard} element={<NoticeBoardPage />} />
                <Route path={routePaths.candidate.publishedList()} element={<PublishedListPage />} />
            </Route>

            {/* Exam layout: active examination only (no candidate or admin chrome) */}
            <Route
                path={routePaths.candidate.attempt()}
                element={
                    <RequireAuth area="candidate">
                        <ExamPage />
                    </RequireAuth>
                }
            />

            <Route path="*" element={<Navigate to={routePaths.public.home} replace />} />
        </Routes>
    );
}

export default AppRoutes;
