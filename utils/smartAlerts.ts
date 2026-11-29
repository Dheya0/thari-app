import { Budget, Transaction, Debt, Wallet, Category, Currency } from '../types';
import { convertCurrency } from '../constants';
import { formatLocalDateOnly } from './formatters';

export interface SmartAlertItem {
  id: string;
  type: 'critical' | 'warning' | 'info';
  category: 'budget_breach' | 'budget_warning' | 'debt_overdue' | 'debt_due_today' | 'debt_due_soon' | 'wallet_low';
  title: string;
  message: string;
  actionType?: 'pay_debt' | 'adjust_budget' | 'view_wallet';
  targetId?: string;
  debt?: Debt;
  budgetId?: string;
  amount?: number;
  currencyCode?: string;
}

export function computeSmartAlerts(
  budgets: Budget[],
  transactions: Transaction[],
  debts: Debt[],
  wallets: Wallet[],
  categories: Category[],
  currentCurrency: Currency,
  exchangeRates: Record<string, number>,
  dismissedIds: string[] = [],
  walletBalances?: Record<string, { currentBalance: number; currencyCode?: string }>
): SmartAlertItem[] {
  const list: SmartAlertItem[] = [];
  const dismissedSet = new Set(dismissedIds);

  // Build O(1) category lookup map
  const categoryMap = new Map<string, Category>();
  for (let i = 0; i < categories.length; i++) {
    categoryMap.set(categories[i].id, categories[i]);
  }

  // 1. Budget Alerts (Single-pass aggregation for current month's spending)
  const now = new Date();
  const currentYearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const currentMonthName = now.toLocaleDateString('ar-SA', { month: 'long' });

  if (budgets.length > 0) {
    const budgetCatIds = new Set(budgets.map(b => b.categoryId));
    const txsByCategory = new Map<string, Transaction[]>();

    for (let i = 0; i < transactions.length; i++) {
      const t = transactions[i];
      if (
        !t.isDeleted &&
        !t.isFinancing &&
        (t.type === 'expense' || t.type === 'transfer_to_goal') &&
        t.date &&
        t.date.startsWith(currentYearMonth) &&
        budgetCatIds.has(t.categoryId)
      ) {
        const arr = txsByCategory.get(t.categoryId);
        if (arr) arr.push(t);
        else txsByCategory.set(t.categoryId, [t]);
      }
    }

    budgets.forEach(b => {
      const categoryName = categoryMap.get(b.categoryId)?.name || 'تصنيف';
      const targetCurr = b.currencyCode || currentCurrency.code;
      const catTxs = txsByCategory.get(b.categoryId) || [];
      let spent = 0;
      for (let i = 0; i < catTxs.length; i++) {
        const t = catTxs[i];
        const txAmt = Number(t.amount) || 0;
        const txCurr = t.currency || currentCurrency.code;
        spent += convertCurrency(txAmt, txCurr, targetCurr, exchangeRates);
      }

      const percent = b.amount > 0 ? (spent / b.amount) * 100 : 0;
      const alertId100 = `b-breach-${b.categoryId}`;
      const alertId85 = `b-warn-${b.categoryId}`;

      if (percent >= 100 && !dismissedSet.has(alertId100)) {
        const overAmount = spent - b.amount;
        list.push({
          id: alertId100,
          type: 'critical',
          category: 'budget_breach',
          title: `تجاوز ميزانية ${categoryName}`,
          message: `تم استهلاك ${Math.round(percent)}% من السقف المحدد لشهر ${currentMonthName}، بتجاوز قدره ${Math.round(overAmount).toLocaleString()} ${targetCurr}.`,
          actionType: 'adjust_budget',
          targetId: b.categoryId,
          budgetId: b.categoryId,
          amount: overAmount,
          currencyCode: targetCurr
        });
      } else if (percent >= 85 && percent < 100 && !dismissedSet.has(alertId85)) {
        list.push({
          id: alertId85,
          type: 'warning',
          category: 'budget_warning',
          title: `اقتراب نفاد ميزانية ${categoryName}`,
          message: `وصل إنفاق الشهر الحالي إلى ${Math.round(percent)}% من السقف المعتمد. يرجى مراقبة المصروفات المتبقية.`,
          actionType: 'adjust_budget',
          targetId: b.categoryId,
          budgetId: b.categoryId
        });
      }
    });
  }

  // 2. Debts Due Dates & Overdue Alerts
  // Timezone-safe date-only math: parse YYYY-MM-DD as UTC and diff in whole days.
  // new Date('YYYY-MM-DD') UTC parsing combined with setHours(0,0,0,0) local shifts
  // the due date a full day at extreme UTC offsets (e.g. UTC-11 / UTC+14).
  const dateOnlyToUtcMs = (dateStr: string): number => {
    const [y, m, d] = (dateStr || '').split('-').map(Number);
    return Date.UTC(y || 1970, (m || 1) - 1, d || 1);
  };
  const todayMs = dateOnlyToUtcMs(formatLocalDateOnly(new Date()));

  for (let i = 0; i < debts.length; i++) {
    const d = debts[i];
    if (d.isPaid || !d.dueDate) continue;

    const diffDays = Math.round((dateOnlyToUtcMs(d.dueDate) - todayMs) / 86400000);
    const isToMe = d.type === 'to_me';
    const debtId = `debt-${d.id}`;
    const remaining = Math.round((d.amount || d.originalAmount || 0) - (d.paidAmount || 0));

    if (diffDays < 0) {
      const alertId = `${debtId}-overdue`;
      if (!dismissedSet.has(alertId)) {
        list.push({
          id: alertId,
          type: 'critical',
          category: 'debt_overdue',
          title: isToMe ? `تأخر سداد دين لك` : `دين متأخر عليك`,
          message: isToMe
            ? `تأخر "${d.personName}" في سداد المستحق بمقدار ${Math.abs(diffDays)} يوماً (${remaining.toLocaleString()} ${d.currency}).`
            : `تجاوزت تاريخ استحقاق سداد دينك لـ "${d.personName}" بمقدار ${Math.abs(diffDays)} يوماً.`,
          actionType: isToMe ? undefined : 'pay_debt',
          debt: d,
          targetId: d.id
        });
      }
    } else if (diffDays === 0) {
      const alertId = `${debtId}-today`;
      if (!dismissedSet.has(alertId)) {
        list.push({
          id: alertId,
          type: 'warning',
          category: 'debt_due_today',
          title: isToMe ? `موعد استحقاق دين لك اليوم` : `موعد سداد دين عليك اليوم`,
          message: isToMe
            ? `اليوم موعد تحصيل دين "${d.personName}" بمبلغ ${remaining.toLocaleString()} ${d.currency}.`
            : `اليوم موعد سداد دينك لـ "${d.personName}" بمبلغ ${remaining.toLocaleString()} ${d.currency}.`,
          actionType: isToMe ? undefined : 'pay_debt',
          debt: d,
          targetId: d.id
        });
      }
    } else if (diffDays <= 3) {
      const alertId = `${debtId}-3days`;
      if (!dismissedSet.has(alertId)) {
        list.push({
          id: alertId,
          type: 'warning',
          category: 'debt_due_soon',
          title: isToMe ? `استحقاق دين لك خلال ${diffDays} أيام` : `استحقاق دين عليك خلال ${diffDays} أيام`,
          message: isToMe
            ? `موعد استحقاق دين "${d.personName}" خلال ${diffDays} أيام (${d.dueDate}).`
            : `موعد سداد دينك لـ "${d.personName}" خلال ${diffDays} أيام. تأكد من توفر الرصيد.`,
          actionType: isToMe ? undefined : 'pay_debt',
          debt: d,
          targetId: d.id
        });
      }
    } else if (diffDays <= 7) {
      const alertId = `${debtId}-7days`;
      if (!dismissedSet.has(alertId)) {
        list.push({
          id: alertId,
          type: 'info',
          category: 'debt_due_soon',
          title: `تذكير استحقاق قادم (خلال أسبوع)`,
          message: `دين "${d.personName}" مستحق بتاريخ ${d.dueDate} (${remaining.toLocaleString()} ${d.currency}).`,
          actionType: isToMe ? undefined : 'pay_debt',
          debt: d,
          targetId: d.id
        });
      }
    }
  }

  // 3. Low Wallet Balance Alerts (Uses live computed balances)
  for (let i = 0; i < wallets.length; i++) {
    const w = wallets[i];
    const liveBal = walletBalances?.[w.id]?.currentBalance ?? (w.currentBalance !== undefined ? w.currentBalance : (w.openingBalance || 0));
    const alertId = `wallet-low-${w.id}`;
    if (liveBal <= 0 && !dismissedSet.has(alertId)) {
      list.push({
        id: alertId,
        type: 'critical',
        category: 'wallet_low',
        title: `نفاد رصيد محفظة ${w.name}`,
        message: `رصيد المحفظة حالياً (${Math.round(liveBal).toLocaleString()} ${w.currencyCode}). قد يؤدي ذلك لعجز عند سداد الالتزامات.`,
        actionType: 'view_wallet',
        targetId: w.id
      });
    }
  }

  return list;
}
