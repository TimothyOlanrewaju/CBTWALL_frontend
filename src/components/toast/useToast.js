import { useContext } from 'react';

import ToastContext from './ToastContext';

/** Returns { success(message), error(message), info(message) }. */
export default function useToast() {
    const context = useContext(ToastContext);
    if (!context) throw new Error('useToast must be used inside <ToastProvider>');
    return context;
}
