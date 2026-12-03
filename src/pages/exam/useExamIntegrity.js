import { useCallback, useEffect, useRef, useState } from 'react';

// Leaving the examination window is a violation (confirmed 2026-11-30): the
// candidate is warned at once, the backend counts it, and the violation that
// reaches the examination's limit ends the attempt.
//
// A browser cannot stop someone leaving a tab; it can only notice. Switching
// tab or window fires several events at once (blur, visibilitychange,
// fullscreenchange), so one "leave" is counted once within this window.
const SAME_LEAVE_MS = 1500;

export function fullscreenSupported() {
    return Boolean(document.documentElement.requestFullscreen) && document.fullscreenEnabled !== false;
}

export function isFullscreen() {
    return Boolean(document.fullscreenElement);
}

/** Ask for full screen. Must be called from a click. Resolves to whether it worked. */
export async function enterFullscreen() {
    if (!fullscreenSupported()) return false;
    try {
        await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
        return true;
    } catch {
        return false;
    }
}

export async function leaveFullscreen() {
    if (isFullscreen()) {
        try {
            await document.exitFullscreen();
        } catch {
            /* already left */
        }
    }
}

/**
 * Watches for the candidate leaving the exam while `armed`.
 * onLeave(reason) is called once per leave; reason is 'tab', 'window' or 'fullscreen'.
 * Also blocks the context menu, copy, cut and paste, and asks the browser to
 * confirm before the page is closed or reloaded.
 * Returns { needsFullscreen }: true while full screen is supported but not active.
 */
export default function useExamIntegrity({ armed, onLeave }) {
    const lastLeave = useRef(0);
    const onLeaveRef = useRef(onLeave);
    const [needsFullscreen, setNeedsFullscreen] = useState(() => fullscreenSupported() && !isFullscreen());

    useEffect(() => {
        onLeaveRef.current = onLeave;
    });

    const report = useCallback((reason) => {
        const now = Date.now();
        if (now - lastLeave.current < SAME_LEAVE_MS) return;
        lastLeave.current = now;
        onLeaveRef.current?.(reason);
    }, []);

    useEffect(() => {
        const onFullscreenChange = () => {
            const outside = fullscreenSupported() && !isFullscreen();
            setNeedsFullscreen(outside);
            if (armed && outside) report('fullscreen');
        };
        document.addEventListener('fullscreenchange', onFullscreenChange);
        return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
    }, [armed, report]);

    useEffect(() => {
        if (!armed) return undefined;

        const onVisibility = () => {
            if (document.visibilityState === 'hidden') report('tab');
        };
        const onBlur = () => report('window');
        const block = (e) => e.preventDefault();
        const onBeforeUnload = (e) => {
            // Browsers show their own generic "Leave site?" prompt.
            e.preventDefault();
            e.returnValue = '';
        };

        document.addEventListener('visibilitychange', onVisibility);
        window.addEventListener('blur', onBlur);
        window.addEventListener('beforeunload', onBeforeUnload);
        document.addEventListener('contextmenu', block);
        document.addEventListener('copy', block);
        document.addEventListener('cut', block);
        document.addEventListener('paste', block);
        return () => {
            document.removeEventListener('visibilitychange', onVisibility);
            window.removeEventListener('blur', onBlur);
            window.removeEventListener('beforeunload', onBeforeUnload);
            document.removeEventListener('contextmenu', block);
            document.removeEventListener('copy', block);
            document.removeEventListener('cut', block);
            document.removeEventListener('paste', block);
        };
    }, [armed, report]);

    return { needsFullscreen };
}
