import React, { forwardRef } from 'react';
import { X } from 'lucide-react';
import {
  formatNumericDisplayPreview,
  sanitizeMathExpressionInput,
  sanitizeNumericInput,
} from '../../utils/formatters';

export type NumericInputVariant = 'hero' | 'standard' | 'compact';

export interface NumericInputProps {
  value: string;
  onChange: (cleanValue: string) => void;
  allowDecimals?: boolean;
  allowNegative?: boolean;
  allowMathExpressions?: boolean;
  maxLength?: number;
  currencySymbol?: string;
  currencyBadge?: React.ReactNode;
  leadingAddon?: React.ReactNode;
  variant?: NumericInputVariant;
  accentTextClass?: string;
  accentBorderClass?: string;
  showFormattedPreview?: boolean;
  showClearButton?: boolean;
  placeholder?: string;
  label?: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  autoFocus?: boolean;
  enterKeyHint?: 'enter' | 'done' | 'go' | 'next' | 'previous' | 'search' | 'send';
  name?: string;
  id?: string;
  ariaLabel?: string;
  className?: string;
  containerClassName?: string;
  inputClassName?: string;
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
  onFocus?: React.FocusEventHandler<HTMLInputElement>;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  onClear?: () => void;
}

/**
 * Universal Financial Numeric Input for THARI.
 * - Accepts Western (0-9), Eastern Arabic (٠-٩), Persian/Urdu (۰-۹), Fullwidth (０-９),
 *   Arabic decimal (٫), Arabic thousands (٬), commas, and pasted bank figures ("1,500,000").
 * - Always opens the native numeric/decimal keypad on iOS & Android (never uses type="number").
 * - Enforces dir="ltr" + tabular numerals so digits and decimals never jump or flip in RTL UI.
 * - Uses flex sibling layout so currency badges and clear buttons NEVER overlap typed numbers.
 */
export const NumericInput = forwardRef<HTMLInputElement, NumericInputProps>(
  (
    {
      value,
      onChange,
      allowDecimals = true,
      allowNegative = false,
      allowMathExpressions = false,
      maxLength,
      currencySymbol,
      currencyBadge,
      leadingAddon,
      variant = 'standard',
      accentTextClass,
      accentBorderClass,
      showFormattedPreview = true,
      showClearButton = true,
      placeholder = '0',
      label,
      hint,
      error,
      required = false,
      disabled = false,
      readOnly = false,
      autoFocus = false,
      enterKeyHint = 'done',
      name,
      id,
      ariaLabel,
      className = '',
      containerClassName = '',
      inputClassName = '',
      onKeyDown,
      onFocus,
      onBlur,
      onClear,
    },
    ref
  ) => {
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;
      let clean = allowMathExpressions
        ? sanitizeMathExpressionInput(raw)
        : sanitizeNumericInput(raw, allowNegative, allowDecimals);
      if (maxLength && clean.length > maxLength) {
        clean = clean.slice(0, maxLength);
      }
      onChange(clean);
    };

    const handleClear = () => {
      if (onClear) {
        onClear();
      } else {
        onChange('');
      }
    };

    const preview = showFormattedPreview ? formatNumericDisplayPreview(value) : null;

    const boxVariantClass =
      variant === 'hero'
        ? 'min-h-[60px] sm:min-h-[66px] px-3.5 sm:px-4 py-2 rounded-2xl bg-[#0B0F14] border'
        : variant === 'compact'
        ? 'min-h-[42px] px-3 py-1.5 rounded-xl bg-[#0D1117] border'
        : 'min-h-[48px] px-3.5 py-2 rounded-2xl bg-[#0D1117] border';

    const inputVariantClass =
      variant === 'hero'
        ? 'text-2xl sm:text-3xl font-extrabold tracking-tight'
        : variant === 'compact'
        ? 'text-base sm:text-sm font-bold'
        : 'text-lg sm:text-base font-extrabold';

    const borderClass = error
      ? 'border-[#C98387]/70 focus-within:border-[#C98387] focus-within:ring-2 focus-within:ring-[#C98387]/20'
      : accentBorderClass ||
        'border-white/10 focus-within:border-[#D9B978]/70 focus-within:ring-2 focus-within:ring-[#D9B978]/15';

    const textColorClass = accentTextClass || 'text-[#F4F1EA]';

    return (
      <div className={`w-full ${className}`}>
        {label && (
          <label
            htmlFor={id}
            className="block text-xs font-bold text-[#B8C1CC] mb-1.5 px-0.5"
          >
            {label}
          </label>
        )}

        <div
          className={`flex items-center gap-2 transition-all duration-150 ${boxVariantClass} ${borderClass} ${
            disabled ? 'opacity-55 cursor-not-allowed' : ''
          } ${containerClassName}`}
        >
          {leadingAddon && <div className="shrink-0 flex items-center">{leadingAddon}</div>}

          <input
            ref={ref}
            id={id}
            name={name}
            type="text"
            inputMode={allowDecimals ? 'decimal' : 'numeric'}
            pattern={!allowDecimals ? '[0-9]*' : undefined}
            dir="ltr"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint={enterKeyHint}
            required={required}
            disabled={disabled}
            readOnly={readOnly}
            autoFocus={autoFocus}
            aria-label={ariaLabel}
            placeholder={placeholder}
            value={value}
            onChange={handleInputChange}
            onKeyDown={onKeyDown}
            onFocus={onFocus}
            onBlur={onBlur}
            className={`flex-1 min-w-0 w-full bg-transparent border-0 outline-none font-numeric tabular-nums placeholder:text-[#55606E] ${
              variant === 'hero' ? 'text-center' : 'text-left'
            } ${inputVariantClass} ${textColorClass} ${inputClassName}`}
          />

          {showClearButton && value && !disabled && !readOnly && (
            <button
              type="button"
              tabIndex={-1}
              onMouseDown={(e) => e.preventDefault()}
              onClick={handleClear}
              className="w-7 h-7 rounded-lg bg-white/[0.06] hover:bg-white/[0.14] text-[#8E9AA8] hover:text-[#F4F1EA] flex items-center justify-center shrink-0 transition-colors"
              aria-label="Clear"
            >
              <X size={13} />
            </button>
          )}

          {currencyBadge ? (
            <div className="shrink-0 flex items-center">{currencyBadge}</div>
          ) : currencySymbol ? (
            <span className="shrink-0 px-2.5 py-1 rounded-lg bg-white/[0.05] border border-white/[0.07] text-xs font-extrabold text-[#D9B978] select-none">
              {currencySymbol}
            </span>
          ) : null}
        </div>

        {(preview || hint || error) && (
          <div className="mt-1.5 px-1 flex items-center justify-between gap-2 min-h-[18px]">
            <div className="min-w-0 flex-1">
              {error ? (
                <p className="text-[11px] font-bold text-[#C98387]">{error}</p>
              ) : hint ? (
                <p className="text-[11px] font-medium text-[#8C98A6]">{hint}</p>
              ) : null}
            </div>
            {preview && !error && (
              <span
                dir="ltr"
                className="shrink-0 text-[11px] font-bold font-numeric text-[#D9B978]/90 bg-[#D9B978]/10 border border-[#D9B978]/20 px-2 py-0.5 rounded-md"
              >
                {preview}
                {currencySymbol ? ` ${currencySymbol}` : ''}
              </span>
            )}
          </div>
        )}
      </div>
    );
  }
);

NumericInput.displayName = 'NumericInput';
