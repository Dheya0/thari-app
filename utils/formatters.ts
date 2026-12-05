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
 * Normalizes Eastern Arabic (٠-٩), Persian/Urdu (۰-۹), and Fullwidth (０-９) digits
 * to standard ASCII digits (0-9), and normalizes Arabic/Fullwidth decimal separators
 * and unicode minus signs.
 */
export function normalizeDigits(input: string | null | undefined): string {
  if (input === null || input === undefined) return '';
  let str = String(input);
  // Eastern Arabic-Indic ٠-٩ (U+0660–U+0669)
  str = str.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632));
  // Extended Arabic-Indic / Persian / Urdu ۰-۹ (U+06F0–U+06F9)
  str = str.replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776));
  // Fullwidth digits ０-９ (U+FF10–U+FF19)
  str = str.replace(/[０-９]/g, (d) => String(d.charCodeAt(0) - 65296));
  // Arabic decimal separator (٫) and Fullwidth full stop (．)
  str = str.replace(/[٫．]/g, '.');
  // Unicode minus / en-dash / em-dash
  str = str.replace(/[−–—]/g, '-');
  return str;
}

/**
 * Sanitizes numeric user input across Arabic, Persian, Fullwidth, and English keyboards.
 * Handles pasted thousands-grouped values ("1,500", "1,500,000", "١٬٢٥٠٫٥٠"),
 * decimal commas ("12,5"), and leading decimals (".5" -> "0.5").
 * By default disallows negative numbers (allowNegative = false) and allows decimals (allowDecimals = true).
 */
export function sanitizeNumericInput(
  raw: string,
  allowNegative = false,
  allowDecimals = true
): string {
  if (raw === null || raw === undefined) return '';

  let str = normalizeDigits(String(raw)).trim();
  if (!str) return '';

  // Remove Arabic thousands separator (٬), whitespace, thin spaces, apostrophes, underscores
  str = str.replace(/[٬\s\u00A0\u2009\u202F'_]/g, '');
  // Normalize Arabic comma (،) and fullwidth comma (，) to standard comma
  str = str.replace(/[،，]/g, ',');

  // Smart comma disambiguation:
  // 1) If a dot already exists ("1,250.75"), all commas are thousands separators.
  // 2) If multiple commas exist ("1,500,000"), all commas are thousands separators.
  // 3) If a single comma matches strict thousands grouping (e.g. "1,000", "25,000"), treat as thousands separator.
  // 4) Otherwise a single comma acts as decimal separator (e.g. "12,5" -> "12.5", "12," -> "12.").
  if (str.includes('.')) {
    str = str.replace(/,/g, '');
  } else {
    const commaCount = (str.match(/,/g) || []).length;
    if (commaCount > 1) {
      str = str.replace(/,/g, '');
    } else if (commaCount === 1) {
      if (/^-?\d{1,3},\d{3}$/.test(str)) {
        str = str.replace(',', '');
      } else {
        str = str.replace(',', '.');
      }
    }
  }

  // Allow only digits, optional leading minus, and optional single dot
  let cleaned = str.replace(allowDecimals ? /[^0-9.\-]/g : /[^0-9\-]/g, '');

  if (allowNegative) {
    const hasMinus = cleaned.includes('-');
    cleaned = cleaned.replace(/-/g, '');
    if (hasMinus) cleaned = '-' + cleaned;
  } else {
    cleaned = cleaned.replace(/-/g, '');
  }

  if (allowDecimals) {
    const firstDot = cleaned.indexOf('.');
    if (firstDot !== -1) {
      const before = cleaned.slice(0, firstDot).replace(/\./g, '');
      const after = cleaned.slice(firstDot + 1).replace(/\./g, '');
      cleaned = `${before}.${after}`;
    }
    // Preserve leading decimal typing (".5" -> "0.5", "." -> "0.")
    if (cleaned.startsWith('.')) {
      cleaned = '0' + cleaned;
    } else if (cleaned.startsWith('-.')) {
      cleaned = '-0' + cleaned.slice(1);
    }
  }

  return cleaned;
}

/**
 * Sanitizes math-capable amount inputs (e.g., "١٥٠+٢٥", "1,500*2", "100÷4")
 * across Arabic, Persian, Fullwidth, and English keyboards.
 */
export function sanitizeMathExpressionInput(raw: string): string {
  if (raw === null || raw === undefined) return '';
  let str = normalizeDigits(String(raw));
  // Normalize multiplication & division symbols
  str = str.replace(/[×✕✖xX]/g, '*');
  str = str.replace(/[÷]/g, '/');
  // Remove Arabic thousands separator and spaces
  str = str.replace(/[٬\s\u00A0\u2009\u202F'_]/g, '');
  str = str.replace(/[،，]/g, ',');

  // If pure number with commas (no operators other than leading minus), apply smart numeric sanitization
  if (!/[+*/]/.test(str) && !/.+-/.test(str)) {
    return sanitizeNumericInput(str, false, true);
  }

  // For math expressions, sanitize each numeric segment around operators
  return str
    .replace(/,/g, '')
    .replace(/[^0-9.+\-*/]/g, '');
}

/**
 * Formats a raw numeric input string with thousands separators for non-intrusive
 * live readability preview (returns null for numbers < 1000 or non-numeric expressions).
 */
export function formatNumericDisplayPreview(raw: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!/^-?\d+(\.\d*)?$/.test(trimmed)) return null;
  const negative = trimmed.startsWith('-');
  const unsigned = negative ? trimmed.slice(1) : trimmed;
  const [intPart, decPart] = unsigned.split('.');
  if (!intPart || intPart.length < 4) return null;
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const sign = negative ? '-' : '';
  return decPart !== undefined ? `${sign}${grouped}.${decPart}` : `${sign}${grouped}`;
}

/**
 * Parses numbers containing Eastern Arabic numerals (٠-٩), Persian numerals (۰-۹),
 * Fullwidth numerals (０-９), and Arabic decimal/thousands separators to standard numbers.
 */
export function parseArabicNumber(input: string | number | null | undefined): number {
  if (input === null || input === undefined || input === '') return 0;
  if (typeof input === 'number') return isNaN(input) ? 0 : input;

  const str = sanitizeNumericInput(String(input), true, true);
  if (!str || str === '-' || str === '.' || str === '-.') return 0;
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
      return sign + (val % 1 === 0 ? val.toFixed(0) : val.toFixed(1)) + 'K';
    }
  }

  const hasDecimals = safeNum % 1 !== 0;
  return sign + safeNum.toLocaleString('en-US', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2
  });
}

