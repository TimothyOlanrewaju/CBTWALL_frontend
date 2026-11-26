import { Navigate, Route, Routes } from 'react-router-dom';

import RequireAuth from '../auth/RequireAuth';
import AdminLayout from '../layouts/AdminLayout';
import CandidateLayout from '../layouts/CandidateLayout';
import PublicLayout from '../layouts/PublicLayout';
import ComingSoonPage from '../pages/admin/ComingSoonPage';
import AttemptDetailPage from '../pages/attempts/AttemptDetailPage';
import AttemptListPage from '../pages/attempts/AttemptListPage';
import LoginPage from '../pages/auth/LoginPage';
import CandidateDashboardPage from '../pages/candidate/CandidateDashboardPage';
import ExamInstructionsPage from '../pages/candidate/ExamInstructionsPage';
import CandidateDetailPage from '../pages/candidates/CandidateDetailPage';
import CandidateListPage from '../pages/candidates/CandidateListPage';
import RegistrationCreatePage from '../pages/candidates/RegistrationCreatePage';
import RegistrationDetailPage from '../pages/candidates/RegistrationDetailPage';
import RegistrationListPage from '../pages/candidates/RegistrationListPage';
import StaffLookupPage from '../pages/candidates/StaffLookupPage';
import ExamPage from '../pages/exam/ExamPage';
import ExaminationCreatePage from '../pages/examinations/ExaminationCreatePage';
import ExaminationDetailPage from '../pages/examinations/ExaminationDetailPage';
import ExaminationEditPage from '../pages/examinations/ExaminationEditPage';
import ExaminationListPage from '../pages/examinations/ExaminationListPage';
import HomePage from '../pages/public/HomePage';
import QuestionCreatePage from '../pages/questions/QuestionCreatePage';
import QuestionDetailPage from '../pages/questions/QuestionDetailPage';
import QuestionEditPage from '../pages/questions/QuestionEditPage';
import QuestionListPage from '../pages/questions/QuestionListPage';
import ResultListPage from '../pages/results/ResultListPage';

import routePaths from './routePaths';

const admin = routePaths.admin;

const comingSoon = [
    ['dashboard', 'Dashboard'],
    ['monitoring', 'Monitoring'],
    ['reports', 'Reports'],
    ['settings', 'Settings'],
    ['profile', 'Profile'],
];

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

            {/* Admin layout: authorised staff only */}
            <Route
                path={admin.root}
                element={
                    <RequireAuth role="staff">
                        <AdminLayout />
                    </RequireAuth>
                }
            >
                <Route index element={<Navigate to={admin.examinations} replace />} />
                <Route path={admin.examinations} element={<ExaminationListPage />} />
                <Route path={admin.examinationCreate} element={<ExaminationCreatePage />} />
                <Route path={admin.examinationDetail()} element={<ExaminationDetailPage />} />
                <Route path={admin.examinationEdit()} element={<ExaminationEditPage />} />

                <Route path={admin.questions} element={<QuestionListPage />} />
                <Route path={admin.questionCreate} element={<QuestionCreatePage />} />
                <Route path={admin.questionDetail()} element={<QuestionDetailPage />} />
                <Route path={admin.questionEdit()} element={<QuestionEditPage />} />

                <Route path={admin.candidates} element={<CandidateListPage />} />
                <Route path={admin.registrations} element={<RegistrationListPage />} />
                <Route path={admin.registrationCreate} element={<RegistrationCreatePage />} />
                <Route path={admin.registrationDetail()} element={<RegistrationDetailPage />} />
                <Route path={admin.staffLookup} element={<StaffLookupPage />} />
                <Route path={admin.candidateDetail()} element={<CandidateDetailPage />} />
                <Route path={admin.results} element={<ResultListPage />} />

                <Route path={admin.attempts} element={<AttemptListPage />} />
                <Route path={admin.attemptDetail()} element={<AttemptDetailPage />} />

                {comingSoon.map(([key, title]) => (
                    <Route key={key} path={admin[key]} element={<ComingSoonPage title={title} />} />
                ))}
            </Route>

            {/* Candidate layout: outside an active examination */}
            <Route
                path={routePaths.candidate.root}
                element={
                    <RequireAuth role="candidate">
                        <CandidateLayout />
                    </RequireAuth>
                }
            >
                <Route index element={<Navigate to={routePaths.candidate.dashboard} replace />} />
                <Route path={routePaths.candidate.dashboard} element={<CandidateDashboardPage />} />
                <Route path={routePaths.candidate.instructions()} element={<ExamInstructionsPage />} />
            </Route>

            {/* Exam layout: active examination only (no candidate or admin chrome) */}
            <Route
                path={routePaths.candidate.attempt()}
                element={
                    <RequireAuth role="candidate">
                        <ExamPage />
                    </RequireAuth>
                }
            />
        </Routes>
    );
}

export default AppRoutes;
