/**
 * THARI Financial Suite — Cashflow Forecasting & Liquidity Runway Engine
 * Provides accurate multi-currency future balance projections (30/60/90 days),
 * moving average daily burn rates, and conservative Safe-to-Spend runway calculations.
 */

import { Wallet, Transaction, RecurringRule, Debt, Budget, Currency } from '../types';
import { convertCurrency } from '../constants';
import { formatLocalDateOnly } from '../utils/formatters';
import { safeAdd, safeSub, safeMul, safeDiv } from '../utils/mathPrecision';
import { calculateNextDate, parseDateOnly } from './recurringService';
import { calculateWalletBalances } from './balanceEngine';

export interface CashflowDayPoint {
  date: string;
  dayIndex: number; // 1 to 30/60/90
  dayNameAr: string;
  openingBalance: number;
  projectedIncome: number;
  projectedExpense: number;
  netChange: number;
  closingBalance: number;
  events: {
    title: string;
    amount: number;
    type: 'income' | 'expense' | 'debt_payable' | 'debt_receivable' | 'recurring';
    currency: string;
  }[];
}

export interface SafeToSpendMetrics {
  availableLiquidity: number;
  confirmedIncomeInPeriod: number;
  committedRecurringExpensesInPeriod?: number;
  committedBudgetsInPeriod: number;
  duePayablesInPeriod: number;
  undatedPayablesTotal?: number;
  simulatedReceivablesInPeriod: number;
  safeToSpendTotal: number;
  safeToSpendDaily: number;
  dailyBurnRate: number;
  runwayDays: number; // How many days liquidity lasts with zero new income
  healthStatus: 'healthy' | 'warning' | 'critical';
  currencyCode: string;
  currencySymbol: string;
}

export interface CashflowSimulationOptions {
  days: 30 | 60 | 90;
  wallets: Wallet[];
  transactions: Transaction[];
  recurringRules: RecurringRule[];
  debts: Debt[];
  budgets: Budget[];
  exchangeRates: Record<string, number>;
  baseCurrency: Currency;
  filterCurrencyCode?: string | null; // null for consolidated base currency
  whatIfExpenseAmount?: number;
  includeReceivablesInWhatIf?: boolean;
}

/**
 * Counts exact scheduled occurrences of a recurring rule in [startStr, endStr] (local YYYY-MM-DD).
 */
function countRuleOccurrencesInWindow(rule: RecurringRule, startStr: string, endStr: string): number {
  if (!rule.isActive) return 0;
  let current = (rule.nextOccurrence || rule.startDate || '').slice(0, 10);
  if (!current) return 0;
  let count = 0;
  let guard = 0;
  while (current <= endStr && guard < 400) {
    if (rule.endDate && current > rule.endDate) break;
    if (current >= startStr) {
      count++;
    }
    const next = calculateNextDate(current, rule.frequency, rule.startDate);
    if (next <= current) break;
    current = next;
    guard++;
  }
  return count;
}

/**
 * Calculates the 30-day moving average daily expenditure (optionally excluding recurring entries).
 */
export function calculateMovingAverageDailySpend(
  transactions: Transaction[],
  wallets: Wallet[],
  exchangeRates: Record<string, number>,
  targetCurrencyCode: string,
  excludeRecurring: boolean = false
): number {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 30);
  const thirtyDaysAgoStr = formatLocalDateOnly(thirtyDaysAgo);

  const relevantExpenses = (transactions || []).filter(t => {
    if (t.isDeleted) return false;
    if (t.type !== 'expense') return false;
    if (t.isFinancing) return false;
    if (excludeRecurring && t.recurrenceId) return false;
    return (t.date || '').slice(0, 10) >= thirtyDaysAgoStr;
  });

  if (relevantExpenses.length === 0) return 0;

  const totalExpenseInTarget = relevantExpenses.reduce((sum, t) => {
    const txCurrency = t.currency || t.walletCurrency || targetCurrencyCode;
    const amountInTarget = convertCurrency(Number(t.amount) || 0, txCurrency, targetCurrencyCode, exchangeRates);
    return safeAdd(sum, amountInTarget);
  }, 0);

  return safeDiv(totalExpenseInTarget, 30);
}

/**
 * Computes the strict Safe-to-Spend Runway metrics from Core Ledger balances
 */
