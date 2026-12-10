import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export interface Toast {
  id: string;
  message: string;
  type?: 'success' | 'error' | 'info';
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface ToastContextType {
  showToast: (message: string, options?: { type?: 'success' | 'error' | 'info'; action?: { label: string; onClick: () => void } }) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, options?: { type?: 'success' | 'error' | 'info'; action?: { label: string; onClick: () => void } }) => {
    const id = Math.random().toString(36).substring(2, 9);
    const newToast: Toast = {
      id,
      message,
      type: options?.type || 'success',
      action: options?.action,
    };

    setToasts((prev) => [...prev, newToast]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, options?.action ? 7000 : 4000);
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="dm-toast-stack fixed z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            aria-live="polite"
            className="dm-toast pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-lg shadow-elevated border transition-all duration-200 transform translate-y-0
              bg-surface-light dark:bg-surface-dark border-border-editorial dark:border-border-dark text-ink dark:text-ink-dark"
          >
            <div className="flex items-center gap-2.5 text-sm font-medium">
              {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-forest dark:text-forest-dark shrink-0" />}
              {toast.type === 'error' && <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />}
              {toast.type === 'info' && <Info className="w-4 h-4 text-stone-muted dark:text-stone-dark shrink-0" />}
              <span>{toast.message}</span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {toast.action && (
                <button
                  type="button"
                  onClick={() => {
                    toast.action?.onClick();
                    removeToast(toast.id);
                  }}
                  className="text-xs font-semibold px-2 py-1 rounded bg-sage dark:bg-sage-dark text-forest dark:text-forest-dark hover:opacity-90 transition-opacity"
                >
                  {toast.action.label}
                </button>
              )}
              <button
                type="button"
                aria-label="Dismiss toast"
                onClick={() => removeToast(toast.id)}
                className="text-stone-muted dark:text-stone-dark hover:text-ink dark:hover:text-ink-dark p-0.5 rounded"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
