import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiArrowLeft, FiArrowRight, FiFlag, FiGrid, FiLayers, FiSend, FiWifi, FiWifiOff, FiX } from 'react-icons/fi';

import {
    completePart,
    getAttempt,
    getPart,
    listMyRegistrations,
    saveAnswer,
    startPart,
    submitAttempt,
} from '../../api/attempts';
import { normalizeError } from '../../api/client';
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
import { WARNING_MS, formatRemaining } from './examTime';
import PartSelector from './PartSelector';
import QuestionNavigator from './QuestionNavigator';
import QuestionView from './QuestionView';
import SaveStatus from './SaveStatus';

import './exam.css';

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

function initialStates(answers) {
    const states = {};
    answers.forEach((a) => {
        states[a.question_id] = { server: a.selected_option_id ?? null, pending: null, status: 'idle', message: null };
    });
    return states;
}

function ExamRunner({ attemptId, session, onRetry }) {
    const { slug, sessionKey } = session;
    const toast = useToast();
    const { user } = useAuth();
    const { now, sync } = useServerClock(1000);
    const { online, reconnected } = useOnlineStatus();

    const [phase, setPhase] = useState('loading'); // loading | running | closed | error | finished
    const [fatal, setFatal] = useState(null);
    const [outcome, setOutcome] = useState(null);
    const [attempt, setAttempt] = useState(null);
    const [registration, setRegistration] = useState(null);
    const [part, setPart] = useState(null);
    const [view, setView] = useState('selector'); // selector | part
    const [index, setIndex] = useState(0);
    const [answers, setAnswers] = useState({});
    const [busyPartId, setBusyPartId] = useState(null);
    const [confirm, setConfirm] = useState(null); // 'finishPart' | 'submit'
    const [working, setWorking] = useState(false);
    const [navOpen, setNavOpen] = useState(false);

    const submittingRef = useRef(false);
    const deadlineHandled = useRef({ overall: false, part: null });
    const retryRef = useRef(null);

    // ---------- Server calls ----------

    const fetchAttempt = useCallback(async () => {
        const { data, serverTime } = await getAttempt(slug, attemptId, sessionKey);
        sync(serverTime);
        return data;
    }, [slug, attemptId, sessionKey, sync]);

    const fetchPart = useCallback(
        async (partId) => {
            const { data, serverTime } = await getPart(slug, attemptId, partId, sessionKey);
            sync(serverTime);
            return data;
        },
        [slug, attemptId, sessionKey, sync],
    );

    /** Any failure that means the attempt can no longer be used. */
    const fail = useCallback(
        (err) => {
            const normalized = normalizeError(err);
            if (!err?.response) {
                toast.error(normalized.message);
                return;
            }
            setFatal(normalized);
            setPhase(normalized.status >= 500 ? 'error' : 'closed');
        },
        [toast],
    );

    const refreshAttempt = useCallback(async () => {
        try {
            const data = await fetchAttempt();
            setAttempt(data);
            return data;
        } catch (err) {
            fail(err);
            return null;
        }
    }, [fetchAttempt, fail]);

    const showPart = useCallback((data) => {
        setPart(data);
        setAnswers(initialStates(data.answers));
        const firstUnanswered = data.answers.findIndex((a) => a.selected_option_id == null);
        setIndex(firstUnanswered >= 0 ? firstUnanswered : 0);
        setView('part');
    }, []);

    // ---------- Initial load ----------

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const [data, regs] = await Promise.all([fetchAttempt(), listMyRegistrations()]);
                if (cancelled) return;
                setAttempt(data);
                setRegistration(regs.data.find((r) => r.id === data.registration_id) ?? null);
                const current = data.part_attempts.find((p) => p.status === 'IN_PROGRESS');
                if (current) {
                    const partData = await fetchPart(current.part_id);
                    if (cancelled) return;
                    if (partData.status === 'IN_PROGRESS') showPart(partData);
                }
                setPhase('running');
            } catch (err) {
                if (cancelled) return;
                const normalized = normalizeError(err);
                setFatal(normalized);
                setPhase(err?.response && normalized.status < 500 ? 'closed' : 'error');
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [fetchAttempt, fetchPart, showPart]);

    // ---------- Parts ----------

    const closePartView = useCallback(async () => {
        setPart(null);
        setView('selector');
        setNavOpen(false);
        await refreshAttempt();
    }, [refreshAttempt]);

    /** Re-check the open part with the server (e.g. its time limit passed). */
    const syncPart = useCallback(async () => {
        if (!part) return;
        try {
            const data = await fetchPart(part.part_id);
            if (data.status !== 'IN_PROGRESS') {
                toast.info(`The time for ${data.part_name} has ended. Your saved answers are kept.`);
                await closePartView();
            }
        } catch (err) {
            fail(err);
        }
    }, [part, fetchPart, closePartView, fail, toast]);

    const openPart = async (partAttempt) => {
        setBusyPartId(partAttempt.part_id);
        try {
            if (partAttempt.status === 'NOT_STARTED') {
                const { serverTime } = await startPart(slug, attemptId, partAttempt.part_id, sessionKey);
                sync(serverTime);
            }
            const data = await fetchPart(partAttempt.part_id);
            if (data.status === 'IN_PROGRESS') {
                showPart(data);
                await refreshAttempt();
            } else {
                toast.info(`The time for ${data.part_name} has ended.`);
                await closePartView();
            }
        } catch (err) {
            const normalized = normalizeError(err);
            toast.error(normalized.message);
            if (err?.response) await refreshAttempt();
        } finally {
            setBusyPartId(null);
        }
    };

    const finishPart = async () => {
        if (!part || working) return;
        setWorking(true);
        try {
            await completePart(slug, attemptId, part.part_id, sessionKey);
            toast.success(`${part.part_name} finished.`);
            await closePartView();
        } catch (err) {
            toast.error(normalizeError(err).message);
            if (err?.response) await syncPart();
        } finally {
            setWorking(false);
            setConfirm(null);
        }
    };

    // ---------- Answers ----------

    const selectAnswer = useCallback(
        async (question, optionId) => {
            const qid = question.question_id;
            setAnswers((a) => ({ ...a, [qid]: { ...a[qid], pending: optionId, status: 'saving', message: null } }));
            try {
                const result = await saveAnswer(slug, attemptId, sessionKey, { questionId: qid, optionId });
                setAnswers((a) => ({
                    ...a,
                    [qid]: { server: result.selected_option_id, pending: null, status: 'idle', message: null },
                }));
            } catch (err) {
                if (!err?.response) {
                    // Network problem: keep the choice pending and retry later.
                    setAnswers((a) => ({ ...a, [qid]: { ...a[qid], status: 'failed' } }));
                    return;
                }
                const normalized = normalizeError(err);
                setAnswers((a) => ({
                    ...a,
                    [qid]: { ...a[qid], pending: null, status: 'error', message: normalized.message },
                }));
                toast.error(normalized.message);
                // The part or the attempt may have closed: re-check with the server.
                syncPart();
            }
        },
        [slug, attemptId, sessionKey, toast, syncPart],
    );

    // Retry unsaved answers when the connection returns, and periodically.
    useEffect(() => {
        retryRef.current = () => {
            if (!part) return;
            part.answers.forEach((q) => {
                const state = answers[q.question_id];
                if (state?.status === 'failed' && state.pending != null) selectAnswer(q, state.pending);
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

    const submit = useCallback(
        async (auto = false) => {
            if (submittingRef.current) return;
            submittingRef.current = true;
            setWorking(true);
            try {
                const result = await submitAttempt(slug, attemptId, sessionKey);
                clearExamSession(attemptId);
                setOutcome({ status: result.status, submittedAt: result.submitted_at, auto });
                setPhase('finished');
            } catch (err) {
                const normalized = normalizeError(err);
                if (auto && err?.response) {
                    clearExamSession(attemptId);
                    setOutcome({ auto: true, message: normalized.message });
                    setPhase('finished');
                } else {
                    toast.error(normalized.message);
                    submittingRef.current = false;
                    if (err?.response) await refreshAttempt();
                }
            } finally {
                setWorking(false);
                setConfirm(null);
            }
        },
        [slug, attemptId, sessionKey, toast, refreshAttempt],
    );

    // ---------- Deadlines (server-anchored) ----------

    const overallRemaining = attempt ? Date.parse(attempt.expires_at) - now : null;
    const partRemaining = part?.expires_at ? Date.parse(part.expires_at) - now : null;
    const effectiveRemaining =
        partRemaining != null && overallRemaining != null ? Math.min(partRemaining, overallRemaining) : overallRemaining;

    useEffect(() => {
        if (phase !== 'running' || overallRemaining == null) return undefined;
        let timer;
        if (overallRemaining <= 0 && !deadlineHandled.current.overall) {
            deadlineHandled.current.overall = true;
            // Overall time is up: the backend finalises (and grades) the attempt on submit.
            timer = window.setTimeout(() => submit(true), 0);
        } else if (overallRemaining > 0 && partRemaining != null && partRemaining <= 0 && part) {
            if (deadlineHandled.current.part !== part.id) {
                deadlineHandled.current.part = part.id;
                timer = window.setTimeout(() => syncPart(), 0);
            }
        }
        return () => window.clearTimeout(timer);
    }, [phase, overallRemaining, partRemaining, part, submit, syncPart]);

    // ---------- Derived view data ----------

    const partInfo = useMemo(
        () => new Map((registration?.examination?.parts ?? []).map((p) => [p.id, p])),
        [registration],
    );
    const questions = useMemo(() => part?.answers ?? [], [part]);
    const question = questions[index];
    const states = Object.values(answers);
    const saving = states.some((s) => s.status === 'saving');
    const failed = states.some((s) => s.status === 'failed');
    const unansweredInPart = questions.filter((q) => answers[q.question_id]?.server == null).length;
    const unfinishedParts = (attempt?.part_attempts ?? []).filter((p) => p.status !== 'COMPLETED');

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

    if (phase === 'closed' || phase === 'finished') {
        return (
            <ExamShell>
                <ExamFinished outcome={phase === 'finished' ? outcome : { message: fatal?.message }} />
            </ExamShell>
        );
    }

    const timerLabel = part && partRemaining != null && partRemaining < overallRemaining ? `${part.part_name} time left` : 'Time remaining';
    const lowTimeMessage =
        effectiveRemaining <= 60000
            ? 'Less than one minute remaining.'
            : effectiveRemaining <= WARNING_MS
              ? 'Less than five minutes remaining.'
              : '';

    const navigator =
        view === 'part' && part ? (
            <QuestionNavigator
                questions={questions}
                states={answers}
                currentIndex={index}
                onJump={(i) => {
                    setIndex(i);
                    setNavOpen(false);
                }}
            />
        ) : null;

    return (
        <ExamShell>
            <header className="exam-header">
                <div className="exam-header__id">
                    <h1 className="exam-header__title">{attempt.examination_title}</h1>
                    <p className="exam-header__sub">
                        {user?.display_name || user?.username} · Attempt #{attempt.attempt_number}
                    </p>
                </div>
                <ExamTimer
                    remainingMs={effectiveRemaining}
                    label={timerLabel}
                    secondary={timerLabel !== 'Time remaining' ? `Examination ends in ${formatRemaining(overallRemaining)}` : null}
                />
                <div className="exam-header__actions">
                    <SaveStatus online={online} saving={saving} failed={failed} />
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => setConfirm('submit')}
                        disabled={working}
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

            {view === 'part' && part ? (
                <div className="exam-body">
                    <main className="exam-main">
                        <div className="exam-partbar">
                            <div>
                                <span className="exam-partbar__label">Part</span> <strong>{part.part_name}</strong>
                            </div>
                            <div className="exam-partbar__actions">
                                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setView('selector')}>
                                    <FiLayers aria-hidden="true" className="me-1" />
                                    All parts
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-sm btn-outline-primary"
                                    onClick={() => setConfirm('finishPart')}
                                    disabled={working}
                                >
                                    <FiFlag aria-hidden="true" className="me-1" />
                                    Finish this part
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-sm btn-outline-secondary d-lg-none"
                                    onClick={() => setNavOpen(true)}
                                    aria-expanded={navOpen}
                                    aria-controls="exam-question-sheet"
                                >
                                    <FiGrid aria-hidden="true" className="me-1" />
                                    Questions
                                </button>
                            </div>
                        </div>

                        {question ? (
                            <QuestionView
                                key={question.question_id}
                                question={question}
                                index={index}
                                total={questions.length}
                                partName={part.part_name}
                                state={answers[question.question_id] ?? { server: null, pending: null, status: 'idle' }}
                                onSelect={selectAnswer}
                                disabled={answers[question.question_id]?.status === 'saving'}
                            />
                        ) : (
                            <div className="question-card">This part has no questions.</div>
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
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={() => setIndex((i) => Math.min(questions.length - 1, i + 1))}
                                disabled={index >= questions.length - 1}
                            >
                                Next
                                <FiArrowRight aria-hidden="true" className="ms-2" />
                            </button>
                        </div>
                    </main>

                    <aside className="exam-aside d-none d-lg-block" aria-label="Questions in this part">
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
            ) : (
                <div className="exam-body exam-body--single">
                    <main className="exam-main">
                        <PartSelector
                            parts={attempt.part_attempts}
                            partInfo={partInfo}
                            navigationMode={registration?.examination?.navigation_mode}
                            busyPartId={busyPartId}
                            onOpen={openPart}
                            onSubmit={() => setConfirm('submit')}
                            submitting={working}
                        />
                    </main>
                </div>
            )}

            <ConfirmDialog
                open={confirm === 'finishPart'}
                title={`Finish ${part?.part_name ?? 'this part'}?`}
                message={
                    <>
                        {unansweredInPart > 0 ? (
                            <p>
                                You have <strong>{unansweredInPart}</strong> unanswered question
                                {unansweredInPart === 1 ? '' : 's'} in this part.
                            </p>
                        ) : (
                            <p>All questions in this part have saved answers.</p>
                        )}
                        <p className="mb-0">Once finished, you cannot return to this part.</p>
                    </>
                }
                confirmLabel="Finish part"
                tone="primary"
                busy={working}
                onConfirm={finishPart}
                onCancel={() => !working && setConfirm(null)}
            />

            <ConfirmDialog
                open={confirm === 'submit'}
                title="Submit your examination?"
                message={
                    <>
                        {view === 'part' && unansweredInPart > 0 && (
                            <p>
                                You have <strong>{unansweredInPart}</strong> unanswered question
                                {unansweredInPart === 1 ? '' : 's'} in {part?.part_name}.
                            </p>
                        )}
                        {unfinishedParts.length > 0 && (
                            <p>
                                Parts not yet finished: <strong>{unfinishedParts.map((p) => p.part_name).join(', ')}</strong>.
                                Required parts must be finished before you can submit.
                            </p>
                        )}
                        <p className="mb-0">Submission is final. You will not be able to change your answers afterwards.</p>
                    </>
                }
                confirmLabel="Submit examination"
                tone="primary"
                busy={working}
                onConfirm={() => submit(false)}
                onCancel={() => !working && setConfirm(null)}
            />
        </ExamShell>
    );
}

function ExamPage() {
    const { attemptId } = useParams();
    const session = useMemo(() => readExamSession(attemptId), [attemptId]);
    const [runKey, setRunKey] = useState(0);

    if (!session?.sessionKey) {
        return (
            <ExamShell>
                <div className="exam-finished">
                    <h1 className="exam-finished__title">This attempt can’t be opened here</h1>
                    <p>
                        An examination attempt can only be continued in the browser tab where it was started. If you closed
                        that tab, contact the examination administrator.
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