export function calculateSafeToSpend(
  options: CashflowSimulationOptions
): SafeToSpendMetrics {
  const {
    days,
    wallets,
    transactions,
    recurringRules,
    debts,
    budgets,
    exchangeRates,
    baseCurrency,
    filterCurrencyCode,
    includeReceivablesInWhatIf = false
  } = options;

  const targetCode = filterCurrencyCode || baseCurrency.code;
  const targetSymbol = filterCurrencyCode
    ? (wallets.find(w => w.currencyCode === filterCurrencyCode)?.currencyCode || filterCurrencyCode)
    : baseCurrency.symbol;

  // 1. Available Liquidity strictly from Core Ledger (never stale raw wallet fields)
  const ledgerBalances = calculateWalletBalances(wallets, transactions, exchangeRates, debts);
  const relevantWallets = filterCurrencyCode
    ? wallets.filter(w => w.currencyCode === filterCurrencyCode)
    : wallets;

  const availableLiquidity = relevantWallets.reduce((sum, w) => {
    const bal = ledgerBalances[w.id]?.currentBalance ?? (Number(w.openingBalance) || 0);
    const converted = convertCurrency(bal, w.currencyCode, targetCode, exchangeRates);
    return safeAdd(sum, converted);
  }, 0);

  const now = new Date();
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const horizonDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
  const windowStartStr = formatLocalDateOnly(tomorrow);
  const horizonDateStr = formatLocalDateOnly(horizonDate);
  const currentMonthPrefix = formatLocalDateOnly(now).slice(0, 7);

  // 2. Confirmed Recurring Incomes & Expenses using real scheduled occurrence dates
  let confirmedIncomeInPeriod = 0;
  let committedRecurringExpensesInPeriod = 0;
  (recurringRules || []).forEach(r => {
    if (!r.isActive) return;
    const occurrences = countRuleOccurrencesInWindow(r, windowStartStr, horizonDateStr);
    if (occurrences <= 0) return;
    const rCurr = r.currency || targetCode;
    const amountInTarget = convertCurrency(r.amount, rCurr, targetCode, exchangeRates);
    if (r.type === 'income') {
      confirmedIncomeInPeriod = safeAdd(confirmedIncomeInPeriod, safeMul(amountInTarget, occurrences));
    } else if (r.type === 'expense') {
      committedRecurringExpensesInPeriod = safeAdd(committedRecurringExpensesInPeriod, safeMul(amountInTarget, occurrences));
    }
  });

  // 3. Committed Budgets over period — subtract already-spent current-month amounts to avoid double-counting
  const spentThisMonthByCategory: Record<string, number> = {};
  (transactions || []).forEach(t => {
    if (t.isDeleted || t.isFinancing || t.type !== 'expense') return;
    if (!(t.date || '').startsWith(currentMonthPrefix)) return;
    const txCurr = t.currency || t.walletCurrency || targetCode;
    const conv = convertCurrency(Number(t.amount) || 0, txCurr, targetCode, exchangeRates);
    spentThisMonthByCategory[t.categoryId] = safeAdd(spentThisMonthByCategory[t.categoryId] || 0, conv);
  });

  const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const remainingDaysInMonth = Math.max(0, lastDayOfMonth - now.getDate());
  const daysBeyondThisMonth = Math.max(0, days - remainingDaysInMonth);

  let committedBudgetsInPeriod = 0;
  (budgets || []).forEach(b => {
    const bCurr = b.currencyCode || baseCurrency.code || targetCode;
    const monthlyAmtInTarget = convertCurrency(b.amount, bCurr, targetCode, exchangeRates);
    const alreadySpent = spentThisMonthByCategory[b.categoryId] || 0;
    const remainingCurrentMonth = Math.max(0, safeSub(monthlyAmtInTarget, alreadySpent));
    const currentMonthPortion = remainingDaysInMonth > 0
      ? safeMul(remainingCurrentMonth, Math.min(1, safeDiv(days, remainingDaysInMonth)))
      : 0;
    const futureMonthsPortion = daysBeyondThisMonth > 0
      ? safeMul(safeDiv(monthlyAmtInTarget, 30), daysBeyondThisMonth)
      : 0;
    committedBudgetsInPeriod = safeAdd(committedBudgetsInPeriod, currentMonthPortion, futureMonthsPortion);
  });

  // 4. Due Payables (الديون التي عليّ) — only count debts with a dueDate inside horizon (or overdue)
  let duePayablesInPeriod = 0;
  let undatedPayablesTotal = 0;
  let simulatedReceivablesInPeriod = 0;

  (debts || []).forEach(d => {
    if (d.isPaid) return;
    const remaining = Math.max(0, safeSub(Number(d.originalAmount || d.amount) || 0, Number(d.paidAmount) || 0));
    if (remaining <= 0) return;

    const debtCurr = d.currency || targetCode;
    const remainingInTarget = convertCurrency(remaining, debtCurr, targetCode, exchangeRates);
    const dueDateClean = d.dueDate ? d.dueDate.slice(0, 10) : '';

    if (!dueDateClean) {
      if (d.type === 'on_me') {
        undatedPayablesTotal = safeAdd(undatedPayablesTotal, remainingInTarget);
      }
      return;
    }

    if (dueDateClean <= horizonDateStr) {
      if (d.type === 'on_me') {
        duePayablesInPeriod = safeAdd(duePayablesInPeriod, remainingInTarget);
      } else if (d.type === 'to_me') {
        simulatedReceivablesInPeriod = safeAdd(simulatedReceivablesInPeriod, remainingInTarget);
      }
    }
  });

  // Safe-to-Spend formula — preserve true negative shortfall (never silently clamp to 0)
  const effectiveInflow = safeAdd(confirmedIncomeInPeriod, includeReceivablesInWhatIf ? simulatedReceivablesInPeriod : 0);
  const committedOutflows = safeAdd(committedBudgetsInPeriod, committedRecurringExpensesInPeriod, duePayablesInPeriod);
  const safeToSpendTotal = safeSub(safeAdd(availableLiquidity, effectiveInflow), committedOutflows);
  const safeToSpendDaily = safeDiv(safeToSpendTotal, days);

  // Daily burn rate from historical moving average
  const dailyBurnRate = calculateMovingAverageDailySpend(transactions, wallets, exchangeRates, targetCode, false);

  // Liquidity Runway in days
  const effectiveDailyExpense = Math.max(
    dailyBurnRate,
    safeDiv(safeAdd(committedBudgetsInPeriod, committedRecurringExpensesInPeriod), days),
    1
  );
  const runwayDays = Math.max(0, Math.round(safeDiv(availableLiquidity, effectiveDailyExpense)));

  // Health Status determination
  let healthStatus: 'healthy' | 'warning' | 'critical' = 'healthy';
  if (safeToSpendTotal < 0 || availableLiquidity < duePayablesInPeriod || runwayDays < 15) {
    healthStatus = 'critical';
  } else if (runwayDays < 30 || safeToSpendTotal < (availableLiquidity * 0.2)) {
    healthStatus = 'warning';
  }

  return {
    availableLiquidity,
    confirmedIncomeInPeriod,
    committedRecurringExpensesInPeriod,
    committedBudgetsInPeriod,
    duePayablesInPeriod,
    undatedPayablesTotal,
    simulatedReceivablesInPeriod,
    safeToSpendTotal,
    safeToSpendDaily,
    dailyBurnRate,
    runwayDays,
    healthStatus,
    currencyCode: targetCode,
    currencySymbol: targetSymbol,
  };
}

