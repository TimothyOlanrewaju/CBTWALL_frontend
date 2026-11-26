const routePaths = {
    public: {
        home: '/',
    },

    auth: {
        login: '/login',
    },

    admin: {
        root: '/admin',
        dashboard: '/admin/dashboard',
        examinations: '/admin/examinations',
        examinationCreate: '/admin/examinations/create',
        examinationDetail: (id = ':id') => `/admin/examinations/${id}`,
        examinationEdit: (id = ':id') => `/admin/examinations/${id}/edit`,
        questions: '/admin/questions',
        questionCreate: '/admin/questions/create',
        questionDetail: (id = ':id') => `/admin/questions/${id}`,
        questionEdit: (id = ':id') => `/admin/questions/${id}/edit`,
        candidates: '/admin/candidates',
        candidateDetail: (id = ':id') => `/admin/candidates/${id}`,
        registrations: '/admin/candidates/registrations',
        registrationCreate: '/admin/candidates/registrations/create',
        registrationDetail: (id = ':id') => `/admin/candidates/registrations/${id}`,
        staffLookup: '/admin/candidates/staff-lookup',
        attempts: '/admin/attempts',
        attemptDetail: (id = ':id') => `/admin/attempts/${id}`,
        monitoring: '/admin/monitoring',
        results: '/admin/results',
        reports: '/admin/reports',
        settings: '/admin/settings',
        profile: '/admin/profile',
    },

    candidate: {
        root: '/candidate',
        dashboard: '/candidate/dashboard',
        instructions: (registrationId = ':registrationId') => `/candidate/examinations/${registrationId}/instructions`,
        attempt: (attemptId = ':attemptId') => `/candidate/attempts/${attemptId}`,
    },
};

export default routePaths;
