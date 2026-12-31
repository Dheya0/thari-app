import { Debt, DebtPayment, DebtStatus } from '../types';
import { safeAdd, safeSub, safeMul, safeDiv, roundToCurrency, roundForCurrency } from './mathPrecision';
import { formatLocalDateOnly } from './formatters';
import { parseDateOnly } from '../services/recurringService';
import { convertCurrency, DEFAULT_EXCHANGE_RATES } from '../constants';

const toLocalMidnightMs = (dateStr: string): number => {
  const clean = (dateStr || '').slice(0, 10);
  const { year, month, day } = parseDateOnly(clean);
  return new Date(year, month, day).getTime();
};

export interface DebtCalculation {
  originalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  progressPercent: number;
  status: DebtStatus;
  statusLabel: string;
  statusColor: 'emerald' | 'amber' | 'rose' | 'blue';
  isOverdue: boolean;
  daysDiff?: number;
  paymentsCount: number;
}

export interface DebtCurrencyTotals {
  toMeRemaining: number;
  onMeRemaining: number;
  net: number;
}

export interface PersonDebtSummary {
  personName: string;
  personPhone?: string;
  personTag?: 'individual' | 'friend' | 'family' | 'customer' | 'supplier';
  totalOwedToMeOriginal: number;
  totalOwedToMePaid: number;
  totalOwedToMeRemaining: number;
  totalIOweOriginal: number;
  totalIOwePaid: number;
  totalIOweRemaining: number;
  netBalance: number; // remaining to_me - remaining on_me (in targetCurrencyCode when provided)
  netStatus: 'receivable' | 'payable' | 'settled';
  currencyCode?: string;
  hasMixedCurrencies?: boolean;
  byCurrency?: Record<string, DebtCurrencyTotals>;
  debts: Debt[];
  allPayments: DebtPayment[];
  activeDebtsCount: number;
  settledDebtsCount: number;
}

export interface OverallDebtStats {
  totalIOweRemaining: number;
  totalOwedToMeRemaining: number;
  totalOriginalIOwe: number;
  totalOriginalOwedToMe: number;
  totalPaidIOwe: number;
  totalPaidOwedToMe: number;
  activeCount: number;
  overdueCount: number;
  settledCount: number;
  partialCount: number;
  uniquePersonsCount: number;
  currencyCode?: string;
  hasMixedCurrencies?: boolean;
  byCurrency?: Record<string, DebtCurrencyTotals>;
}

/**
 * Calculates remaining balance for a debt
 */
export const getDebtRemaining = (debt: Debt): number => {
  const original = Number(debt.originalAmount || debt.amount) || 0;
  const paid = Number(debt.paidAmount) || 0;
  return roundForCurrency(Math.max(0, safeSub(original, paid)), debt.currency);
};

/**
 * Returns full calculations and interpreted financial state for a single debt
 */
export const getDebtCalculations = (debt: Debt, language: 'ar' | 'en' = 'ar'): DebtCalculation => {
  const originalAmount = Number(debt.originalAmount || debt.amount) || 0;
  const paidAmount = Number(debt.paidAmount) || 0;
  const remainingAmount = roundForCurrency(Math.max(0, safeSub(originalAmount, paidAmount)), debt.currency);
  const progressPercent = originalAmount > 0
    ? Math.min(100, Math.max(0, safeMul(safeDiv(paidAmount, originalAmount), 100)))
    : 0;

  const paymentsCount = debt.payments?.length || (paidAmount > 0 ? 1 : 0);

  // Check if fully settled
  if (remainingAmount <= 0.001 || debt.isPaid || progressPercent >= 99.99) {
    return {
      originalAmount: roundForCurrency(originalAmount, debt.currency),
      paidAmount: roundForCurrency(paidAmount, debt.currency),
      remainingAmount: 0,
      progressPercent: 100,
      status: 'settled',
      statusLabel: language === 'en' ? 'Fully Settled' : 'مسدد بالكامل',
      statusColor: 'emerald',
      isOverdue: false,
      paymentsCount,
    };
  }

  // Check overdue strictly using local calendar YYYY-MM-DD strings
  const today = formatLocalDateOnly(new Date());
  const dueDateClean = debt.dueDate ? debt.dueDate.slice(0, 10) : '';
  const isOverdue = !!(dueDateClean && dueDateClean < today);

  if (isOverdue && dueDateClean) {
    const dueTime = toLocalMidnightMs(dueDateClean);
    const nowTime = toLocalMidnightMs(today);
    const daysDiff = Math.max(1, Math.round((nowTime - dueTime) / (1000 * 60 * 60 * 24)));
    return {
      originalAmount: roundForCurrency(originalAmount, debt.currency),
      paidAmount: roundForCurrency(paidAmount, debt.currency),
      remainingAmount,
      progressPercent: roundToCurrency(progressPercent),
      status: 'overdue',
      statusLabel: language === 'en' ? `Overdue (${daysDiff} d)` : `متأخر (${daysDiff} يوم)`,
      statusColor: 'rose',
      isOverdue: true,
      daysDiff,
      paymentsCount,
    };
  }

  // Partial or active
  if (paidAmount > 0) {
    return {
      originalAmount: roundForCurrency(originalAmount, debt.currency),
      paidAmount: roundForCurrency(paidAmount, debt.currency),
      remainingAmount,
      progressPercent: roundToCurrency(progressPercent),
      status: 'partial',
      statusLabel: language === 'en' ? 'Partially Paid' : 'مسدد جزئياً',
      statusColor: 'amber',
      isOverdue: false,
      paymentsCount,
    };
  }

  return {
    originalAmount: roundForCurrency(originalAmount, debt.currency),
    paidAmount: roundForCurrency(paidAmount, debt.currency),
    remainingAmount,
    progressPercent: 0,
    status: 'active',
    statusLabel: language === 'en' ? 'Active & Due' : 'قائم ومستحق',
    statusColor: 'blue',
    isOverdue: false,
    paymentsCount,
  };
};