/**
 * Generates day-by-day cashflow trajectory using local dates and actual scheduled events
 */
export function generateCashflowTrajectory(
  options: CashflowSimulationOptions
): CashflowDayPoint[] {
  const {
    days,
    wallets,
    transactions,
    recurringRules,
    debts,
    exchangeRates,
    baseCurrency,
    filterCurrencyCode,
    whatIfExpenseAmount = 0,
    includeReceivablesInWhatIf = false
  } = options;

  const targetCode = filterCurrencyCode || baseCurrency.code;
  const metrics = calculateSafeToSpend(options);

  let currentBalance = safeSub(metrics.availableLiquidity, whatIfExpenseAmount > 0 ? whatIfExpenseAmount : 0);

  const activeRules = (recurringRules || []).filter(r => r.isActive);
  const activeDebts = (debts || []).filter(d => !d.isPaid && d.dueDate);

  // Discretionary daily burn excludes recurring-rule transactions so scheduled expenses aren't double-counted
  const hasActiveRecurringExpense = activeRules.some(r => r.type === 'expense');
  const discretionaryDailyBurn = Math.max(
    0,
    calculateMovingAverageDailySpend(transactions, wallets, exchangeRates, targetCode, hasActiveRecurringExpense)
  );

  const trajectory: CashflowDayPoint[] = [];
  const now = new Date();
  const arabicDayNames = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

  for (let i = 1; i <= days; i++) {
    const dayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const dayStr = formatLocalDateOnly(dayDate);
    const dayOfWeek = arabicDayNames[dayDate.getDay()];

    const opening = currentBalance;
    let dayIncome = 0;
    let dayExpense = discretionaryDailyBurn;
    const events: CashflowDayPoint['events'] = [];

    if (discretionaryDailyBurn > 0) {
      events.push({
        title: 'المتوسط اليومي للمصاريف غير المتكررة',
        amount: discretionaryDailyBurn,
        type: 'expense',
        currency: targetCode
      });
    }

    // Check recurring rules scheduled for this date using local date parsing
    activeRules.forEach(rule => {
      if (rule.endDate && dayStr > rule.endDate) return;
      const startClean = (rule.startDate || '').slice(0, 10);
      if (startClean && dayStr < startClean) return;

      const { year: rY, month: rM, day: ruleDay } = parseDateOnly(startClean || dayStr);
      const startLocalDate = new Date(rY, rM, ruleDay);
      let isMatch = false;
      if (rule.frequency === 'daily') isMatch = true;
      else if (rule.frequency === 'weekly' && dayDate.getDay() === startLocalDate.getDay()) isMatch = true;
      else if (rule.frequency === 'monthly' && dayDate.getDate() === Math.min(ruleDay, new Date(dayDate.getFullYear(), dayDate.getMonth() + 1, 0).getDate())) isMatch = true;
      else if (rule.frequency === 'yearly' && dayDate.getMonth() === rM && dayDate.getDate() === Math.min(ruleDay, new Date(dayDate.getFullYear(), rM + 1, 0).getDate())) isMatch = true;

      if (isMatch) {
        const amt = convertCurrency(rule.amount, rule.currency || targetCode, targetCode, exchangeRates);
        if (rule.type === 'income') {
          dayIncome = safeAdd(dayIncome, amt);
          events.push({
            title: rule.description || 'دخل دوري مجدول',
            amount: amt,
            type: 'income',
            currency: rule.currency || targetCode
          });
        } else if (rule.type === 'expense') {
          dayExpense = safeAdd(dayExpense, amt);
          events.push({
            title: rule.description || 'مصروف دوري مجدول',
            amount: amt,
            type: 'expense',
            currency: rule.currency || targetCode
          });
        }
      }
    });

    // Check debts due on this day
    activeDebts.forEach(d => {
      if ((d.dueDate || '').slice(0, 10) === dayStr) {
        const remaining = Math.max(0, safeSub(Number(d.originalAmount || d.amount) || 0, Number(d.paidAmount) || 0));
        if (remaining <= 0) return;
        const amt = convertCurrency(remaining, d.currency || targetCode, targetCode, exchangeRates);

        if (d.type === 'on_me') {
          dayExpense = safeAdd(dayExpense, amt);
          events.push({
            title: `استحقاق دين لـ "${d.personName}"`,
            amount: amt,
            type: 'debt_payable',
            currency: d.currency || targetCode
          });
        } else if (d.type === 'to_me' && includeReceivablesInWhatIf) {
          dayIncome = safeAdd(dayIncome, amt);
          events.push({
            title: `محاكاة تحصيل دين من "${d.personName}"`,
            amount: amt,
            type: 'debt_receivable',
            currency: d.currency || targetCode
          });
        }
      }
    });

    const netChange = safeSub(dayIncome, dayExpense);
    currentBalance = safeAdd(opening, netChange);

    trajectory.push({
      date: dayStr,
      dayIndex: i,
      dayNameAr: dayOfWeek,
      openingBalance: opening,
      projectedIncome: dayIncome,
      projectedExpense: dayExpense,
      netChange,
      closingBalance: currentBalance,
      events
    });
  }

  return trajectory;
}
