import React, { useEffect, useState } from 'react';
import { X, Keyboard } from 'lucide-react';
import { NativeKeyboard } from '../../services/nativeServices';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl';

const SIZE_CLASSES: Record<ModalSize, string> = {
  sm: 'sm:max-w-md',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-xl',
  xl: 'sm:max-w-2xl',
};

interface FormModalShellProps {
  isOpen?: boolean;
  onClose: () => void;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  headerActions?: React.ReactNode;
  headerExtra?: React.ReactNode;
  footer?: React.ReactNode;
  size?: ModalSize;
  zIndexClass?: string;
  bodyClassName?: string;
  asForm?: boolean;
  onSubmit?: React.FormEventHandler<HTMLFormElement>;
  formId?: string;
  language?: 'ar' | 'en';
  closeOnBackdrop?: boolean;
  children: React.ReactNode;
}

/**
 * Unified, responsive, keyboard-safe modal container for all THARI forms & sheets.
 * - Mobile (<640px): Bottom sheet that rises cleanly above the soft keyboard via --keyboard-inset.
 * - Tablet/Desktop (sm+): Centered proportional dialog capped cleanly inside visible viewport.
 * - Keeps header and submit footer permanently pinned; only the middle content scrolls.
 * - Provides a one-tap keyboard dismiss button when mobile soft keyboard is active.
 */
export const FormModalShell: React.FC<FormModalShellProps> = ({
  isOpen = true,
  onClose,
  title,
  subtitle,
  icon,
  headerActions,
  headerExtra,
  footer,
  size = 'md',
  zIndexClass = 'z-[130]',
  bodyClassName = '',
  asForm = false,
  onSubmit,
  formId,
  language = 'ar',
  closeOnBackdrop = true,
  children,
}) => {
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };

    const handleKeyboardEvent = (e: Event) => {
      const detail = (e as CustomEvent<{ open: boolean; height: number }>).detail;
      if (detail && typeof detail.open === 'boolean') {
        setIsKeyboardOpen(detail.open);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('thari-keyboard-state', handleKeyboardEvent);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('thari-keyboard-state', handleKeyboardEvent);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const dismissKeyboard = () => {
    const active = document.activeElement as HTMLElement | null;
    if (active && typeof active.blur === 'function') {
      active.blur();
    }
    if (NativeKeyboard.isAvailable()) {
      NativeKeyboard.hide().catch(() => {});
    }
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget && closeOnBackdrop) {
      dismissKeyboard();
      onClose();
    }
  };

  const innerContent = (
    <>
      {/* Mobile subtle sheet drag handle */}
      <div className="sm:hidden flex justify-center pt-2.5 pb-0.5 shrink-0">
        <div className="w-10 h-1 rounded-full bg-white/15" />
      </div>

      {/* Compact Sticky Header */}
      <div className="shrink-0 px-4 sm:px-6 pt-3 sm:pt-5 pb-3 border-b border-white/[0.07] bg-[#11161C]">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            {icon && <div className="shrink-0">{icon}</div>}
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-extrabold text-[#F4F1EA] tracking-tight truncate leading-snug">
                {title}
              </h3>
              {subtitle && (
                <p className="text-[11px] sm:text-xs font-medium text-[#8C98A6] truncate mt-0.5">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {headerActions}
            {isKeyboardOpen && (
              <button
                type="button"
                onClick={dismissKeyboard}
                className="h-9 px-2.5 rounded-xl bg-[#D9B978]/15 border border-[#D9B978]/35 text-[#D9B978] hover:bg-[#D9B978]/25 active:scale-95 transition-all flex items-center gap-1.5 text-xs font-bold"
                aria-label={language === 'en' ? 'Hide keyboard' : 'إخفاء لوحة المفاتيح'}
                title={language === 'en' ? 'Hide keyboard' : 'إخفاء لوحة المفاتيح'}
              >
                <Keyboard size={14} />
                <span>{language === 'en' ? 'Done' : 'تم'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                dismissKeyboard();
                onClose();
              }}
              className="w-10 h-10 rounded-xl bg-[#1A212B] hover:bg-[#232C39] border border-white/[0.08] text-[#9AA6B2] hover:text-[#F4F1EA] active:scale-95 transition-all flex items-center justify-center shrink-0"
              aria-label={language === 'en' ? 'Close' : 'إغلاق'}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {headerExtra && <div className="mt-3">{headerExtra}</div>}
      </div>

      {/* Scrollable Middle Body */}
      <div
        className={`flex-1 min-h-0 overflow-y-auto overscroll-contain custom-scrollbar px-4 sm:px-6 py-4 ${bodyClassName}`}
      >
        {children}
      </div>

      {/* Pinned Sticky Footer (always sits cleanly above the keyboard) */}
      {footer && (
        <div className="shrink-0 border-t border-white/[0.08] bg-[#11161C]/98 px-4 sm:px-6 pt-3 thari-modal-footer">
          {footer}
        </div>
      )}
    </>
  );

  return (
    <div
      className={`thari-modal-backdrop ${zIndexClass} bg-[#06080B]/80 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4 animate-quick-fade`}
      onMouseDown={handleBackdropClick}
      role="dialog"
      aria-modal="true"
    >
      {asForm ? (
        <form
          id={formId}
          onSubmit={onSubmit}
          noValidate={false}
          className={`thari-modal-sheet w-full ${SIZE_CLASSES[size]} bg-[#11161C] border-t sm:border border-white/[0.1] rounded-t-[26px] sm:rounded-[24px] shadow-[0_24px_64px_rgba(0,0,0,0.65)] flex flex-col overflow-hidden`}
          onClick={(e) => e.stopPropagation()}
        >
          {innerContent}
        </form>
      ) : (
        <div
          className={`thari-modal-sheet w-full ${SIZE_CLASSES[size]} bg-[#11161C] border-t sm:border border-white/[0.1] rounded-t-[26px] sm:rounded-[24px] shadow-[0_24px_64px_rgba(0,0,0,0.65)] flex flex-col overflow-hidden`}
          onClick={(e) => e.stopPropagation()}
        >
          {innerContent}
        </div>
      )}
    </div>
  );
};
