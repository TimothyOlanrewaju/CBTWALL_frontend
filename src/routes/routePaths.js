const routePaths = {
    public: {
        home: '/',
    },

    auth: {
        login: '/login',
    },

    account: {
        changePassword: '/account/password',
        noAccess: '/account/no-access',
    },

    admin: {
        root: '/admin',
        examinations: '/admin/examinations',
        examinationCreate: '/admin/examinations/create',
        examinationDetail: (id = ':id') => `/admin/examinations/${id}`,
        examinationEdit: (id = ':id') => `/admin/examinations/${id}/edit`,
        eligibilityList: (id = ':examId') => `/admin/examinations/${id}/eligibility-list`,
        questions: '/admin/questions',
        questionCreate: '/admin/questions/create',
        questionsByExam: (id = ':examId') => `/admin/questions/examinations/${id}`,
        questionsUnassigned: '/admin/questions/unassigned',
        questionDetail: (id = ':id') => `/admin/questions/${id}`,
        questionEdit: (id = ':id') => `/admin/questions/${id}/edit`,
        candidates: '/admin/candidates',
        candidateDetail: (id = ':id') => `/admin/candidates/${id}`,
        externalCandidateCreate: '/admin/candidates/external/new',
        notices: '/admin/notices',
        roleSuspensions: '/admin/role-suspensions',
        registrations: '/admin/candidates/registrations',
        registrationCreate: '/admin/candidates/registrations/create',
        registrationDetail: (id = ':id') => `/admin/candidates/registrations/${id}`,
        attempts: '/admin/attempts',
        attemptDetail: (id = ':id') => `/admin/attempts/${id}`,
        results: '/admin/results',
    },

    candidate: {
        root: '/candidate',
        dashboard: '/candidate/dashboard',
        noticeBoard: '/candidate/notice-board',
        publishedList: (listId = ':listId') => `/candidate/notice-board/lists/${listId}`,
        instructions: (registrationId = ':registrationId') => `/candidate/examinations/${registrationId}/instructions`,
        attempt: (attemptId = ':attemptId') => `/candidate/attempts/${attemptId}`,
    },
};

export default routePaths;
