import React, { createContext, useCallback, useContext, useMemo, useState, ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertOctagon, AlertTriangle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'danger' | 'warning' | 'info';

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Stable identity: consumers use showToast inside useEffect dependency
  // arrays (e.g. the admin dashboard data loader). Without memoisation every
  // toast added/removed re-created the function and re-ran those effects.
  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const contextValue = useMemo(() => ({ showToast }), [showToast]);

  const getToastStyle = (type: ToastType) => {
    switch (type) {
      case 'success':
        return {
          icon: <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />,
          alertClass: 'alert-success bg-emerald-50/95 border-emerald-200 text-emerald-950',
        };
      case 'danger':
        return {
          icon: <AlertOctagon className="w-5 h-5 text-rose-500 shrink-0" />,
          alertClass: 'alert-error bg-rose-50/95 border-rose-200 text-rose-950',
        };
      case 'warning':
        return {
          icon: <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />,
          alertClass: 'alert-warning bg-amber-50/95 border-amber-200 text-amber-950',
        };
      case 'info':
        return {
          icon: <Info className="w-5 h-5 text-sky-500 shrink-0" />,
          alertClass: 'alert-info bg-sky-50/95 border-sky-200 text-sky-950',
        };
    }
  };

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none max-w-sm w-full">
        <AnimatePresence>
          {toasts.map((toast) => {
            const { icon, alertClass } = getToastStyle(toast.type);
            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: -20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                className="pointer-events-auto shadow-2xl rounded-2xl mb-2"
              >
                <div className={`alert ${alertClass} shadow-lg border flex items-center justify-between gap-3 py-3 px-4 rounded-2xl backdrop-blur-md`}>
                  <div className="flex items-center gap-3">
                    {icon}
                    <span className="text-sm font-semibold">{toast.message}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeToast(toast.id)}
                    className="btn btn-ghost btn-xs btn-circle opacity-70 hover:opacity-100"
                    aria-label="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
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