/**
 * Aggregates debts by Person / Contact to produce a clean statement of account.
 * When targetCurrencyCode is provided, converts all amounts to targetCurrencyCode before summing
 * and preserves native per-currency balances in byCurrency.
 */
export const groupDebtsByPerson = (
  debts: Debt[],
  targetCurrencyCode?: string,
  exchangeRates: Record<string, number> = DEFAULT_EXCHANGE_RATES
): PersonDebtSummary[] => {
  const map = new Map<string, Debt[]>();

  for (const d of debts) {
    const key = (d.personName || 'بدون اسم').trim();
    if (!map.has(key)) {
      map.set(key, []);
    }
    map.get(key)!.push(d);
  }

  const summaries: PersonDebtSummary[] = [];

  for (const [personName, personDebts] of map.entries()) {
    let totalOwedToMeOriginal = 0;
    let totalOwedToMePaid = 0;
    let totalOwedToMeRemaining = 0;

    let totalIOweOriginal = 0;
    let totalIOwePaid = 0;
    let totalIOweRemaining = 0;

    let activeDebtsCount = 0;
    let settledDebtsCount = 0;
    const allPayments: DebtPayment[] = [];
    const byCurrency: Record<string, DebtCurrencyTotals> = {};
    const currenciesSeen = new Set<string>();

    const firstWithPhone = personDebts.find(d => d.personPhone);
    const firstWithTag = personDebts.find(d => d.personTag);

    for (const d of personDebts) {
      const debtCurr = d.currency || targetCurrencyCode || 'SAR';
      currenciesSeen.add(debtCurr);
      if (!byCurrency[debtCurr]) {
        byCurrency[debtCurr] = { toMeRemaining: 0, onMeRemaining: 0, net: 0 };
      }

      const calc = getDebtCalculations(d);
      if (calc.status === 'settled') {
        settledDebtsCount++;
      } else {
        activeDebtsCount++;
      }

      const conv = (amt: number) =>
        targetCurrencyCode ? convertCurrency(amt, debtCurr, targetCurrencyCode, exchangeRates) : amt;

      if (d.type === 'to_me') {
        totalOwedToMeOriginal = safeAdd(totalOwedToMeOriginal, conv(calc.originalAmount));
        totalOwedToMePaid = safeAdd(totalOwedToMePaid, conv(calc.paidAmount));
        totalOwedToMeRemaining = safeAdd(totalOwedToMeRemaining, conv(calc.remainingAmount));
        byCurrency[debtCurr].toMeRemaining = safeAdd(byCurrency[debtCurr].toMeRemaining, calc.remainingAmount);
      } else {
        totalIOweOriginal = safeAdd(totalIOweOriginal, conv(calc.originalAmount));
        totalIOwePaid = safeAdd(totalIOwePaid, conv(calc.paidAmount));
        totalIOweRemaining = safeAdd(totalIOweRemaining, conv(calc.remainingAmount));
        byCurrency[debtCurr].onMeRemaining = safeAdd(byCurrency[debtCurr].onMeRemaining, calc.remainingAmount);
      }
      byCurrency[debtCurr].net = roundForCurrency(
        safeSub(byCurrency[debtCurr].toMeRemaining, byCurrency[debtCurr].onMeRemaining),
        debtCurr
      );

      if (d.payments && d.payments.length > 0) {
        allPayments.push(...d.payments);
      }
    }

    // Sort payments newest first using safe local date comparison
    allPayments.sort((a, b) => toLocalMidnightMs(b.date || b.createdAt) - toLocalMidnightMs(a.date || a.createdAt));

    const roundOut = (v: number) => targetCurrencyCode ? roundForCurrency(v, targetCurrencyCode) : roundToCurrency(v);
    const netBalance = roundOut(safeSub(totalOwedToMeRemaining, totalIOweRemaining));
    let netStatus: 'receivable' | 'payable' | 'settled' = 'settled';
    if (netBalance > 0.001) {
      netStatus = 'receivable';
    } else if (netBalance < -0.001) {
      netStatus = 'payable';
    }

    summaries.push({
      personName,
      personPhone: firstWithPhone?.personPhone,
      personTag: firstWithTag?.personTag,
      totalOwedToMeOriginal: roundOut(totalOwedToMeOriginal),
      totalOwedToMePaid: roundOut(totalOwedToMePaid),
      totalOwedToMeRemaining: roundOut(totalOwedToMeRemaining),
      totalIOweOriginal: roundOut(totalIOweOriginal),
      totalIOwePaid: roundOut(totalIOwePaid),
      totalIOweRemaining: roundOut(totalIOweRemaining),
      netBalance,
      netStatus,
      currencyCode: targetCurrencyCode,
      hasMixedCurrencies: currenciesSeen.size > 1,
      byCurrency,
      debts: personDebts.sort((a, b) => (a.isPaid === b.isPaid ? (Date.parse(b.createdAt) - Date.parse(a.createdAt)) : a.isPaid ? 1 : -1)),
      allPayments,
      activeDebtsCount,
      settledDebtsCount,
    });
  }

  return summaries.sort((a, b) => {
    const aHasActive = safeAdd(a.totalOwedToMeRemaining, a.totalIOweRemaining) > 0;
    const bHasActive = safeAdd(b.totalOwedToMeRemaining, b.totalIOweRemaining) > 0;
    if (aHasActive && !bHasActive) return -1;
    if (!aHasActive && bHasActive) return 1;
    return Math.abs(b.netBalance) - Math.abs(a.netBalance);
  });
};

