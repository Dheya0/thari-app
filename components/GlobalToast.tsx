import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { NativeHaptics } from '../services/nativeServices';

export interface ToastData {
  id: string;
  message: string;
  type?: 'success' | 'info' | 'error';
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function emitGlobalToast(toast: ToastData | null) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('thari-global-toast', { detail: toast }));
  }
}

interface GlobalToastProps {
  toast?: ToastData | null;
  onDismiss?: () => void;
}

export const GlobalToast: React.FC<GlobalToastProps> = ({ toast: propToast, onDismiss }) => {
  const [internalToast, setInternalToast] = useState<ToastData | null>(null);
  const toast = propToast !== undefined ? propToast : internalToast;

  useEffect(() => {
    const handleToastEvent = (e: Event) => {
      const detail = (e as CustomEvent<ToastData | null>).detail ?? null;
      setInternalToast(detail);
    };
    window.addEventListener('thari-global-toast', handleToastEvent);
    return () => window.removeEventListener('thari-global-toast', handleToastEvent);
  }, []);

  const dismiss = () => {
    setInternalToast(null);
    if (onDismiss) onDismiss();
  };

  useEffect(() => {
    if (!toast) return;

    if (toast.type === 'success') {
      NativeHaptics.notification('SUCCESS').catch(() => {});
    } else if (toast.type === 'error') {
      NativeHaptics.notification('ERROR').catch(() => {});
    } else {
      NativeHaptics.impact('LIGHT').catch(() => {});
    }

    const timer = setTimeout(() => {
      dismiss();
    }, toast.duration || 4000);

    return () => clearTimeout(timer);
  }, [toast?.id]);

  return (
    <AnimatePresence>
      {toast && (
        <div 
          dir="rtl"
          className="fixed top-4 left-0 right-0 z-[9999999] flex justify-center pointer-events-none px-4 no-print"
        >
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.95 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="pointer-events-auto max-w-md w-full sm:w-auto sm:min-w-[280px] flex items-center justify-between gap-3 px-4 py-2.5 bg-[#11161C]/98 border border-white/10 rounded-2xl shadow-[0_12px_32px_rgba(0,0,0,0.55)] ring-1 ring-white/10"
            role="alert"
          >
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${
                toast.type === 'error'
                  ? 'bg-[#C98387]/15 text-[#C98387] border border-[#C98387]/30'
                  : toast.type === 'info'
                  ? 'bg-[#759BC8]/15 text-[#759BC8] border border-[#759BC8]/30'
                  : 'bg-[#8EB9A7]/15 text-[#8EB9A7] border border-[#8EB9A7]/30'
              }`}>
                {toast.type === 'error' ? (
                  <AlertCircle size={18} />
                ) : toast.type === 'info' ? (
                  <Info size={18} />
                ) : (
                  <CheckCircle2 size={18} />
                )}
              </div>

              <p className="text-xs sm:text-sm font-bold text-[#F4F1EA] leading-relaxed truncate">
                {toast.message}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {toast.action && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    const actionFn = toast.action?.onClick;
                    if (actionFn) {
                      actionFn();
                    } else {
                      dismiss();
                    }
                  }}
                  className="px-3 py-2 rounded-xl bg-[#D9B978]/15 hover:bg-[#D9B978]/25 text-[#D9B978] border border-[#D9B978]/30 text-xs font-black transition-all active:scale-95 shadow-xs"
                >
                  {toast.action.label}
                </button>
              )}

              <button
                type="button"
                onClick={dismiss}
                className="p-2.5 -me-1 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                title="إغلاق الإشعار"
              >
                <X size={15} />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
