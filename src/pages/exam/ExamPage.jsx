import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
    FiAlertTriangle,
    FiArrowLeft,
    FiArrowRight,
    FiGrid,
    FiMaximize,
    FiSend,
    FiShield,
    FiWifi,
    FiWifiOff,
    FiX,
} from 'react-icons/fi';

import {
    flagQuestion,
    getOutcome,
    getPaper,
    recordViolation,
    saveAnswer,
    submitAttempt,
} from '../../api/attempts';
import { normalizeError } from '../../api/client';
import { displayName } from '../../auth/access';
import useAuth from '../../auth/useAuth';
import ConfirmDialog from '../../components/ConfirmDialog';
import ErrorState from '../../components/ErrorState';
import LoadingSpinner from '../../components/LoadingSpinner';
import useToast from '../../components/toast/useToast';
import useServerClock from '../../hooks/useServerClock';
import routePaths from '../../routes/routePaths';
import { clearExamSession, readExamSession } from '../../utils/examSession';
import ExamFinished from './ExamFinished';
import ExamTimer from './ExamTimer';
import { WARNING_MS } from './examTime';
import QuestionNavigator from './QuestionNavigator';
import QuestionView from './QuestionView';
import SaveStatus from './SaveStatus';
import useExamIntegrity, { enterFullscreen, fullscreenSupported, isFullscreen, leaveFullscreen } from './useExamIntegrity';

import './exam.css';

// Codes meaning the attempt has ended on the server (time up, limit reached, submitted).
const ENDED_CODES = new Set(['attempt_expired', 'attempt_not_active']);

const LEAVE_TEXT = {
    tab: 'You switched away from the examination tab.',
    window: 'You left the examination window.',
    fullscreen: 'You left full screen.',
};

function useOnlineStatus() {
    const [online, setOnline] = useState(() => navigator.onLine);
    const [reconnected, setReconnected] = useState(false);

    useEffect(() => {
        let timer;
        const up = () => {
            setOnline(true);
            setReconnected(true);
            window.clearTimeout(timer);
            timer = window.setTimeout(() => setReconnected(false), 5000);
        };
        const down = () => {
            setOnline(false);
            setReconnected(false);
        };
        window.addEventListener('online', up);
        window.addEventListener('offline', down);
        return () => {
            window.removeEventListener('online', up);
            window.removeEventListener('offline', down);
            window.clearTimeout(timer);
        };
    }, []);

    return { online, reconnected };
}

/** Minimal exam layout: no sidebar, no general navigation, no decoration. */
function ExamShell({ children }) {
    return <div className="exam-shell">{children}</div>;
}

/** The paper as one ordered list of questions, plus the part groups for navigation. */
function flatten(paper) {
    const questions = [];
    const groups = [];
    [...paper.parts]
        .sort((a, b) => a.part_order - b.part_order)
        .forEach((part) => {
            const items = [];
            [...part.answers]
                .sort((a, b) => a.order - b.order)
                .forEach((answer) => {
                    const question = { ...answer, partId: part.part_id, partName: part.part_name };
                    items.push({ question, index: questions.length });
                    questions.push(question);
                });
            if (items.length) groups.push({ partId: part.part_id, partName: part.part_name, items });
        });
    return { questions, groups };
}

function initialStates(questions) {
    const states = {};
    questions.forEach((q) => {
        states[q.question_id] = {
            server: q.selected_option_id ?? null,
            pending: null,
            status: 'idle',
            message: null,
            flagged: Boolean(q.is_flagged),
            flagBusy: false,
        };
    });
    return states;
}

/** Blocking overlay: full screen needed, or a violation warning. */
function Overlay({ icon: Icon, tone = 'warn', title, children, action }) {
    return (
        <div className="exam-overlay" role="alertdialog" aria-modal="true" aria-labelledby="exam-overlay-title">
            <div className={`exam-overlay__panel exam-overlay__panel--${tone}`}>
                <Icon aria-hidden="true" className="exam-overlay__icon" />
                <h2 id="exam-overlay-title" className="exam-overlay__title">
                    {title}
                </h2>
                {children}
                <div className="mt-3">{action}</div>
            </div>
        </div>
    );
}

