/**
 * THARI Financial Application — Unified Formatters Engine (Single Source of Truth)
 * Eliminates all duplicate formatting functions across components and views.
 */

import { DEFAULT_CURRENCIES } from '../constants';
import { getLocalizedCurrency, LanguageKey } from './translations';

/**
 * Maps known currency codes to localized display symbols
 */
const CURRENCY_SYMBOLS: Record<string, string> = {
  SAR: 'ر.س',
  YER_SANAA: 'ر.ي',
  YER_ADEN: 'ر.ي',
  YER: 'ر.ي',
  USD: '$',
  EUR: '€',
  AED: 'د.إ',
  KWD: 'د.ك',
  OMR: 'ر.ع',
  QAR: 'ر.ق',
  BHD: 'د.ب',
  JOD: 'د.أ',
  GBP: '£',
  EGP: 'ج.م',
  INR: '₹',
  TRY: '₺',
  MYR: 'ر.م',
  IDR: 'ر.إ',
  CAD: 'C$',
  AUD: 'A$',
  CHF: 'CHF',
  CNY: '¥',
  JPY: '¥',
  SYP: 'ل.س',
  LBP: 'ل.ل',
  IQD: 'د.ع',
  MAD: 'د.م',
  DZD: 'د.ج',
  TND: 'د.ت',
  LYD: 'د.ل',
  SDG: 'ج.س',
  PKR: '₨',
  BDT: '৳',
  PHP: '₱',
};

/**
 * Get currency symbol by currency code and optional language
 */
export function getCurrencySymbol(code: string, lang: LanguageKey = 'ar'): string {
  if (!code) return lang === 'ar' ? 'ر.س' : 'SAR';
  const loc = getLocalizedCurrency(code, undefined, undefined, lang);
  if (loc && loc.symbol) return loc.symbol;
  if (CURRENCY_SYMBOLS[code]) return CURRENCY_SYMBOLS[code];
  const found = DEFAULT_CURRENCIES.find(c => c.code === code);
  return found ? found.symbol : code;
}

/**
 * Formats a Date object or timestamp as YYYY-MM-DD using strictly local timezone boundaries.
 * Prevents UTC rollover bugs (e.g. 2026-09-01 local turning into 2026-08-31 due to toISOString()).
 */
export function formatLocalDateOnly(input?: Date | string | number | null): string {
  if (input === null || input === undefined) {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }
  const d = input instanceof Date ? input : new Date(input);
  if (isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Normalizes Arabic-Indic (٠-٩) and Persian (۰-۹) digits to standard ASCII digits (0-9),
 * and normalizes Arabic decimal separator (٫) to dot (.).
 */
export function normalizeDigits(input: string | null | undefined): string {
  if (input === null || input === undefined) return '';
  let str = String(input);
  str = str.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632));
  str = str.replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776));
  str = str.replace(/٫/g, '.');
  return str;
}

/**
 * Sanitizes numeric user input across Arabic/English keyboards.
 * Accepts Arabic digits, Persian digits, Arabic decimal separators, and comma.
 * By default disallows negative numbers (allowNegative = false) to ensure strict financial integrity.
 */
export function sanitizeNumericInput(raw: string, allowNegative = false): string {
  if (raw === null || raw === undefined) return '';

  let str = normalizeDigits(String(raw)).trim();
  if (!str) return '';

  // Remove Arabic thousands separator
  str = str.replace(/٬/g, '');
  str = str.replace(/٫/g, '.');

  // If string contains a decimal point, commas are thousands separators and should be removed.
  // Otherwise, comma acts as decimal point.
  if (str.includes('.')) {
    str = str.replace(/,/g, '');
  } else {
    str = str.replace(/,/g, '.');
  }

  // Allow only digits, one leading minus (only if allowNegative is true), and single dot.
  let cleaned = str.replace(/[^0-9.\-]/g, '');

  if (allowNegative) {
    const minusIndex = cleaned.indexOf('-');
    if (minusIndex > 0) {
      cleaned = cleaned.replace(/-/g, '');
      cleaned = '-' + cleaned;
    }
    if (cleaned.indexOf('-') > 0) cleaned = cleaned.replace(/-/g, '');
  } else {
    cleaned = cleaned.replace(/-/g, '');
  }

  const firstDot = cleaned.indexOf('.');
  if (firstDot !== -1) {
    const before = cleaned.slice(0, firstDot).replace(/\./g, '');
    const after = cleaned.slice(firstDot + 1).replace(/\./g, '');
    cleaned = `${before}.${after}`;
  }

  if (cleaned === '.') return '';
  if (cleaned === '-.') return '-';

  return cleaned;
}

/**
 * Parses numbers containing Eastern Arabic numerals (٠-٩) or Persian numerals (۰-۹)
 * as well as Arabic decimal separators (٫) and converts them to standard numbers.
 */
export function parseArabicNumber(input: string | number | null | undefined): number {
  if (input === null || input === undefined || input === '') return 0;
  if (typeof input === 'number') return isNaN(input) ? 0 : input;

  let str = normalizeDigits(String(input)).trim();
  if (!str) return 0;

  str = sanitizeNumericInput(str, true);
  str = str.replace(/,/g, '.');
  const num = parseFloat(str);
  return isNaN(num) ? 0 : num;
}

/**
 * Unified Financial Number Formatter across all components & views
 */
export function formatFinancialNumber(num: number | string | undefined | null, useCompact: boolean = false): string {
  const parsed = typeof num === 'number' ? num : parseArabicNumber(num);
  if (isNaN(parsed)) return '0';

  const sign = parsed < 0 ? '-' : '';
  const safeNum = Math.abs(parsed);

  if (useCompact) {
    if (safeNum >= 1_000_000_000) {
      const val = safeNum / 1_000_000_000;
      return sign + (val % 1 === 0 ? val.toFixed(0) : val.toFixed(1)) + 'B';
    }
    if (safeNum >= 1_000_000) {
      const val = safeNum / 1_000_000;
      return sign + (val % 1 === 0 ? val.toFixed(0) : val.toFixed(1)) + 'M';
    }
    if (safeNum >= 10_000) {
      const val = safeNum / 1_000;
      return sign + (val % 1 === 0 ? val.toFixed(0) : val.toFixed(0)) + 'K';
    }
  }

  const hasDecimals = safeNum % 1 !== 0;
  return sign + safeNum.toLocaleString('en-US', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2
  });
}

