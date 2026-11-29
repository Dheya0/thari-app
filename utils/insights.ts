/**
 * THARI Financial Application — Rule-Based Financial Insights Engine
 * Derives deterministic, data-driven observations from the user's actual numbers.
 * No randomness, no AI calls — pure functions over state, fully unit-testable.
 * Philosophy: quiet, few (max 3), actionable, and always grounded in real figures.
 */

import { formatFinancialNumber } from './formatters';

export type InsightSeverity = 'positive' | 'neutral' | 'warning';

export interface FinancialInsight {
  id: string;
  severity: InsightSeverity;
  icon: 'TrendingUp' | 'AlertTriangle' | 'PieChart' | 'Sparkles' | 'ShieldCheck' | 'Info';
  textAr: string;
  textEn: string;
}

export interface DeriveInsightsInput {
  language?: 'ar' | 'en';
  currencySymbol: string;
  monthlyIncome: number;
  monthlyExpense: number;
  /** Net (income - expense) of the previous calendar month; ignored when hasPreviousMonthData is false */
  previousMonthNet: number;
  hasPreviousMonthData: boolean;
  /** Largest expense category this month, in the display currency */
  topExpenseCategory?: { name: string; amount: number } | null;
  /** Optional: liquidity runway in days from the cashflow engine */
  runwayDays?: number | null;
  maxInsights?: number;
}

/**
 * Derives up to maxInsights (default 3) financial insights from the given data.
 */
export function deriveFinancialInsights(input: DeriveInsightsInput): FinancialInsight[] {
  const {
    language = 'ar',
    currencySymbol,
    monthlyIncome,
    monthlyExpense,
    previousMonthNet,
    hasPreviousMonthData,
    topExpenseCategory,
    runwayDays,
    maxInsights = 3,
  } = input;

  const isEn = language === 'en';
  const out: FinancialInsight[] = [];
  const fmt = (n: number) => formatFinancialNumber(Math.round(n));
  const currentNet = monthlyIncome - monthlyExpense;

  // 1. Savings rate — the core discipline metric
  if (monthlyIncome > 0) {
    const savingsRate = Math.round((currentNet / monthlyIncome) * 100);
    if (savingsRate >= 20) {
      out.push({
        id: 'savings-rate-high',
        severity: 'positive',
        icon: 'TrendingUp',
        textAr: `معدل ادخارك هذا الشهر ${savingsRate}% — انضباط مالي ممتاز، حافظ على هذا الإيقاع.`,
        textEn: `Your savings rate this month is ${savingsRate}% — excellent discipline, keep this pace.`,
      });
    } else if (savingsRate >= 0) {
      out.push({
        id: 'savings-rate-low',
        severity: 'neutral',
        icon: 'Info',
        textAr: `معدل ادخارك ${savingsRate}% فقط من دخلك. النطاق الصحي المعتمد 20% — تحقق ${fmt(monthlyIncome * 0.2 - currentNet)} ${currencySymbol} إضافية شهرياً.`,
        textEn: `Your savings rate is only ${savingsRate}% of income. The healthy benchmark is 20% — an extra ${fmt(monthlyIncome * 0.2 - currentNet)} ${currencySymbol} per month gets you there.`,
      });
    } else {
      out.push({
        id: 'overspend',
        severity: 'warning',
        icon: 'AlertTriangle',
        textAr: `إنفاقك هذا الشهر تجاوز دخلك بمقدار ${fmt(monthlyExpense - monthlyIncome)} ${currencySymbol}. راجع أكبر البنود أدناه قبل نهاية الشهر.`,
        textEn: `Your spending exceeded income by ${fmt(monthlyExpense - monthlyIncome)} ${currencySymbol} this month. Review your largest items before month end.`,
      });
    }
  }

  // 2. Month-over-month net trend
  if (hasPreviousMonthData && previousMonthNet > 0 && currentNet < previousMonthNet) {
    const drop = previousMonthNet - currentNet;
    out.push({
      id: 'net-decline',
      severity: 'warning',
      icon: 'TrendingUp',
      textAr: `صافي حركتك انخفض ${fmt(drop)} ${currencySymbol} مقارنة بالشهر الماضي.`,
      textEn: `Your net movement dropped ${fmt(drop)} ${currencySymbol} versus last month.`,
    });
  } else if (hasPreviousMonthData && previousMonthNet >= 0 && currentNet > previousMonthNet) {
    out.push({
      id: 'net-improvement',
      severity: 'positive',
      icon: 'Sparkles',
      textAr: `تحسّن صافي حركتك بمقدار ${fmt(currentNet - previousMonthNet)} ${currencySymbol} مقارنة بالشهر الماضي.`,
      textEn: `Your net movement improved by ${fmt(currentNet - previousMonthNet)} ${currencySymbol} versus last month.`,
    });
  }

  // 3. Expense concentration in one category
  if (topExpenseCategory && topExpenseCategory.name && monthlyExpense > 0) {
    const share = Math.round((topExpenseCategory.amount / monthlyExpense) * 100);
    if (share >= 40) {
      out.push({
        id: 'category-concentration',
        severity: share >= 60 ? 'warning' : 'neutral',
        icon: 'PieChart',
        textAr: `"${topExpenseCategory.name}" تستحوذ على ${share}% من إنفاقك هذا الشهر (${fmt(topExpenseCategory.amount)} ${currencySymbol}).`,
        textEn: `"${topExpenseCategory.name}" takes ${share}% of your spending this month (${fmt(topExpenseCategory.amount)} ${currencySymbol}).`,
      });
    }
  }

  // 4. Liquidity runway
  if (typeof runwayDays === 'number' && runwayDays > 0) {
    if (runwayDays < 30) {
      out.push({
        id: 'runway-short',
        severity: runwayDays < 15 ? 'warning' : 'neutral',
        icon: 'ShieldCheck',
        textAr: `سيولتك الحالية تكفي لتغطية نفقاتك المعتادة لمدة ~${runwayDays} يوماً فقط.`,
        textEn: `Your current liquidity covers your usual spending for only ~${runwayDays} days.`,
      });
    } else if (runwayDays >= 90) {
      out.push({
        id: 'runway-strong',
        severity: 'positive',
        icon: 'ShieldCheck',
        textAr: `مدة أمانك المالي تتجاوز 90 يوماً — وسادة سيولة قوية.`,
        textEn: `Your financial runway exceeds 90 days — a strong liquidity cushion.`,
      });
    }
  }

  // Quiet by design: at most maxInsights items
  return out.slice(0, maxInsights);
}