function ExamRunner({ attemptId, session, onRetry }) {
    const { slug, sessionKey } = session;
    const toast = useToast();
    const { user } = useAuth();
    const { now, sync } = useServerClock(1000);
    const { online, reconnected } = useOnlineStatus();

    const [phase, setPhase] = useState('loading'); // loading | gate | running | finished | closed | error
    const [fatal, setFatal] = useState(null);
    const [outcome, setOutcome] = useState(null);
    const [meta, setMeta] = useState(null); // { examination_title, expires_at, attempt_number }
    const [questions, setQuestions] = useState([]);
    const [groups, setGroups] = useState([]);
    const [index, setIndex] = useState(0);
    const [answers, setAnswers] = useState({});
    const [violations, setViolations] = useState({ count: 0, limit: 3 });
    const [warning, setWarning] = useState(null); // { reason, pending, failed }
    const [confirmSubmit, setConfirmSubmit] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [navOpen, setNavOpen] = useState(false);

    const endingRef = useRef(false);
    const pendingViolations = useRef(0);
    const retryRef = useRef(null);

    // ---------- Ending ----------

    const finish = useCallback(
        (result) => {
            endingRef.current = true;
            clearExamSession(attemptId);
            leaveFullscreen();
            setWarning(null);
            setConfirmSubmit(false);
            setOutcome(result);
            setPhase('finished');
        },
        [attemptId],
    );

    /** The server says the attempt has ended: fetch how it ended (grading it if time ran out). */
    const endFromServer = useCallback(async () => {
        if (endingRef.current) return;
        endingRef.current = true;
        try {
            finish(await getOutcome(slug, attemptId));
        } catch (err) {
            clearExamSession(attemptId);
            leaveFullscreen();
            setFatal(normalizeError(err));
            setPhase('closed');
        }
    }, [slug, attemptId, finish]);

    /** Handle errors that mean the attempt cannot continue here. True if handled. */
    const handleServerError = useCallback(
        (err) => {
            const normalized = normalizeError(err);
            if (ENDED_CODES.has(normalized.code)) {
                endFromServer();
                return true;
            }
            if (normalized.code === 'invalid_session') {
                endingRef.current = true;
                clearExamSession(attemptId);
                leaveFullscreen();
                setFatal({
                    message:
                        'This examination was continued in another window or tab. It can be open in only one place at a time.',
                });
                setPhase('closed');
                return true;
            }
            return false;
        },
        [attemptId, endFromServer],
    );

    // ---------- Initial load ----------

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const { data, serverTime } = await getPaper(slug, attemptId, sessionKey);
                if (cancelled) return;
                sync(serverTime);
                const { questions: list, groups: grouped } = flatten(data);
                setMeta({
                    examination_title: data.examination_title,
                    expires_at: data.expires_at,
                    attempt_number: data.attempt_number,
                });
                setQuestions(list);
                setGroups(grouped);
                setAnswers(initialStates(list));
                setViolations({ count: data.violation_count, limit: data.max_violations });
                const firstUnanswered = list.findIndex((q) => q.selected_option_id == null);
                setIndex(firstUnanswered >= 0 ? firstUnanswered : 0);
                setPhase(fullscreenSupported() && !isFullscreen() ? 'gate' : 'running');
            } catch (err) {
                if (cancelled || handleServerError(err)) return;
                const normalized = normalizeError(err);
                setFatal(normalized);
                setPhase(err?.response && normalized.status < 500 ? 'closed' : 'error');
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [slug, attemptId, sessionKey, sync, handleServerError]);

    // ---------- Violations: leaving the exam window ----------

    const sendViolation = useCallback(async () => {
        try {
            const result = await recordViolation(slug, attemptId, sessionKey);
            if (result.ended) {
                finish(result.outcome);
                return true;
            }
            setViolations({ count: result.violation_count, limit: result.max_violations });
            return true;
        } catch (err) {
            if (handleServerError(err)) return true;
            return false;
        }
    }, [slug, attemptId, sessionKey, finish, handleServerError]);

    const onLeave = useCallback(
        async (reason) => {
            if (endingRef.current) return;
            // Warn at once; the server decides the count and whether the exam ends.
            setWarning({ reason, pending: true, failed: false });
            const recorded = await sendViolation();
            if (endingRef.current) return;
            if (!recorded) pendingViolations.current += 1;
            setWarning((w) => (w ? { ...w, pending: false, failed: !recorded } : w));
        },
        [sendViolation],
    );

    const armed = phase === 'running' && !submitting;
    const { needsFullscreen } = useExamIntegrity({ armed, onLeave });

    // Violations that could not be sent (offline) are sent when the connection returns.
    useEffect(() => {
        const flush = async () => {
            while (pendingViolations.current > 0 && !endingRef.current) {
                const recorded = await sendViolation();
                if (!recorded) return;
                pendingViolations.current -= 1;
            }
        };
        window.addEventListener('online', flush);
        const id = window.setInterval(flush, 15000);
        return () => {
            window.removeEventListener('online', flush);
            window.clearInterval(id);
        };
    }, [sendViolation]);

    const returnToExam = async () => {
        await enterFullscreen();
        setWarning(null);
    };

    // ---------- Answers ----------

    const saveTo = useCallback(
        async (question, optionId) => {
            const qid = question.question_id;
            setAnswers((a) => ({
                ...a,
                [qid]: { ...a[qid], pending: optionId ?? 'clear', status: 'saving', message: null },
            }));
            try {
                const result = await saveAnswer(slug, attemptId, sessionKey, { questionId: qid, optionId });
                setAnswers((a) => ({
                    ...a,
                    [qid]: { ...a[qid], server: result.selected_option_id ?? null, pending: null, status: 'idle', message: null },
                }));
            } catch (err) {
                if (!err?.response) {
                    // Network problem: keep the choice pending and retry later.
                    setAnswers((a) => ({ ...a, [qid]: { ...a[qid], status: 'failed' } }));
                    return;
                }
                if (handleServerError(err)) return;
                const normalized = normalizeError(err);
                setAnswers((a) => ({
                    ...a,
                    [qid]: { ...a[qid], pending: null, status: 'error', message: normalized.message },
                }));
            }
        },
        [slug, attemptId, sessionKey, handleServerError],
    );

    const selectAnswer = useCallback((question, optionId) => saveTo(question, optionId), [saveTo]);
    const clearAnswer = useCallback((question) => saveTo(question, null), [saveTo]);

    const toggleFlag = useCallback(
        async (question) => {
            const qid = question.question_id;
            const flagged = !answers[qid]?.flagged;
            setAnswers((a) => ({ ...a, [qid]: { ...a[qid], flagBusy: true } }));
            try {
                const result = await flagQuestion(slug, attemptId, sessionKey, { questionId: qid, flagged });
                setAnswers((a) => ({ ...a, [qid]: { ...a[qid], flagged: result.is_flagged, flagBusy: false } }));
            } catch (err) {
                setAnswers((a) => ({ ...a, [qid]: { ...a[qid], flagBusy: false } }));
                if (!handleServerError(err)) toast.error(normalizeError(err).message);
            }
        },
        [answers, slug, attemptId, sessionKey, handleServerError, toast],
    );

    // Retry unsaved answers when the connection returns, and periodically.
    useEffect(() => {
        retryRef.current = () => {
            questions.forEach((q) => {
                const state = answers[q.question_id];
                if (state?.status === 'failed' && state.pending != null) {
                    saveTo(q, state.pending === 'clear' ? null : state.pending);
                }
            });
        };
    });

    useEffect(() => {
        const retry = () => retryRef.current?.();
        window.addEventListener('online', retry);
        const id = window.setInterval(retry, 15000);
        return () => {
            window.removeEventListener('online', retry);
            window.clearInterval(id);
        };
    }, []);

    // ---------- Submission ----------

    const submit = async () => {
        if (submitting) return;
        setSubmitting(true);
        try {
            finish(await submitAttempt(slug, attemptId, sessionKey));
        } catch (err) {
            if (!handleServerError(err)) {
                toast.error(normalizeError(err).message);
                setSubmitting(false);
                setConfirmSubmit(false);
            }
        }
    };

    // ---------- Time (server-anchored) ----------

    const remaining = meta ? Date.parse(meta.expires_at) - now : null;

    useEffect(() => {
        if ((phase === 'running' || phase === 'gate') && remaining != null && remaining <= 0) {
            // Time is up: the server grades the saved answers; show how it ended.
            const timer = window.setTimeout(() => endFromServer(), 0);
            return () => window.clearTimeout(timer);
        }
        return undefined;
    }, [phase, remaining, endFromServer]);

    // ---------- Derived view data ----------

    const question = questions[index];
    const states = Object.values(answers);
    const saving = states.some((s) => s.status === 'saving');
    const failed = states.some((s) => s.status === 'failed');
    const unanswered = questions.filter((q) => answers[q.question_id]?.server == null).length;
    const flaggedCount = states.filter((s) => s.flagged).length;
    const currentPartId = question?.partId;
    const lowTimeMessage =
        remaining != null && remaining <= 60000
            ? 'Less than one minute remaining.'
            : remaining != null && remaining <= WARNING_MS
              ? 'Less than five minutes remaining.'
              : '';

    const partProgress = useMemo(
        () =>
            groups.map((g) => ({
                ...g,
                answered: g.items.filter(({ question: q }) => answers[q.question_id]?.server != null).length,
            })),
        [groups, answers],
    );

    // ---------- Render ----------

    if (phase === 'loading') {
        return (
            <ExamShell>
                <LoadingSpinner label="Loading your examination…" />
            </ExamShell>
        );
    }

    if (phase === 'error') {
        return (
            <ExamShell>
                <ErrorState error={fatal} onRetry={onRetry} title="The examination could not be loaded" />
            </ExamShell>
        );
    }

    if (phase === 'finished') {
        return (
            <ExamShell>
                <ExamFinished outcome={outcome} />
            </ExamShell>
        );
    }

    if (phase === 'closed') {
        return (
            <ExamShell>
                <ExamFinished outcome={{ message: fatal?.message }} />
            </ExamShell>
        );
    }

    const navigator = (
        <QuestionNavigator
            groups={groups}
            states={answers}
            currentIndex={index}
            onJump={(i) => {
                setIndex(i);
                setNavOpen(false);
            }}
        />
    );

    const remainingViolations = Math.max(violations.limit - violations.count, 0);

    return (
        <ExamShell>
            <header className="exam-header">
                <div className="exam-header__id">
                    <h1 className="exam-header__title">{meta.examination_title}</h1>
                    <p className="exam-header__sub">
                        {displayName(user)} · Attempt #{meta.attempt_number}
                    </p>
                </div>
                <ExamTimer remainingMs={remaining} label="Time remaining" />
                <div className="exam-header__actions">
                    <span
                        className={`violation-chip${violations.count > 0 ? ' violation-chip--warn' : ''}`}
                        title="Leaving the examination window counts as a violation"
                    >
                        <FiShield aria-hidden="true" />
                        Violations {violations.count} of {violations.limit}
                    </span>
                    <SaveStatus online={online} saving={saving} failed={failed} />
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => setConfirmSubmit(true)}
                        disabled={submitting}
                    >
                        <FiSend aria-hidden="true" className="me-2" />
                        Submit examination
                    </button>
                </div>
            </header>

            <div className="visually-hidden" aria-live="polite">
                {lowTimeMessage}
            </div>

            {!online && (
                <div className="exam-banner exam-banner--offline" role="alert">
                    <FiWifiOff aria-hidden="true" /> You are offline. Answers cannot be saved until the connection returns.
                    The timer keeps running.
                </div>
            )}
            {online && reconnected && (
                <div className="exam-banner exam-banner--online" role="status">
                    <FiWifi aria-hidden="true" /> Connection restored. Unsaved answers are being retried.
                </div>
            )}

            <nav className="exam-parts" aria-label="Examination parts">
                {partProgress.map((g) => (
                    <button
                        key={g.partId}
                        type="button"
                        className={`exam-parts__tab${g.partId === currentPartId ? ' is-active' : ''}`}
                        aria-current={g.partId === currentPartId ? 'true' : undefined}
                        onClick={() => setIndex(g.items[0].index)}
                    >
                        {g.partName}
                        <span className="exam-parts__count">
                            {g.answered}/{g.items.length}
                        </span>
                    </button>
                ))}
                <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary d-lg-none ms-auto"
                    onClick={() => setNavOpen(true)}
                    aria-expanded={navOpen}
                    aria-controls="exam-question-sheet"
                >
                    <FiGrid aria-hidden="true" className="me-1" />
                    Questions
                </button>
            </nav>

            <div className="exam-body">
                <main className="exam-main">
                    {question ? (
                        <QuestionView
                            key={question.question_id}
                            question={question}
                            index={index}
                            total={questions.length}
                            partName={question.partName}
                            state={answers[question.question_id] ?? { server: null, pending: null, status: 'idle' }}
                            onSelect={selectAnswer}
                            onClear={clearAnswer}
                            onToggleFlag={toggleFlag}
                            disabled={answers[question.question_id]?.status === 'saving'}
                        />
                    ) : (
                        <div className="question-card">This examination has no questions.</div>
                    )}

                    <div className="exam-pager">
                        <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={() => setIndex((i) => Math.max(0, i - 1))}
                            disabled={index === 0}
                        >
                            <FiArrowLeft aria-hidden="true" className="me-2" />
                            Previous
                        </button>
                        {index < questions.length - 1 ? (
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={() => setIndex((i) => Math.min(questions.length - 1, i + 1))}
                            >
                                Next
                                <FiArrowRight aria-hidden="true" className="ms-2" />
                            </button>
                        ) : (
                            <button type="button" className="btn btn-primary" onClick={() => setConfirmSubmit(true)}>
                                <FiSend aria-hidden="true" className="me-2" />
                                Review and submit
                            </button>
                        )}
                    </div>
                </main>

                <aside className="exam-aside d-none d-lg-block" aria-label="All questions">
                    {navigator}
                </aside>

                {navOpen && (
                    <div className="exam-sheet d-lg-none" id="exam-question-sheet" role="dialog" aria-modal="true" aria-label="Questions">
                        <div className="exam-sheet__panel">
                            <div className="exam-sheet__head">
                                <strong>Questions</strong>
                                <button
                                    type="button"
                                    className="btn btn-sm btn-icon"
                                    aria-label="Close question list"
                                    onClick={() => setNavOpen(false)}
                                >
                                    <FiX aria-hidden="true" />
                                </button>
                            </div>
                            {navigator}
                        </div>
                    </div>
                )}
            </div>

            <ConfirmDialog
                open={confirmSubmit}
                title="Submit your examination?"
                message={
                    <>
                        {unanswered > 0 ? (
                            <p>
                                You have <strong>{unanswered}</strong> unanswered question{unanswered === 1 ? '' : 's'}.
                                Unanswered questions score nothing.
                            </p>
                        ) : (
                            <p>All questions have saved answers.</p>
                        )}
                        {flaggedCount > 0 && (
                            <p>
                                <strong>{flaggedCount}</strong> question{flaggedCount === 1 ? ' is' : 's are'} flagged for
                                review.
                            </p>
                        )}
                        <p className="mb-0">Submission is final. You will see your score as soon as it is recorded.</p>
                    </>
                }
                confirmLabel="Submit examination"
                tone="primary"
                busy={submitting}
                onConfirm={submit}
                onCancel={() => !submitting && setConfirmSubmit(false)}
            />

            {phase === 'gate' && (
                <Overlay
                    icon={FiMaximize}
                    tone="info"
                    title="This examination runs in full screen"
                    action={
                        <button
                            type="button"
                            className="btn btn-primary"
                            autoFocus
                            onClick={async () => {
                                await enterFullscreen();
                                setPhase('running');
                            }}
                        >
                            <FiMaximize aria-hidden="true" className="me-2" />
                            Enter full screen and begin
                        </button>
                    }
                >
                    <p>
                        Stay in full screen until you submit. Switching tab or window, minimising or leaving full screen is
                        a violation. On violation {violations.limit} your examination ends and the answers you have saved
                        are graded.
                    </p>
                    {violations.count > 0 && (
                        <p>
                            <strong>
                                Violations so far: {violations.count} of {violations.limit}.
                            </strong>
                        </p>
                    )}
                </Overlay>
            )}

            {phase === 'running' && warning && (
                <Overlay
                    icon={FiAlertTriangle}
                    tone="danger"
                    title="Stay in the examination"
                    action={
                        <button
                            type="button"
                            className="btn btn-primary"
                            autoFocus
                            onClick={returnToExam}
                            disabled={warning.pending}
                        >
                            {fullscreenSupported() ? 'Return to full screen' : 'Return to the examination'}
                        </button>
                    }
                >
                    <p>{LEAVE_TEXT[warning.reason] ?? LEAVE_TEXT.window} This is not allowed during the examination.</p>
                    {warning.pending ? (
                        <p>Recording the violation…</p>
                    ) : warning.failed ? (
                        <p>
                            The violation could not be recorded because you are offline. It will be recorded when the
                            connection returns.
                        </p>
                    ) : (
                        <p>
                            <strong>
                                Violation {violations.count} of {violations.limit}.
                            </strong>{' '}
                            {remainingViolations === 1
                                ? 'One more and your examination ends at once, and the answers you have saved are graded.'
                                : `${remainingViolations} more and your examination ends, and the answers you have saved are graded.`}
                        </p>
                    )}
                </Overlay>
            )}

            {phase === 'running' && !warning && needsFullscreen && (
                <Overlay
                    icon={FiMaximize}
                    tone="info"
                    title="Return to full screen"
                    action={
                        <button type="button" className="btn btn-primary" autoFocus onClick={() => enterFullscreen()}>
                            <FiMaximize aria-hidden="true" className="me-2" />
                            Return to full screen
                        </button>
                    }
                >
                    <p>The examination continues in full screen.</p>
                </Overlay>
            )}
        </ExamShell>
    );
}

function ExamPage() {
    const { attemptId } = useParams();
    const location = useLocation();
    const session = useMemo(() => readExamSession(attemptId), [attemptId]);
    const [runKey, setRunKey] = useState(0);

    // Resuming found the attempt already ended (time up, or the limit reached).
    if (location.state?.outcome) {
        return (
            <ExamShell>
                <ExamFinished outcome={location.state.outcome} />
            </ExamShell>
        );
    }

    if (!session?.sessionKey) {
        return (
            <ExamShell>
                <div className="exam-finished">
                    <h1 className="exam-finished__title">This examination is not open in this window</h1>
                    <p>
                        An examination stays in the window where it was started or last resumed. To continue here, go back
                        to My examinations and choose <strong>Resume</strong>. Resuming counts as one violation, and the
                        timer has kept running.
                    </p>
                    <Link to={routePaths.candidate.dashboard} className="btn btn-primary">
                        Back to my examinations
                    </Link>
                </div>
            </ExamShell>
        );
    }

    return (
        <ExamRunner
            key={runKey}
            attemptId={Number(attemptId)}
            session={session}
            onRetry={() => setRunKey((k) => k + 1)}
        />
    );
}

export default ExamPage;
