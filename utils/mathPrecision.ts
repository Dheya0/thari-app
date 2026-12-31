/**
 * THARI Financial Application — Safe Math & Precision Engine
 * Prevents IEEE-754 floating-point inaccuracies in financial calculations,
 * currency conversions, ledger reconciliations, and Zakat evaluations.
 */

const PRECISION_FACTOR = 1000000; // 6 decimal places internal precision
const SAFE_SCALED_LIMIT = Math.floor(Number.MAX_SAFE_INTEGER / PRECISION_FACTOR);

const ZERO_DECIMAL_CURRENCIES = new Set(['YER', 'YER_ADEN', 'YER_SANAA', 'JPY', 'KRW', 'IDR', 'VND', 'CLP', 'IQD', 'LBP', 'SYP']);
const THREE_DECIMAL_CURRENCIES = new Set(['KWD', 'BHD', 'OMR', 'JOD', 'TND', 'LYD']);

/**
 * Returns standard ISO/regional minor unit decimal places for a currency code.
 */
export function getCurrencyDecimalPlaces(currencyCode?: string): number {
  if (!currencyCode) return 2;
  const code = currencyCode.toUpperCase();
  if (ZERO_DECIMAL_CURRENCIES.has(code)) return 0;
  if (THREE_DECIMAL_CURRENCIES.has(code)) return 3;
  return 2;
}

/**
 * Safely adds two or more numbers avoiding floating point artifacts and integer overflow
 */
export function safeAdd(...numbers: (number | string | undefined | null)[]): number {
  let exceedsScaleLimit = false;
  for (let i = 0; i < numbers.length; i++) {
    const val = Number(numbers[i]) || 0;
    if (Math.abs(val) > SAFE_SCALED_LIMIT / 2) {
      exceedsScaleLimit = true;
      break;
    }
  }
  if (exceedsScaleLimit) {
    const raw = numbers.reduce<number>((acc, curr) => acc + (Number(curr) || 0), 0);
    return Number(raw.toFixed(6));
  }
  const sum = numbers.reduce<number>((acc, curr) => {
    const val = Number(curr) || 0;
    return acc + Math.round(val * PRECISION_FACTOR);
  }, 0);
  return sum / PRECISION_FACTOR;
}

/**
 * Safely subtracts subtrahends from minuend without overflow
 */
export function safeSub(minuend: number | string, ...subtrahends: (number | string | undefined | null)[]): number {
  const minRaw = Number(minuend) || 0;
  let exceedsScaleLimit = Math.abs(minRaw) > SAFE_SCALED_LIMIT / 2;
  if (!exceedsScaleLimit) {
    for (let i = 0; i < subtrahends.length; i++) {
      if (Math.abs(Number(subtrahends[i]) || 0) > SAFE_SCALED_LIMIT / 2) {
        exceedsScaleLimit = true;
        break;
      }
    }
  }
  if (exceedsScaleLimit) {
    const subRaw = subtrahends.reduce<number>((acc, curr) => acc + (Number(curr) || 0), 0);
    return Number((minRaw - subRaw).toFixed(6));
  }
  const minVal = Math.round(minRaw * PRECISION_FACTOR);
  const subSum = subtrahends.reduce<number>((acc, curr) => {
    const val = Number(curr) || 0;
    return acc + Math.round(val * PRECISION_FACTOR);
  }, 0);
  return (minVal - subSum) / PRECISION_FACTOR;
}

/**
 * Safely multiplies numbers with overflow protection for high-denomination currencies
 */
export function safeMul(a: number | string, b: number | string): number {
  const numA = Number(a) || 0;
  const numB = Number(b) || 0;
  if (numA === 0 || numB === 0) return 0;
  const product = numA * numB;
  if (!Number.isFinite(product)) return 0;
  if (Math.abs(product) > SAFE_SCALED_LIMIT) {
    return Number(product.toFixed(6));
  }
  return Math.round(product * PRECISION_FACTOR) / PRECISION_FACTOR;
}

/**
 * Safely divides dividend by divisor with zero-division and overflow protection
 */
export function safeDiv(dividend: number | string, divisor: number | string, fallback = 0): number {
  const div = Number(divisor) || 0;
  if (div === 0 || !Number.isFinite(div)) return fallback;
  const num = Number(dividend) || 0;
  const quotient = num / div;
  if (!Number.isFinite(quotient)) return fallback;
  if (Math.abs(quotient) > SAFE_SCALED_LIMIT) {
    return Number(quotient.toFixed(6));
  }
  return Math.round(quotient * PRECISION_FACTOR) / PRECISION_FACTOR;
}

/**
 * Rounds a monetary amount to specific currency decimal places (default 2)
 */
export function roundToCurrency(amount: number | string, decimalPlaces = 2): number {
  const num = Number(amount) || 0;
  if (!Number.isFinite(num)) return 0;
  const factor = Math.pow(10, decimalPlaces);
  const shifted = num >= 0 ? num + Number.EPSILON : num - Number.EPSILON;
  return Math.round(shifted * factor) / factor;
}

/**
 * Rounds a monetary amount using the currency's native decimal places
 */
export function roundForCurrency(amount: number | string, currencyCode?: string): number {
  return roundToCurrency(amount, getCurrencyDecimalPlaces(currencyCode));
}

/**
 * Safely calculates percentage (e.g. 2.5% for Zakat or savings rate)
 */
export function safePercent(amount: number | string, percentageRate: number | string): number {
  const num = Number(amount) || 0;
  const rate = Number(percentageRate) || 0;
  return safeMul(num, safeDiv(rate, 100));
}
