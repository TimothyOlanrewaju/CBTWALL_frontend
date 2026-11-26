import routePaths from '../routes/routePaths';

/** Interface a signed-in user belongs to. A UX hint only: the backend enforces access. */
export default function homePathFor(user) {
    if (user?.is_staff) return routePaths.admin.examinations;
    if (user?.candidate) return routePaths.candidate.dashboard;
    return routePaths.public.home;
}
