import React, { useEffect, useState } from 'react';
import { X, Keyboard } from 'lucide-react';
import { NativeKeyboard } from '../../services/nativeServices';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl';

const SIZE_CLASSES: Record<ModalSize, string> = {
  sm: 'max-w-[400px] sm:max-w-sm',
  md: 'max-w-[440px] sm:max-w-md',
  lg: 'max-w-[470px] sm:max-w-lg',
  xl: 'max-w-[500px] sm:max-w-xl',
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
 * - Mobile (<640px): Compact floating/bottom sheet that fits cleanly above the soft keyboard.
 * - Tablet/Desktop (sm+): Centered proportional dialog capped cleanly inside visible viewport.
 * - Keeps header and submit footer permanently pinned; only the middle content scrolls.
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
  const [isKeyboardOpen, setIsKeyboardOpen] = useState<boolean>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.style.getPropertyValue('--keyboard-active') === '1';
    }
    return false;
  });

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
      {/* Mobile subtle sheet drag handle (hidden while typing to maximize vertical space) */}
      {!isKeyboardOpen && (
        <div className="sm:hidden flex justify-center pt-2 pb-0.5 shrink-0">
          <div className="w-9 h-1 rounded-full bg-white/15" />
        </div>
      )}

      {/* Compact Sticky Header */}
      <div className={`shrink-0 px-3.5 sm:px-5 ${isKeyboardOpen ? 'pt-2.5 pb-2' : 'pt-2 sm:pt-4 pb-2.5'} border-b border-white/[0.07] bg-[#11161C]`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {icon && <div className="shrink-0">{icon}</div>}
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-extrabold text-[#F4F1EA] tracking-tight truncate leading-snug">
                {title}
              </h3>
              {subtitle && !isKeyboardOpen && (
                <p className="text-[11px] font-medium text-[#8C98A6] truncate mt-0.5">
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
                className="h-9 px-2.5 rounded-xl bg-[#D9B978]/15 border border-[#D9B978]/35 text-[#D9B978] hover:bg-[#D9B978]/25 active:scale-95 transition-all flex items-center gap-1 text-xs font-bold"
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
              className="w-9 h-9 rounded-xl bg-[#1A212B] hover:bg-[#232C39] border border-white/[0.08] text-[#9AA6B2] hover:text-[#F4F1EA] active:scale-95 transition-all flex items-center justify-center shrink-0"
              aria-label={language === 'en' ? 'Close' : 'إغلاق'}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {headerExtra && <div className="mt-2">{headerExtra}</div>}
      </div>

      {/* Scrollable Middle Body */}
      <div
        data-modal-scroller="true"
        className={`flex-1 min-h-0 overflow-y-auto overscroll-contain custom-scrollbar px-3.5 sm:px-5 py-3 ${bodyClassName}`}
      >
        {children}
      </div>

      {/* Pinned Sticky Footer (always sits cleanly above the keyboard) */}
      {footer && (
        <div className="shrink-0 border-t border-white/[0.08] bg-[#11161C] px-3.5 sm:px-5 pt-2.5 thari-modal-footer">
          {footer}
        </div>
      )}
    </>
  );

  return (
    <div
      className={`thari-modal-backdrop ${zIndexClass} bg-[#06080B]/82 md:backdrop-blur-[2px] flex items-end sm:items-center justify-center p-1.5 sm:p-4 animate-quick-fade`}
      onMouseDown={handleBackdropClick}
      role="dialog"
      aria-modal="true"
    >
      {asForm ? (
        <form
          id={formId}
          onSubmit={onSubmit}
          noValidate={false}
          className={`thari-modal-sheet w-full ${SIZE_CLASSES[size]} bg-[#11161C] border border-white/[0.1] rounded-[20px] sm:rounded-[22px] shadow-[0_20px_50px_rgba(0,0,0,0.65)] flex flex-col overflow-hidden`}
          onClick={(e) => e.stopPropagation()}
        >
          {innerContent}
        </form>
      ) : (
        <div
          className={`thari-modal-sheet w-full ${SIZE_CLASSES[size]} bg-[#11161C] border border-white/[0.1] rounded-[20px] sm:rounded-[22px] shadow-[0_20px_50px_rgba(0,0,0,0.65)] flex flex-col overflow-hidden`}
          onClick={(e) => e.stopPropagation()}
        >
          {innerContent}
        </div>
      )}
    </div>
  );
};
