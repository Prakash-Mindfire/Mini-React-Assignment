import { createContext, useContext, useState, useMemo, useCallback } from 'react';
import type { Toast, ToastContextType, ToastOptions, ToastType } from '@/types';
import { useTranslation } from '@/deps';

const ToastContext = createContext<ToastContextType | undefined>(undefined);

type ToastItemProps = {
    toast: Toast;
    removeToast: (id: string) => void;
};

const ToastItem = ({ toast, removeToast }: ToastItemProps) => {
    const action = toast.action;

    const handleActionClick = () => {
        action?.onClick();
        removeToast(toast.id);
    };

    return (
        <div className={`toast ${toast.type}`}>
            <div className="toast-content">{toast.message}</div>

            {action && (
                <button className="toast-action" onClick={handleActionClick}>
                    {action.label}
                </button>
            )}
        </div>
    );
};

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const removeToast = useCallback((id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const showToast = useCallback(
        (message: React.ReactNode, type: ToastType = 'info', options?: ToastOptions) => {
            const id = options?.id ?? crypto.randomUUID();

            setToasts((prev) => [...prev.filter((t) => t.id !== id), { id, message, type, action: options?.action }]);

            setTimeout(() => {
                removeToast(id);
            }, options?.duration ?? 3000);
        },
        [removeToast],
    );

    const contextValue = useMemo(
        () => ({
            showToast,
        }),
        [showToast],
    );

    return (
        <ToastContext.Provider value={contextValue}>
            {children}

            <div className="toast-container">
                {toasts.map((toast) => (
                    <ToastItem key={toast.id} toast={toast} removeToast={removeToast} />
                ))}
            </div>
        </ToastContext.Provider>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => {
    const { t } = useTranslation();
    const ctx = useContext(ToastContext);

    if (!ctx) throw new Error(t('toast.toast_provider_error'));

    return ctx;
};
