import { useCallback, useMemo, useRef, useState } from 'react';
import { FiAlertCircle, FiCheckCircle, FiInfo, FiX } from 'react-icons/fi';

import ToastContext from './ToastContext';

const ICONS = { success: FiCheckCircle, error: FiAlertCircle, info: FiInfo };
const TITLES = { success: 'Success', error: 'Error', info: 'Notice' };
const DURATION_MS = 5000;

function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);
    const nextId = useRef(1);

    const dismiss = useCallback((id) => {
        setToasts((list) => list.filter((t) => t.id !== id));
    }, []);

    const push = useCallback(
        (type, message) => {
            const id = nextId.current++;
            setToasts((list) => [...list, { id, type, message }]);
            window.setTimeout(() => dismiss(id), DURATION_MS);
        },
        [dismiss],
    );

    const api = useMemo(
        () => ({
            success: (message) => push('success', message),
            error: (message) => push('error', message),
            info: (message) => push('info', message),
        }),
        [push],
    );

    return (
        <ToastContext.Provider value={api}>
            {children}
            <div className="cbt-toasts" aria-live="polite" aria-atomic="false">
                {toasts.map((toast) => {
                    const Icon = ICONS[toast.type];
                    return (
                        <div
                            key={toast.id}
                            className={`cbt-toast cbt-toast--${toast.type}`}
                            role={toast.type === 'error' ? 'alert' : 'status'}
                        >
                            <Icon className="cbt-toast__icon" aria-hidden="true" />
                            <div className="cbt-toast__body">
                                <strong>{TITLES[toast.type]}</strong>
                                <span>{toast.message}</span>
                            </div>
                            <button
                                type="button"
                                className="cbt-toast__close"
                                aria-label="Dismiss notification"
                                onClick={() => dismiss(toast.id)}
                            >
                                <FiX aria-hidden="true" />
                            </button>
                        </div>
                    );
                })}
            </div>
        </ToastContext.Provider>
    );
}

export default ToastProvider;