/**
 * Returns overall global statistics for all debts.
 * When targetCurrencyCode is provided, converts all amounts to targetCurrencyCode before summing
 * and keeps exact native per-currency totals inside byCurrency.
 */
export const getOverallDebtStats = (
  debts: Debt[],
  targetCurrencyCode?: string,
  exchangeRates: Record<string, number> = DEFAULT_EXCHANGE_RATES
): OverallDebtStats => {
  let totalIOweRemaining = 0;
  let totalOwedToMeRemaining = 0;
  let totalOriginalIOwe = 0;
  let totalOriginalOwedToMe = 0;
  let totalPaidIOwe = 0;
  let totalPaidOwedToMe = 0;
  let activeCount = 0;
  let overdueCount = 0;
  let settledCount = 0;
  let partialCount = 0;

  const personsSet = new Set<string>();
  const currenciesSeen = new Set<string>();
  const byCurrency: Record<string, DebtCurrencyTotals> = {};

  for (const d of debts) {
    if (d.personName) personsSet.add(d.personName.trim());
    const debtCurr = d.currency || targetCurrencyCode || 'SAR';
    currenciesSeen.add(debtCurr);
    if (!byCurrency[debtCurr]) {
      byCurrency[debtCurr] = { toMeRemaining: 0, onMeRemaining: 0, net: 0 };
    }

    const calc = getDebtCalculations(d);

    if (calc.status === 'settled') {
      settledCount++;
    } else if (calc.status === 'overdue') {
      overdueCount++;
      activeCount++;
    } else if (calc.status === 'partial') {
      partialCount++;
      activeCount++;
    } else {
      activeCount++;
    }

    const conv = (amt: number) =>
      targetCurrencyCode ? convertCurrency(amt, debtCurr, targetCurrencyCode, exchangeRates) : amt;

    if (d.type === 'on_me') {
      totalOriginalIOwe = safeAdd(totalOriginalIOwe, conv(calc.originalAmount));
      totalPaidIOwe = safeAdd(totalPaidIOwe, conv(calc.paidAmount));
      totalIOweRemaining = safeAdd(totalIOweRemaining, conv(calc.remainingAmount));
      byCurrency[debtCurr].onMeRemaining = safeAdd(byCurrency[debtCurr].onMeRemaining, calc.remainingAmount);
    } else {
      totalOriginalOwedToMe = safeAdd(totalOriginalOwedToMe, conv(calc.originalAmount));
      totalPaidOwedToMe = safeAdd(totalPaidOwedToMe, conv(calc.paidAmount));
      totalOwedToMeRemaining = safeAdd(totalOwedToMeRemaining, conv(calc.remainingAmount));
      byCurrency[debtCurr].toMeRemaining = safeAdd(byCurrency[debtCurr].toMeRemaining, calc.remainingAmount);
    }
    byCurrency[debtCurr].net = roundForCurrency(
      safeSub(byCurrency[debtCurr].toMeRemaining, byCurrency[debtCurr].onMeRemaining),
      debtCurr
    );
  }

  const roundOut = (v: number) => targetCurrencyCode ? roundForCurrency(v, targetCurrencyCode) : roundToCurrency(v);

  return {
    totalIOweRemaining: roundOut(totalIOweRemaining),
    totalOwedToMeRemaining: roundOut(totalOwedToMeRemaining),
    totalOriginalIOwe: roundOut(totalOriginalIOwe),
    totalOriginalOwedToMe: roundOut(totalOriginalOwedToMe),
    totalPaidIOwe: roundOut(totalPaidIOwe),
    totalPaidOwedToMe: roundOut(totalPaidOwedToMe),
    activeCount,
    overdueCount,
    settledCount,
    partialCount,
    uniquePersonsCount: personsSet.size,
    currencyCode: targetCurrencyCode,
    hasMixedCurrencies: currenciesSeen.size > 1,
    byCurrency,
  };
};
