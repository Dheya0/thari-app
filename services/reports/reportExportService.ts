import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { ReportModel, ReportType } from './reportTypes';
import { formatLocalDateOnly } from '../../utils/formatters';

function escapeCSV(val: any): string {
  const str = String(val ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function escHtml(val: unknown): string {
  if (val === null || val === undefined) return '';
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Builds a structured, multi-section CSV file for Excel supporting all 6 report types
 */
export function buildExcelReportCSV(model: ReportModel): string {
  const {
    metadata,
    reportType,
    account,
    scope,
    kpis,
    currencyBreakdown,
    expenseCategories,
    incomeCategories,
    walletSummaries,
    transactions,
    budgets = [],
    debts,
    goals,
  } = model;

  const lines: string[] = [];
  const baseSymbol = scope.baseCurrency.symbol;
  const isSummary = reportType === 'summary';

  const typeTitles: Record<ReportType, string> = {
    summary: 'الملخص المالي التنفيذي العام',
    detailed: 'كشف حساب العمليات والقيود التفصيلي',
    category: 'تقرير تحليل الميزانية ومطابقة الإنفاق الفعلي',
    wealth: 'تقرير صافي الثروة وتوزيع المحافظ والعملات',
    debts: 'كشف الذمم والديون والالتزامات المالية',
    savings_goals: 'تقرير الأهداف المالية ومتابعة المدخرات',
  };

  const reportTitleAr = typeTitles[reportType] || 'تقرير ثري المالي';

  // Section 1: Official Header & Metadata
  lines.push(`========================================================================================================`);
  lines.push(`تطبيق ثـري المالي - ${reportTitleAr} | THARI Financial Report`);
  lines.push(`========================================================================================================`);
  lines.push(`معرف التقرير (Report ID),${escapeCSV(metadata.reportId)},البصمة الرقمية (Fingerprint),${escapeCSV(metadata.fingerprint)}`);
  lines.push(`صاحب الحساب,${escapeCSV(account.name)},نوع الحساب,${escapeCSV(account.accountTypeAr)},تاريخ وتوقيت الإصدار,${escapeCSV(`${metadata.generatedAtFormattedAr} - ${metadata.generatedTimeFormattedAr}`)}`);
  lines.push(`نطاق التقرير,${escapeCSV(scope.walletNameAr)},العملة المحددة,${escapeCSV(scope.currencyFilter ? `${scope.currencyMetadata?.nameAr} (${scope.currencyMetadata?.code})` : `متعدد العملات (تقييم بـ ${scope.baseCurrency.code})`)},الفترة الزمنية,${escapeCSV(scope.periodLabelAr)}`);
  lines.push(`--------------------------------------------------------------------------------------------------------`);

  // Section 2: Executive KPI Matrix
  lines.push(`المؤشرات المالية الرئيسية:`);
  lines.push(`الرصيد الافتتاحي للفترة,${Math.round(kpis.openingBalance).toLocaleString()} ${baseSymbol}`);
  lines.push(`إجمالي الواردات (المقبوضات),+${Math.round(kpis.totalIncome).toLocaleString()} ${baseSymbol},عدد عمليات الدخل,${kpis.incomeCount} حركة`);
  lines.push(`إجمالي المنصرفات (المصروفات),-${Math.round(kpis.totalExpense).toLocaleString()} ${baseSymbol},عدد عمليات الصرف,${kpis.expenseCount + kpis.transferCount} حركة`);
  lines.push(`صافي الفائض / العجز المالي,${Math.round(kpis.netSavings).toLocaleString()} ${baseSymbol},معدل الادخار,${kpis.savingsRatePercent}%`);
  lines.push(`الرصيد الختامي للفترة,${Math.round(kpis.closingBalance).toLocaleString()} ${baseSymbol},إجمالي عدد الحركات,${kpis.totalTransactions} حركة`);
  lines.push(`--------------------------------------------------------------------------------------------------------`);

  // Section 3: Specialized Data depending on ReportType

  // 3A: Budgets & Category Analysis
  if (reportType === 'category' || budgets.length > 0) {
    if (budgets.length > 0) {
      lines.push(`جدول متابعة الميزانيات المحددة والإنفاق الفعلي:`);
      lines.push(`التصنيف,الميزانية المعتمدة (${baseSymbol}),الإنفاق الفعلي (${baseSymbol}),المتبقي (${baseSymbol}),نسبة الاستهلاك,الحالة`);
      budgets.forEach(b => {
        lines.push(
          `${escapeCSV(b.categoryName)},${Math.round(b.budgetAmount).toLocaleString()},${Math.round(b.spentAmount).toLocaleString()},${Math.round(b.remainingAmount).toLocaleString()},${b.percentageUsed.toFixed(1)}%,${escapeCSV(b.statusLabelAr)}`
        );
      });
      lines.push(`--------------------------------------------------------------------------------------------------------`);
    }
  }

  // 3B: Debts & Liabilities Statement
  if (reportType === 'debts' || (debts && debts.items.length > 0)) {
    if (debts) {
      lines.push(`ملخص الذمم والديون:`);
      lines.push(`إجمالي ديون لي (مستحقات),+${Math.round(debts.totalReceivable).toLocaleString()} ${baseSymbol},إجمالي ديون علي (التزامات),-${Math.round(debts.totalPayable).toLocaleString()} ${baseSymbol},صافي الموقف,${Math.round(debts.netDebtPosition).toLocaleString()} ${baseSymbol}`);
      lines.push(`كشف القيود والذمم:`);
      lines.push(`الطرف / الاسم,النوع,المبلغ الأصلي,المدفوع / المسدد,المتبقي بالعملة,المعادل بـ (${baseSymbol}),تاريخ الإنشاء,تاريخ الاستحقاق,الحالة,ملاحظات`);
      debts.items.forEach(d => {
        lines.push(
          `${escapeCSV(d.personName)},${escapeCSV(d.typeLabelAr)},${Math.round(d.originalAmount).toLocaleString()} ${d.currency},${Math.round(d.paidAmount).toLocaleString()} ${d.currency},${Math.round(d.remainingAmount).toLocaleString()} ${d.currency},${Math.round(d.convertedRemaining).toLocaleString()} ${baseSymbol},${escapeCSV(d.createdAt || '-')},${escapeCSV(d.dueDate || '-')},${escapeCSV(d.statusLabelAr)},${escapeCSV(d.note || '-')}`
        );
      });
      lines.push(`--------------------------------------------------------------------------------------------------------`);
    }
  }

  // 3C: Savings Goals Progress
  if (reportType === 'savings_goals' || (goals && goals.items.length > 0)) {
    if (goals) {
      lines.push(`ملخص الأهداف والمدخرات:`);
      lines.push(`إجمالي المستهدف,+${Math.round(goals.totalTargetAmount).toLocaleString()} ${baseSymbol},إجمالي المجموع الفعلي,${Math.round(goals.totalSavedAmount).toLocaleString()} ${baseSymbol},نسبة الإنجاز العامة,${goals.overallProgressPercent.toFixed(1)}%`);
      lines.push(`تفاصيل الأهداف المالية:`);
      lines.push(`اسم الهدف,المبلغ المستهدف (${baseSymbol}),المدخر الحالي (${baseSymbol}),المتبقي للهدف (${baseSymbol}),نسبة الإنجاز,تاريخ الهدف,الحالة`);
      goals.items.forEach(g => {
        lines.push(
          `${escapeCSV(g.name)},${Math.round(g.convertedTarget).toLocaleString()},${Math.round(g.convertedCurrent).toLocaleString()},${Math.round(g.remainingAmount).toLocaleString()},${g.progressPercent.toFixed(1)}%,${escapeCSV(g.deadline || '-')},${g.isCompleted ? 'مكتمل' : 'قيد التجميع'}`
        );
      });
      lines.push(`--------------------------------------------------------------------------------------------------------`);
    }
  }

  // Section 4: Multi-Currency Breakdown
  if (currencyBreakdown.length > 0) {
    lines.push(`تحليل وتوزيع العملات (Multi-Currency Breakdown):`);
    lines.push(`رمز العملة,اسم العملة,الرمز,عدد الحركات,الرصيد الافتتاحي,إجمالي المقبوضات,إجمالي المنصرفات,الصافي بالعملة,الرصيد الختامي,المعادل بـ (${scope.baseCurrency.code})`);
    currencyBreakdown.forEach(cb => {
      lines.push(
        `${escapeCSV(cb.code)},${escapeCSV(cb.metadata.nameAr)},${escapeCSV(cb.metadata.symbol)},${cb.transactionCount},${Math.round(cb.openingBalance).toLocaleString()} ${cb.metadata.symbol},+${Math.round(cb.income).toLocaleString()} ${cb.metadata.symbol},-${Math.round(cb.expense).toLocaleString()} ${cb.metadata.symbol},${Math.round(cb.net).toLocaleString()} ${cb.metadata.symbol},${Math.round(cb.closingBalance).toLocaleString()} ${cb.metadata.symbol},${Math.round(cb.convertedClosingToBase || cb.convertedNetToBase).toLocaleString()} ${baseSymbol}`
      );
    });
    lines.push(`--------------------------------------------------------------------------------------------------------`);
  }

  // Section 5: Wallet Allocation
  if (walletSummaries.length > 0) {
    lines.push(`توزيع أرصدة المحافظ المالية:`);
    lines.push(`اسم المحفظة,العملة الأساسية,الرصيد الفعلي,الرصيد المعادل (${scope.baseCurrency.code}),الحصة من إجمالي الثروة`);
    walletSummaries.forEach(w => {
      lines.push(
        `${escapeCSV(w.name)},${escapeCSV(w.currencyCode)},${Math.round(w.rawBalance).toLocaleString()} ${w.currencyCode},${Math.round(w.convertedBalance).toLocaleString()} ${baseSymbol},${w.percentageOfTotalWealth.toFixed(1)}%`
      );
    });
    lines.push(`--------------------------------------------------------------------------------------------------------`);
  }

  // Section 6: Expense & Income Categories
  if (expenseCategories.length > 0) {
    lines.push(`تحليل المصروفات حسب التصنيف:`);
    lines.push(`اسم التصنيف,المبلغ المعادل (${scope.baseCurrency.code}),النسبة من إجمالي المصروفات,عدد العمليات`);
    expenseCategories.forEach(cat => {
      lines.push(
        `${escapeCSV(cat.name)},${Math.round(cat.totalAmount).toLocaleString()} ${baseSymbol},${cat.percentageOfTotal.toFixed(1)}%,${cat.transactionCount}`
      );
    });
    lines.push(`--------------------------------------------------------------------------------------------------------`);
  }

  if (incomeCategories.length > 0) {
    lines.push(`تحليل مصادر الدخل:`);
    lines.push(`اسم المصدر / التصنيف,المبلغ المعادل (${scope.baseCurrency.code}),النسبة من إجمالي الدخل,عدد العمليات`);
    incomeCategories.forEach(cat => {
      lines.push(
        `${escapeCSV(cat.name)},${Math.round(cat.totalAmount).toLocaleString()} ${baseSymbol},${cat.percentageOfTotal.toFixed(1)}%,${cat.transactionCount}`
      );
    });
    lines.push(`--------------------------------------------------------------------------------------------------------`);
  }

  // Section 7: Transactions Ledger
  if (reportType === 'detailed' || reportType === 'summary') {
    const displayTxs = isSummary ? transactions.slice(0, 15) : transactions;
    lines.push(`جدول القيود المحاسبية والمعاملات المسجلة (${displayTxs.length} حركة معروضة):`);
    lines.push(`رقم القيد,التاريخ,البيان / تفاصيل القيد,التصنيف,المحفظة,مدين (-),دائن (+),العملة الأصلية,المقيد/المخصوم بالمحفظة,الرصيد التراكمي للعملة,المعادل بـ (${scope.baseCurrency.code}),الرصيد التراكمي الموحد`);

    displayTxs.forEach(t => {
      const isIncome = t.type === 'income';
      const isExpense = t.type === 'expense' || t.type === 'transfer';
      const debitVal = isExpense ? `-${t.originalAmount.toLocaleString()}` : '';
      const creditVal = isIncome ? `+${t.originalAmount.toLocaleString()}` : '';
      const sign = isIncome ? '+' : '-';
      const walletDeductionStr = t.isCrossCurrencyWithWallet && t.walletDeductionAmount !== undefined
        ? `${sign}${t.walletDeductionAmount.toLocaleString()} ${t.walletCurrencyCode}`
        : `${sign}${t.originalAmount.toLocaleString()} ${t.currencyCode}`;
      const curRunBalStr = t.currencyRunningBalance !== undefined ? `${Math.round(t.currencyRunningBalance).toLocaleString()} ${t.currencyCode}` : '-';

      lines.push(
        `${t.index},${escapeCSV(t.date)},${escapeCSV(t.note || t.categoryName)},${escapeCSV(t.categoryName)},${escapeCSV(t.walletName)},${escapeCSV(debitVal)},${escapeCSV(creditVal)},${escapeCSV(t.currencyCode)},${escapeCSV(walletDeductionStr)},${escapeCSV(curRunBalStr)},${Math.round(t.convertedAmount).toLocaleString()} ${baseSymbol},${t.runningBalance !== undefined ? Math.round(t.runningBalance).toLocaleString() + ' ' + baseSymbol : '-'}`
      );
    });
    lines.push(`--------------------------------------------------------------------------------------------------------`);
  }

  lines.push(`تنويه تقني,تم استخراج هذا التقرير المالي آلياً عبر تطبيق ثـري. البيانات محفوظة محلياً ومشفرة بالكامل على جهاز المستخدم.`);
  lines.push(`رمز التحقق,${escapeCSV(metadata.fingerprint)} | QR-ENCODED`);
  lines.push(`========================================================================================================`);

  return '\ufeff' + lines.join('\n');
}

/**
 * Generates an authentic, modern Microsoft Excel (.xlsx) workbook (Office Open XML / 2016-365 format)
 * with dedicated multi-sheet structure, numeric cell types, and RTL orientation.
 */
export async function buildModernExcelWorkbook(model: ReportModel): Promise<any> {
  const XLSX = await import('../../utils/excelCompat');
  const wb = XLSX.utils.book_new();
  const {
    metadata,
    reportType,
    account,
    scope,
    kpis,
    currencyBreakdown,
    expenseCategories,
    incomeCategories,
    walletSummaries,
    transactions,
    budgets = [],
    debts,
    goals,
  } = model;

  const baseSymbol = scope.baseCurrency.symbol;
  const typeTitles: Record<ReportType, string> = {
    summary: 'الملخص المالي التنفيذي العام',
    detailed: 'كشف القيود والمعاملات المحاسبي التفصيلي',
    category: 'تقرير تحليل الميزانية ومطابقة الإنفاق الفعلي',
    wealth: 'تقرير صافي الثروة وتوزيع المحافظ والعملات',
    debts: 'كشف الذمم والديون والالتزامات المالية',
    savings_goals: 'تقرير الأهداف المالية ومتابعة المدخرات',
  };
  const reportTitleAr = typeTitles[reportType] || 'تقرير ثري المالي';

  const walletsStr = scope.selectedWallets && scope.selectedWallets.length > 0
    ? scope.selectedWallets.map(w => `${w.name} (${w.currencyCode})`).join('، ')
    : (scope.walletNameAr || 'كافة المحافظ المالية');

  const currenciesStr = scope.currenciesInScope && scope.currenciesInScope.length > 0
    ? scope.currenciesInScope.map(c => `${c.code} (${c.symbol})`).join('، ')
    : (scope.currencyFilter || 'كافة العملات');

  // --- 1. ورقة الملخص التنفيذي والمؤشرات ---
  const summaryAoa: any[][] = [
    ['تطبيق ثـري للإدارة المالية الذكية - ' + reportTitleAr],
    [],
    ['صاحب الحساب', `${account.name}`, 'تاريخ الإصدار', `${metadata.generatedAtFormattedAr}`],
    ['نطاق المحافظ المحددة', walletsStr, 'العملات قيد التقرير', currenciesStr],
    ['فترة التقرير', scope.periodLabelAr, 'عملة التقييم الموحدة', `${scope.baseCurrency.code} (${scope.baseCurrency.symbol})`],
    [],
    ['المؤشرات المالية الرئيسية (تقييم موحد)', 'القيمة', 'العملة / تفاصيل'],
    ['الرصيد الافتتاحي للفترة', Math.round(kpis.openingBalance), baseSymbol],
    ['إجمالي الواردات (المقبوضات)', Math.round(kpis.totalIncome), `${baseSymbol} (${kpis.incomeCount} حركة)`],
    ['إجمالي المنصرفات (المصروفات)', Math.round(kpis.totalExpense), `${baseSymbol} (${kpis.expenseCount} حركة)`],
    ['صافي الفائض / العجز المالي', Math.round(kpis.netSavings), baseSymbol],
    ['معدل الادخار', `${kpis.savingsRatePercent}%`, ''],
    ['الرصيد الختامي للفترة', Math.round(kpis.closingBalance), baseSymbol],
    ['إجمالي عدد الحركات المسجلة', kpis.totalTransactions, 'حركة'],
  ];

  if (model.walletLedgers && model.walletLedgers.length > 0) {
    summaryAoa.push([]);
    summaryAoa.push(['تفصيل أرصدة وحركة المحافظ المالية (مراجعة كل محفظة على حدة)', 'العملة', 'الرصيد الافتتاحي', 'إجمالي الوارد (+)', 'إجمالي المنصرف (-)', 'صافي الحركة', 'الرصيد الختامي (=)', 'عدد العمليات']);
    model.walletLedgers.forEach(w => {
      summaryAoa.push([
        w.walletName,
        w.currencyCode,
        Math.round(w.openingBalance),
        Math.round(w.totalIncome),
        Math.round(w.totalExpense),
        Math.round(w.netAmount),
        Math.round(w.closingBalance),
        `${w.transactions.length} حركة`,
      ]);
    });
  }

  if (currencyBreakdown && currencyBreakdown.length > 0) {
    summaryAoa.push([]);
    summaryAoa.push(['مصفوفة العملات والأرصدة', 'الافتتاحي', 'الوارد (+)', 'المنصرف (-)', 'الصافي بالعملة', 'الختامي بالعملة', 'المعادل بالأساسية (' + scope.baseCurrency.code + ')', 'عدد العمليات']);
    currencyBreakdown.forEach(c => {
      summaryAoa.push([
        c.metadata?.nameAr || c.code,
        Math.round(c.openingBalance),
        Math.round(c.income),
        Math.round(c.expense),
        Math.round(c.net),
        Math.round(c.closingBalance),
        Math.round(c.convertedClosingToBase || c.convertedNetToBase),
        `${c.transactionCount} حركة`
      ]);
    });
  }

  const wsSummary = XLSX.utils.aoa_to_sheet(summaryAoa);
  wsSummary['!cols'] = [{ wch: 32 }, { wch: 18 }, { wch: 20 }, { wch: 20 }, { wch: 20 }, { wch: 20 }, { wch: 22 }, { wch: 16 }];
  wsSummary['!views'] = [{ RTL: true }];
  XLSX.utils.book_append_sheet(wb, wsSummary, 'الملخص التنفيذي');

  // --- 1B. أوراق مستقلة لكل محفظة على حدة لسهولة المراجعة ---
  if (model.walletLedgers && model.walletLedgers.length > 0) {
    model.walletLedgers.forEach((wGroup, wIdx) => {
      const sym = wGroup.metadata?.symbol || wGroup.currencyCode;
      const wAoa: any[][] = [
        [`كشف حساب المحفظة: ${wGroup.walletName} (${wGroup.currencyCode})`],
        [],
        ['الرصيد الافتتاحي', Math.round(wGroup.openingBalance), sym, 'إجمالي الوارد (+)', Math.round(wGroup.totalIncome), sym],
        ['إجمالي المنصرف (-)', Math.round(wGroup.totalExpense), sym, 'الرصيد الختامي (=)', Math.round(wGroup.closingBalance), sym],
        ['صافي حركة المحفظة', Math.round(wGroup.netAmount), sym, 'عدد العمليات', wGroup.transactions.length, 'عملية'],
        [],
        ['م', 'التاريخ', 'البيان وتفاصيل العملية', 'التصنيف', 'منصرف / مدين (-)', 'وارد / دائن (+)', `رصيد المحفظة (${sym})`, 'ملاحظات إضافية'],
      ];

      wGroup.transactions.forEach((t, idx) => {
        const isInflow = t.walletEntryDirection ? t.walletEntryDirection === 'inflow' : t.type === 'income';
        const isOutflow = !isInflow;
        const runBal = t.walletRunningBalance !== undefined ? Math.round(t.walletRunningBalance) : '';
        wAoa.push([
          idx + 1,
          t.date,
          t.note || t.categoryName,
          t.categoryName,
          isOutflow ? Math.round(t.originalAmount) : '',
          isInflow ? Math.round(t.originalAmount) : '',
          runBal,
          t.conversionNote || '',
        ]);
      });

      const wsWallet = XLSX.utils.aoa_to_sheet(wAoa);
      wsWallet['!cols'] = [
        { wch: 8 }, { wch: 14 }, { wch: 38 }, { wch: 18 },
        { wch: 18 }, { wch: 18 }, { wch: 20 }, { wch: 26 },
      ];
      wsWallet['!views'] = [{ RTL: true }];
      // Excel sheet names cannot exceed 31 chars or contain \ / ? * : [ ]
      const cleanName = wGroup.walletName.replace(/[\\/?*:[\]]/g, '').slice(0, 20).trim();
      const sheetName = `محفظة ${wIdx + 1} - ${cleanName}`.slice(0, 31);
      XLSX.utils.book_append_sheet(wb, wsWallet, sheetName);
    });
  }

  // --- 2. ورقة القيود والمعاملات المحاسبية العامة (كشف الحساب البنكي) ---
  if (transactions && transactions.length > 0) {
    const txAoa: any[][] = [
      ['رقم القيد', 'التاريخ', 'الوقت', 'البيان وتفاصيل القيد', 'التصنيف', 'المحفظة', 'مدين (-)', 'دائن (+)', 'العملة الأصلية', 'المقيد بالمحفظة', 'الرصيد التراكمي للعملة', 'المعادل بالأساسية (' + scope.baseCurrency.code + ')', 'الرصيد التراكمي الموحد', 'توثيق الصرف']
    ];

    transactions.forEach(t => {
      // Unified-ledger direction semantics: internal transfers between in-scope
      // wallets are P&L-neutral (no debit/credit, they never move the balance).
      const dir = t.unifiedEntryDirection;
      const isIncome = dir ? dir === 'inflow' : t.type === 'income';
      const isExpense = dir ? dir === 'outflow' : (t.type === 'expense' || t.type === 'transfer');
      const isNeutral = dir === 'internal';
      const debitNum = isExpense && !isNeutral ? t.originalAmount : '';
      const creditNum = isIncome && !isNeutral ? t.originalAmount : '';
      const sign = isNeutral ? '' : (isIncome ? '+' : '-');
      const walletDeductionStr = isNeutral
        ? `تحويل داخلي (${t.originalAmount.toLocaleString()} ${t.currencyCode})`
        : t.isCrossCurrencyWithWallet && t.walletDeductionAmount !== undefined
          ? `${sign}${t.walletDeductionAmount.toLocaleString()} ${t.walletCurrencyCode}`
          : `${sign}${t.originalAmount.toLocaleString()} ${t.currencyCode}`;

      txAoa.push([
        t.index,
        t.date,
        t.time || '',
        t.note || t.categoryName,
        t.categoryName,
        t.walletName,
        debitNum,
        creditNum,
        t.currencyCode,
        walletDeductionStr,
        t.currencyRunningBalance !== undefined ? Math.round(t.currencyRunningBalance) : '',
        Math.round(t.convertedAmount),
        t.runningBalance !== undefined ? Math.round(t.runningBalance) : '',
        t.conversionNote || ''
      ]);
    });

    const wsTx = XLSX.utils.aoa_to_sheet(txAoa);
    wsTx['!cols'] = [
      { wch: 10 }, { wch: 14 }, { wch: 10 }, { wch: 38 }, { wch: 18 },
      { wch: 18 }, { wch: 16 }, { wch: 16 }, { wch: 14 }, { wch: 22 },
      { wch: 20 }, { wch: 22 }, { wch: 20 }, { wch: 25 }
    ];
    wsTx['!views'] = [{ RTL: true }];
    XLSX.utils.book_append_sheet(wb, wsTx, 'كشف الحساب العام');

    // --- 2B. أوراق مستقلة مخصصة لكل عملة على حدة عند تعدد العملات ---
    if (model.currencyLedgers && model.currencyLedgers.length > 1) {
      model.currencyLedgers.forEach(group => {
        const curAoa: any[][] = [
          [`كشف حساب المعاملات المحاسبية - عملة ${group.metadata?.nameAr || group.currencyCode} (${group.currencyCode})`],
          [],
          ['الرصيد الافتتاحي', Math.round(group.openingBalance), group.metadata?.symbol || group.currencyCode, 'إجمالي الإيداعات (+)', Math.round(group.totalIncome), group.metadata?.symbol || group.currencyCode],
          ['إجمالي المسحوبات (-)', Math.round(group.totalExpense), group.metadata?.symbol || group.currencyCode, 'الرصيد الختامي (=)', Math.round(group.closingBalance), group.metadata?.symbol || group.currencyCode],
          ['صافي حركة الفترة', Math.round(group.netAmount), group.metadata?.symbol || group.currencyCode, 'إجمالي عدد العمليات', group.transactions.length, 'حركة'],
          [],
          ['#', 'التاريخ', 'الوقت', 'البيان وتفاصيل القيد', 'التصنيف', 'المحفظة', 'مدين (-)', 'دائن (+)', 'الرصيد التراكمي للعملة', 'توثيق الصرف']
        ];

        group.transactions.forEach((t, idx) => {
          // Direction-aware: internal transfers are neutral, incoming transfers
          // (mirrored entries) are credits in this currency's stream.
          const dir = t.unifiedEntryDirection;
          const isIncome = dir ? dir === 'inflow' : t.type === 'income';
          const isExpense = dir ? dir === 'outflow' : (t.type === 'expense' || t.type === 'transfer');
          const isNeutral = dir === 'internal';
          curAoa.push([
            idx + 1,
            t.date,
            t.time || '',
            t.note || t.categoryName,
            t.categoryName,
            t.walletName,
            isExpense && !isNeutral ? t.originalAmount : '',
            isIncome && !isNeutral ? t.originalAmount : '',
            t.currencyRunningBalance !== undefined ? Math.round(t.currencyRunningBalance) : '',
            t.conversionNote || ''
          ]);
        });

        const wsCur = XLSX.utils.aoa_to_sheet(curAoa);
        wsCur['!cols'] = [
          { wch: 8 }, { wch: 14 }, { wch: 10 }, { wch: 38 }, { wch: 18 },
          { wch: 18 }, { wch: 16 }, { wch: 16 }, { wch: 22 }, { wch: 25 }
        ];
        wsCur['!views'] = [{ RTL: true }];
        XLSX.utils.book_append_sheet(wb, wsCur, `كشف (${group.currencyCode})`);
      });
    }
  }

  // --- 3. ورقة تحليل التصنيفات والميزانيات ---
  const catAoa: any[][] = [];
  if (expenseCategories && expenseCategories.length > 0) {
    catAoa.push(['تحليل مصروفات التصنيفات', 'المبلغ المعادل (' + scope.baseCurrency.code + ')', 'النسبة من الإجمالي', 'عدد العمليات']);
    expenseCategories.forEach(c => {
      catAoa.push([c.name, Math.round(c.totalAmount), `${c.percentageOfTotal.toFixed(1)}%`, c.transactionCount]);
    });
    catAoa.push([]);
  }

  if (incomeCategories && incomeCategories.length > 0) {
    catAoa.push(['تحليل مصادر الدخل', 'المبلغ المعادل (' + scope.baseCurrency.code + ')', 'النسبة من الإجمالي', 'عدد العمليات']);
    incomeCategories.forEach(c => {
      catAoa.push([c.name, Math.round(c.totalAmount), `${c.percentageOfTotal.toFixed(1)}%`, c.transactionCount]);
    });
    catAoa.push([]);
  }

  if (budgets && budgets.length > 0) {
    catAoa.push(['جدول متابعة الميزانيات المعتمدة', 'الميزانية المحددة', 'المنصرف الفعلي', 'المتبقي', 'نسبة الاستهلاك', 'الحالة']);
    budgets.forEach(b => {
      catAoa.push([
        b.categoryName,
        Math.round(b.budgetAmount),
        Math.round(b.spentAmount),
        Math.round(b.remainingAmount),
        `${b.percentageUsed.toFixed(1)}%`,
        b.statusLabelAr
      ]);
    });
  }

  if (catAoa.length > 0) {
    const wsCat = XLSX.utils.aoa_to_sheet(catAoa);
    wsCat['!cols'] = [{ wch: 28 }, { wch: 22 }, { wch: 18 }, { wch: 16 }, { wch: 18 }, { wch: 16 }];
    wsCat['!views'] = [{ RTL: true }];
    XLSX.utils.book_append_sheet(wb, wsCat, 'التصنيفات والميزانيات');
  }

  // --- 4. ورقة كشف الذمم والديون إن وجدت ---
  if (debts && debts.items && debts.items.length > 0) {
    const debtAoa: any[][] = [
      ['ملخص الذمم والديون'],
      ['إجمالي مستحقات لي', Math.round(debts.totalReceivable), baseSymbol],
      ['إجمالي التزامات علي', Math.round(debts.totalPayable), baseSymbol],
      ['صافي الموقف المالي للديون', Math.round(debts.netDebtPosition), baseSymbol],
      [],
      ['الطرف / الاسم', 'النوع', 'المبلغ الأصلي', 'العملة', 'المسدد', 'المتبقي', 'المعادل بـ ' + scope.baseCurrency.code, 'تاريخ الإنشاء', 'تاريخ الاستحقاق', 'الحالة', 'ملاحظات']
    ];

    debts.items.forEach(d => {
      debtAoa.push([
        d.personName,
        d.typeLabelAr,
        d.originalAmount,
        d.currency,
        d.paidAmount,
        d.remainingAmount,
        Math.round(d.convertedRemaining),
        d.createdAt || '',
        d.dueDate || '',
        d.statusLabelAr,
        d.note || ''
      ]);
    });

    const wsDebt = XLSX.utils.aoa_to_sheet(debtAoa);
    wsDebt['!cols'] = [
      { wch: 22 }, { wch: 16 }, { wch: 16 }, { wch: 10 }, { wch: 16 },
      { wch: 16 }, { wch: 20 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 30 }
    ];
    wsDebt['!views'] = [{ RTL: true }];
    XLSX.utils.book_append_sheet(wb, wsDebt, 'كشف الديون والذمم');
  }

  // --- 5. ورقة الأهداف المالية إن وجدت ---
  if (goals?.items && goals.items.length > 0) {
    const goalAoa: any[][] = [
      ['اسم الهدف المالي', 'المبلغ المستهدف', 'المبلغ المحقق', 'المتبقي', 'نسبة الإنجاز', 'الحالة']
    ];
    goals.items.forEach(g => {
      const target = g.targetAmount || 0;
      const current = g.currentAmount || 0;
      const pct = g.progressPercent ?? (target > 0 ? (current / target) * 100 : 0);
      goalAoa.push([
        g.name,
        target,
        current,
        Math.max(0, target - current),
        `${pct.toFixed(1)}%`,
        g.isCompleted || pct >= 100 ? 'مكتمل' : 'قيد الإنجاز'
      ]);
    });

    const wsGoals = XLSX.utils.aoa_to_sheet(goalAoa);
    wsGoals['!cols'] = [{ wch: 26 }, { wch: 18 }, { wch: 18 }, { wch: 18 }, { wch: 16 }, { wch: 16 }];
    wsGoals['!views'] = [{ RTL: true }];
    XLSX.utils.book_append_sheet(wb, wsGoals, 'الأهداف المالية');
  }

  return wb;
}

/**
 * Builds a structured multi-table HTML spreadsheet (.xls) for legacy compatibility
 */
export function buildExcelReportHTML(model: ReportModel): string {
  const {
    metadata,
    reportType,
    account,
    scope,
    kpis,
    currencyBreakdown,
    expenseCategories,
    incomeCategories,
    walletSummaries,
    transactions,
    budgets = [],
    debts,
    goals,
  } = model;

  const baseSymbol = escHtml(scope.baseCurrency.symbol);
  const isSummary = reportType === 'summary';

  const typeTitles: Record<ReportType, string> = {
    summary: 'الملخص المالي التنفيذي العام',
    detailed: 'كشف القيود والمعاملات المحاسبي التفصيلي',
    category: 'تقرير تحليل الميزانية ومطابقة الإنفاق الفعلي',
    wealth: 'تقرير صافي الثروة وتوزيع المحافظ والعملات',
    debts: 'كشف الذمم والديون والالتزامات المالية',
    savings_goals: 'تقرير الأهداف المالية ومتابعة المدخرات',
  };

  const reportTitleAr = typeTitles[reportType] || 'تقرير ثري المالي';

  return `
<html dir="rtl" lang="ar">
<head>
<meta charset="UTF-8">
<title>تقرير ثري المالي - ${escHtml(metadata.reportId)}</title>
<style>
  body { font-family: Tahoma, Arial, sans-serif; direction: rtl; color: #1e293b; padding: 20px; background: #ffffff; }
  h1 { color: #1e3a8a; font-size: 16pt; border-bottom: 2px solid #3b82f6; padding-bottom: 8px; margin-bottom: 15px; }
  h2 { color: #334155; font-size: 12pt; margin-top: 25px; margin-bottom: 10px; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 10pt; }
  th { background-color: #1e293b; color: #ffffff; font-weight: bold; padding: 8px 10px; border: 1px solid #475569; text-align: right; }
  td { padding: 6px 10px; border: 1px solid #cbd5e1; text-align: right; color: #0f172a; }
  tr:nth-child(even) { background-color: #f8fafc; }
  .meta-table td { font-weight: bold; background: #f1f5f9; width: 25%; }
  .meta-table td.val { font-weight: normal; background: #ffffff; width: 25%; }
</style>
</head>
<body>
  <h1>تطبيق ثـري المالي - ${escHtml(reportTitleAr)}</h1>
  
  <table class="meta-table">
    <tr>
      <td>معرف التقرير:</td>
      <td class="val">${escHtml(metadata.reportId)}</td>
      <td>البصمة الرقمية:</td>
      <td class="val">${escHtml(metadata.fingerprint)}</td>
    </tr>
    <tr>
      <td>صاحب الحساب:</td>
      <td class="val">${escHtml(account.name)} (${escHtml(account.accountTypeAr)})</td>
      <td>تاريخ الإصدار:</td>
      <td class="val">${escHtml(metadata.generatedAtFormattedAr)} - ${escHtml(metadata.generatedTimeFormattedAr)}</td>
    </tr>
    <tr>
      <td>نطاق المحافظ المحددة:</td>
      <td class="val">${(scope.selectedWallets && scope.selectedWallets.length > 0) ? scope.selectedWallets.map(w => `${escHtml(w.name)} (${escHtml(w.currencyCode)})`).join('، ') : escHtml(scope.walletNameAr || 'كافة المحافظ')}</td>
      <td>العملات قيد التقرير:</td>
      <td class="val">${(scope.currenciesInScope && scope.currenciesInScope.length > 0) ? scope.currenciesInScope.map(c => `${escHtml(c.code)} (${escHtml(c.symbol)})`).join('، ') : escHtml(scope.currencyFilter || 'كافة العملات')}</td>
    </tr>
    <tr>
      <td>عملة التقييم الموحدة:</td>
      <td class="val">${escHtml(scope.baseCurrency.code)} (${baseSymbol})</td>
      <td>فترة التقرير:</td>
      <td class="val">${escHtml(scope.periodLabelAr)}</td>
    </tr>
  </table>

  <h2>المؤشرات المالية الرئيسية (KPIs)</h2>
  <table>
    <tr>
      <th>المؤشر المالي</th>
      <th>القيمة</th>
      <th>مؤشر فرعي / تفاصيل</th>
      <th>العدد</th>
    </tr>
    <tr>
      <td><b>الرصيد الافتتاحي للفترة</b></td>
      <td>${Math.round(kpis.openingBalance).toLocaleString()} ${baseSymbol}</td>
      <td>بداية الفترة الزمنية المحددة</td>
      <td>-</td>
    </tr>
    <tr>
      <td><b>إجمالي الواردات (المقبوضات)</b></td>
      <td style="color: #047857; font-weight: bold;">+${Math.round(kpis.totalIncome).toLocaleString()} ${baseSymbol}</td>
      <td>إجمالي المقبوضات المحققة</td>
      <td>${kpis.incomeCount} حركة</td>
    </tr>
    <tr>
      <td><b>إجمالي المنصرفات (المصروفات)</b></td>
      <td style="color: #be123c; font-weight: bold;">-${Math.round(kpis.totalExpense).toLocaleString()} ${baseSymbol}</td>
      <td>إجمالي المصروفات والتحويلات</td>
      <td>${kpis.expenseCount + kpis.transferCount} حركة</td>
    </tr>
    <tr>
      <td><b>صافي الفائض / العجز المالي</b></td>
      <td style="font-weight: bold; color: ${kpis.netSavings >= 0 ? '#047857' : '#be123c'};">${Math.round(kpis.netSavings).toLocaleString()} ${baseSymbol}</td>
      <td>معدل الادخار: ${kpis.savingsRatePercent}%</td>
      <td>-</td>
    </tr>
    <tr>
      <td><b>الرصيد الختامي للفترة</b></td>
      <td style="font-weight: bold;">${Math.round(kpis.closingBalance).toLocaleString()} ${baseSymbol}</td>
      <td>إجمالي الحركات في التقرير</td>
      <td>${kpis.totalTransactions} حركة</td>
    </tr>
  </table>

  ${budgets.length > 0 ? `
  <h2>جدول مطابقة الميزانيات المحددة والإنفاق الفعلي</h2>
  <table>
    <tr>
      <th>التصنيف</th>
      <th>الميزانية المعتمدة</th>
      <th>الإنفاق الفعلي</th>
      <th>المتبقي</th>
      <th>نسبة الاستهلاك</th>
      <th>الحالة</th>
    </tr>
    ${budgets.map(b => `
    <tr>
      <td><b>${escHtml(b.categoryName)}</b></td>
      <td>${Math.round(b.budgetAmount).toLocaleString()} ${baseSymbol}</td>
      <td style="color: ${b.isOverBudget ? '#be123c' : '#0f172a'}; font-weight: bold;">${Math.round(b.spentAmount).toLocaleString()} ${baseSymbol}</td>
      <td style="color: ${b.remainingAmount < 0 ? '#be123c' : '#047857'}; font-weight: bold;">${Math.round(b.remainingAmount).toLocaleString()} ${baseSymbol}</td>
      <td>${b.percentageUsed.toFixed(1)}%</td>
      <td>${escHtml(b.statusLabelAr)}</td>
    </tr>
    `).join('')}
  </table>
  ` : ''}

  ${debts && debts.items.length > 0 ? `
  <h2>كشف الذمم والديون والالتزامات المالية</h2>
  <table>
    <tr>
      <th>الطرف / الشخص</th>
      <th>نوع الذمة</th>
      <th>المبلغ الأصلي</th>
      <th>المسدد</th>
      <th>المتبقي بالعملة</th>
      <th>المعادل (${baseSymbol})</th>
      <th>تاريخ الاستحقاق</th>
      <th>الحالة</th>
    </tr>
    ${debts.items.map(d => `
    <tr>
      <td><b>${escHtml(d.personName)}</b></td>
      <td style="color: ${d.type === 'to_me' ? '#047857' : '#be123c'}; font-weight: bold;">${escHtml(d.typeLabelAr)}</td>
      <td>${Math.round(d.originalAmount).toLocaleString()} ${escHtml(d.currency)}</td>
      <td>${Math.round(d.paidAmount).toLocaleString()} ${escHtml(d.currency)}</td>
      <td style="font-weight: bold;">${Math.round(d.remainingAmount).toLocaleString()} ${escHtml(d.currency)}</td>
      <td><b>${Math.round(d.convertedRemaining).toLocaleString()} ${baseSymbol}</b></td>
      <td>${escHtml(d.dueDate || '-')}</td>
      <td>${escHtml(d.statusLabelAr)}</td>
    </tr>
    `).join('')}
  </table>
  ` : ''}

  ${goals && goals.items.length > 0 ? `
  <h2>تقرير الأهداف المالية ومتابعة المدخرات</h2>
  <table>
    <tr>
      <th>اسم الهدف</th>
      <th>المستهدف (${baseSymbol})</th>
      <th>المدخر الفعلي (${baseSymbol})</th>
      <th>المتبقي للهدف (${baseSymbol})</th>
      <th>نسبة الإنجاز</th>
      <th>تاريخ الهدف</th>
      <th>الحالة</th>
    </tr>
    ${goals.items.map(g => `
    <tr>
      <td><b>${escHtml(g.name)}</b></td>
      <td>${Math.round(g.convertedTarget).toLocaleString()} ${baseSymbol}</td>
      <td style="color: #047857; font-weight: bold;">${Math.round(g.convertedCurrent).toLocaleString()} ${baseSymbol}</td>
      <td>${Math.round(g.remainingAmount).toLocaleString()} ${baseSymbol}</td>
      <td><b>${g.progressPercent.toFixed(1)}%</b></td>
      <td>${escHtml(g.deadline || '-')}</td>
      <td>${g.isCompleted ? 'مكتمل' : 'قيد التجميع'}</td>
    </tr>
    `).join('')}
  </table>
  ` : ''}

  ${currencyBreakdown.length > 0 ? `
  <h2>تحليل وتوزيع العملات (Multi-Currency Breakdown)</h2>
  <table>
    <tr>
      <th>رمز العملة</th>
      <th>اسم العملة</th>
      <th>الرمز</th>
      <th>عدد الحركات</th>
      <th>المقبوضات</th>
      <th>المنصرفات</th>
      <th>الصافي بالعملة</th>
      <th>المعادل بـ (${escHtml(scope.baseCurrency.code)})</th>
      <th>سعر الصرف التقديري</th>
    </tr>
    ${currencyBreakdown.map(cb => `
    <tr>
      <td><b>${escHtml(cb.code)}</b></td>
      <td>${escHtml(cb.metadata.nameAr)}</td>
      <td>${escHtml(cb.metadata.symbol)}</td>
      <td>${cb.transactionCount}</td>
      <td style="color: #047857;">+${Math.round(cb.income).toLocaleString()}</td>
      <td style="color: #be123c;">-${Math.round(cb.expense).toLocaleString()}</td>
      <td>${Math.round(cb.net).toLocaleString()} ${escHtml(cb.metadata.symbol)}</td>
      <td><b>${Math.round(cb.convertedNetToBase).toLocaleString()} ${baseSymbol}</b></td>
      <td>1 ${escHtml(cb.code)} = ${cb.exchangeRateToBase.toFixed(4)} ${escHtml(scope.baseCurrency.code)}</td>
    </tr>
    `).join('')}
  </table>
  ` : ''}

  ${walletSummaries.length > 0 ? `
  <h2>توزيع أرصدة المحافظ المالية</h2>
  <table>
    <tr>
      <th>اسم المحفظة</th>
      <th>العملة الأساسية</th>
      <th>الرصيد الفعلي</th>
      <th>الرصيد المعادل بـ (${escHtml(scope.baseCurrency.code)})</th>
      <th>الحصة من إجمالي الثروة</th>
    </tr>
    ${walletSummaries.map(w => `
    <tr>
      <td><b>${escHtml(w.name)}</b></td>
      <td>${escHtml(w.currencyCode)}</td>
      <td>${Math.round(w.rawBalance).toLocaleString()} ${escHtml(w.currencyCode)}</td>
      <td><b>${Math.round(w.convertedBalance).toLocaleString()} ${baseSymbol}</b></td>
      <td>${w.percentageOfTotalWealth.toFixed(1)}%</td>
    </tr>
    `).join('')}
  </table>
  ` : ''}

  ${expenseCategories.length > 0 ? `
  <h2>تحليل المصروفات حسب التصنيف</h2>
  <table>
    <tr>
      <th>اسم التصنيف</th>
      <th>المبلغ المعادل بـ (${escHtml(scope.baseCurrency.code)})</th>
      <th>النسبة من إجمالي المصروفات</th>
      <th>عدد العمليات</th>
    </tr>
    ${expenseCategories.map(cat => `
    <tr>
      <td><b>${escHtml(cat.name)}</b></td>
      <td>${Math.round(cat.totalAmount).toLocaleString()} ${baseSymbol}</td>
      <td>${cat.percentageOfTotal.toFixed(1)}%</td>
      <td>${cat.transactionCount}</td>
    </tr>
    `).join('')}
  </table>
  ` : ''}

  ${incomeCategories.length > 0 ? `
  <h2>تحليل مصادر الدخل</h2>
  <table>
    <tr>
      <th>اسم المصدر / التصنيف</th>
      <th>المبلغ المعادل بـ (${escHtml(scope.baseCurrency.code)})</th>
      <th>النسبة من إجمالي الدخل</th>
      <th>عدد العمليات</th>
    </tr>
    ${incomeCategories.map(cat => `
    <tr>
      <td><b>${escHtml(cat.name)}</b></td>
      <td>${Math.round(cat.totalAmount).toLocaleString()} ${baseSymbol}</td>
      <td>${cat.percentageOfTotal.toFixed(1)}%</td>
      <td>${cat.transactionCount}</td>
    </tr>
    `).join('')}
  </table>
  ` : ''}

  ${(reportType === 'detailed' || reportType === 'summary') && transactions.length > 0 ? `
  <h2>كشف حساب القيود والمعاملات المسجلة (${(isSummary ? transactions.slice(0, 15) : transactions).length} حركة)</h2>
  <table>
    <tr>
      <th>#</th>
      <th>التاريخ</th>
      <th>البيان والتفاصيل</th>
      <th>التصنيف</th>
      <th>المحفظة</th>
      <th style="color: #be123c;">مدين (-)</th>
      <th style="color: #047857;">دائن (+)</th>
      <th>العملة</th>
      <th>المقيد بالحساب</th>
      <th>المعادل بـ (${escHtml(scope.baseCurrency.code)})</th>
      <th>الرصيد التراكمي</th>
    </tr>
    ${(isSummary ? transactions.slice(0, 15) : transactions).map(t => {
      const isIncome = t.type === 'income';
      const isExpense = t.type === 'expense' || t.type === 'transfer';
      const sign = isIncome ? '+' : '-';
      const walletDeductionStr = t.isCrossCurrencyWithWallet && t.walletDeductionAmount !== undefined
        ? `${sign}${t.walletDeductionAmount.toLocaleString()} ${escHtml(t.walletCurrencyCode)}`
        : `${sign}${t.originalAmount.toLocaleString()} ${escHtml(t.currencyCode)}`;
      return `
      <tr>
        <td>${t.index}</td>
        <td>${escHtml(t.date)}</td>
        <td><b>${escHtml(t.note || t.categoryName)}</b></td>
        <td>${escHtml(t.categoryName)}</td>
        <td>${escHtml(t.walletName)}</td>
        <td style="color: #be123c; font-weight: bold; text-align: left; direction: ltr;">${isExpense ? `-${t.originalAmount.toLocaleString()}` : '-'}</td>
        <td style="color: #047857; font-weight: bold; text-align: left; direction: ltr;">${isIncome ? `+${t.originalAmount.toLocaleString()}` : '-'}</td>
        <td>${escHtml(t.currencyCode)}</td>
        <td>${walletDeductionStr}</td>
        <td><b>${Math.round(t.convertedAmount).toLocaleString()} ${baseSymbol}</b></td>
        <td style="font-weight: bold; text-align: left; direction: ltr;">${t.runningBalance !== undefined ? Math.round(t.runningBalance).toLocaleString() + ' ' + baseSymbol : '-'}</td>
      </tr>
      `;
    }).join('')}
  </table>
  ` : ''}

  <br>
  <p style="font-size: 9pt; color: #64748b; text-align: center;">
    تنويه: تم تصدير هذا التقرير المالي آلياً بصيغة Excel المتكاملة من تطبيق ثـري المالي. جميع البيانات مشفرة ومحفوظة محلياً على جهازك. | بصمة التحقق: ${escHtml(metadata.fingerprint)}
  </p>
</body>
</html>
  `;
}

/**
 * Builds a clean, self-contained printable HTML document styled for A4 PDF rendering.
 */
import { buildPrintableReportHTML, generatePdfBlobFromModel, printHtmlViaIframe } from "./reportPrintService";
export { buildPrintableReportHTML, generatePdfBlobFromModel, printHtmlViaIframe };

let isExportingActive = false;

/**
 * Universally triggers print/PDF generation or share for any financial report model across iPhone, Android, and Desktop
 */
export async function printOrShareFinancialReport(
  model: ReportModel,
  preferredAction: 'print' | 'share' | 'pdf' | 'excel' = 'pdf'
): Promise<void> {
  if (isExportingActive) return;
  isExportingActive = true;

  try {
    const dateStr = formatLocalDateOnly(new Date());
    const typeKey = model.reportType || 'summary';

    // Professional file naming: THARI_<TYPE>_<SCOPE>_<DATE>.<ext>
    // e.g. THARI_DETAILED_المحفظة-الرئيسية_2026-11-29.pdf / THARI_SUMMARY_3Wallets_...
    const selWallets = model.scope?.selectedWallets || [];
    const scopeTag = selWallets.length === 1
      ? (selWallets[0].name.replace(/[\\/:*?"<>|\s]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24) || 'Wallet')
      : selWallets.length > 1
        ? `${selWallets.length}Wallets`
        : 'AllWallets';

    if (preferredAction === 'excel') {
      const workbook = await buildModernExcelWorkbook(model);
      const fileName = `THARI_${typeKey.toUpperCase()}_${scopeTag}_${dateStr}.xlsx`;
      await exportAndShareXlsxFile(
        workbook,
        fileName,
        'تقرير ثري المالي (Excel XLSX)'
      );
      return;
    }

    // If user explicitly requested browser print dialog on desktop/web
    if (preferredAction === 'print' && !Capacitor.isNativePlatform()) {
      const html = buildPrintableReportHTML(model);
      const printed = await printHtmlViaIframe(html);
      if (printed) {
        return;
      }
    }

    // Generate real A4 PDF blob for 'pdf' (download) or 'share' actions or mobile native
    const pdfBlob = await generatePdfBlobFromModel(model);
    const fileName = `THARI_${typeKey.toUpperCase()}_${scopeTag}_${dateStr}.pdf`;
    const dialogTitle = preferredAction === 'share'
      ? 'مشاركة التقرير المالي (PDF)'
      : 'تنزيل وحفظ التقرير المالي (PDF)';

    const forceDownloadOnWeb = preferredAction === 'pdf' || preferredAction === 'print';
    await exportAndSharePdfFile(pdfBlob, fileName, dialogTitle, forceDownloadOnWeb);
  } catch (err) {
    const errName = (err as Error)?.name;
    const errMsg = (err as Error)?.message || '';
    if (errName === 'AbortError' || errMsg.includes('cancel') || errMsg.includes('abort')) {
      return; // User cancelled
    }
    console.warn('Report export/share error:', err);
  } finally {
    isExportingActive = false;
  }
}

/**
 * Universally shares or downloads PDF files across iOS/Android Native (Capacitor Filesystem & Share Sheet),
 * Web Share API with files, and standard browser downloads.
 */
export async function exportAndSharePdfFile(
  pdfBlob: Blob,
  fileName: string,
  dialogTitle: string,
  forceDownloadOnWeb = false
): Promise<void> {
  const mimeType = 'application/pdf';

  // 1. Native iOS / Android Platform (Capacitor Filesystem + Share Sheet)
  if (Capacitor.isNativePlatform()) {
    try {
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const res = reader.result as string;
          const base64 = res.includes(',') ? res.split(',')[1] : res;
          resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(pdfBlob);
      });

      const result = await Filesystem.writeFile({
        path: fileName,
        data: base64Data,
        directory: Directory.Documents,
      });

      await Share.share({
        title: dialogTitle,
        url: result.uri,
        dialogTitle: dialogTitle,
      });
      return; // Success -> stop completely
    } catch (e) {
      const errName = (e as Error).name;
      const errMsg = (e as Error).message || '';
      if (errName === 'AbortError' || errMsg.includes('cancel') || errMsg.includes('abort')) {
        return; // User cancelled share sheet -> stop
      }
      console.warn('Native PDF Filesystem/Share failed:', e);
    }
  }

  // 2. Web Share API with files (Only when not forcing direct download on web)
  if (!forceDownloadOnWeb && navigator.share && navigator.canShare) {
    try {
      const file = new File([pdfBlob], fileName, { type: mimeType });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: dialogTitle,
          text: dialogTitle,
          files: [file],
        });
        return;
      }
    } catch (err) {
      const errName = (err as Error).name;
      if (errName === 'AbortError' || (err as Error).message?.includes('cancel')) {
        return;
      }
      console.warn('Web Share API PDF failed, falling back to download:', err);
    }
  }

  // 3. Direct Browser Download Handler (.pdf file)
  try {
    const url = URL.createObjectURL(pdfBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }, 1000);
  } catch (err) {
    console.error('PDF download fallback error:', err);
  }
}

/**
 * Universally writes and shares modern Excel (.xlsx) workbooks across Native iOS/Android
 * (Capacitor Filesystem & Native Share Sheet), Web Share API with files, and browser downloads.
 */
export async function exportAndShareXlsxFile(
  workbook: any,
  fileName: string,
  dialogTitle = 'تصدير كشف حساب Excel (XLSX)'
): Promise<void> {
  const XLSX = await import('../../utils/excelCompat');
  const mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

  // 1. Native iOS / Android Platform (Capacitor Filesystem + Share Sheet)
  if (Capacitor.isNativePlatform()) {
    try {
      const base64Data = (await XLSX.write(workbook, { bookType: 'xlsx', type: 'base64' })) as string;
      const result = await Filesystem.writeFile({
        path: fileName,
        data: base64Data,
        directory: Directory.Documents,
      });

      await Share.share({
        title: dialogTitle,
        url: result.uri,
        dialogTitle: dialogTitle,
      });
      return;
    } catch (e) {
      const errName = (e as Error).name;
      const errMsg = (e as Error).message || '';
      if (errName === 'AbortError' || errMsg.includes('cancel') || errMsg.includes('abort')) {
        return;
      }
      console.warn('Native XLSX Filesystem/Share failed, falling back:', e);
    }
  }

  // 2. Web Share API with files (iOS Safari / Android Chrome)
  const arrayBuffer = await XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([arrayBuffer], { type: mimeType });

  if (navigator.share && navigator.canShare) {
    try {
      const file = new File([blob], fileName, { type: mimeType });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: dialogTitle,
          text: dialogTitle,
          files: [file],
        });
        return;
      }
    } catch (err) {
      const errName = (err as Error).name;
      if (errName === 'AbortError' || (err as Error).message?.includes('cancel')) {
        return;
      }
      console.warn('Web Share API XLSX failed, falling back to download:', err);
    }
  }

  // 3. Web Browser Download Trigger
  try {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }, 1000);
  } catch (err) {
    console.error('XLSX download fallback error:', err);
  }
}

/**
 * Universally writes and shares files across Native iOS/Android (Capacitor Filesystem & Share Sheet)
 * and Web Browser downloads (specifically for Excel .xls files).
 */
export async function exportAndShareNativeFile(
  fileContent: string,
  fileName: string,
  mimeType = 'application/json',
  dialogTitle = 'تصدير ومشاركة ملف ثري'
): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    try {
      const result = await Filesystem.writeFile({
        path: fileName,
        data: fileContent,
        directory: Directory.Documents,
        encoding: Encoding.UTF8,
      });

      await Share.share({
        title: dialogTitle,
        url: result.uri,
        dialogTitle: dialogTitle,
      });
      return;
    } catch (e) {
      const errName = (e as Error).name;
      const errMsg = (e as Error).message || '';
      if (errName === 'AbortError' || errMsg.includes('cancel') || errMsg.includes('abort')) {
        return;
      }
      console.warn('Native Filesystem/Share failed:', e);
    }
  }

  if (navigator.share && navigator.canShare) {
    try {
      const blob = new Blob([fileContent], { type: mimeType });
      const file = new File([blob], fileName, { type: mimeType });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: dialogTitle,
          text: dialogTitle,
          files: [file],
        });
        return;
      }
    } catch (err) {
      if ((err as Error).name === 'AbortError' || (err as Error).message?.includes('cancel')) {
        return;
      }
    }
  }

  try {
    const blob = new Blob([fileContent], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }, 1000);
  } catch (err) {
    console.error('Export download error:', err);
  }
}

/**
 * Generates an executive, beautifully formatted plain-text financial summary
 * ideal for instant clipboard copying or sharing via WhatsApp, Telegram, or Email.
 */
export function buildReportTextSummary(model: ReportModel): string {
  const { metadata, reportType, account, scope, kpis, walletLedgers = [], currencyBreakdown = [], expenseCategories = [] } = model;
  const baseSymbol = scope.baseCurrency?.symbol || 'SAR';
  const baseCode = scope.baseCurrency?.code || 'SAR';

  const typeTitles: Record<ReportType, string> = {
    summary: 'الملخص المالي التنفيذي',
    detailed: 'كشف القيود والمعاملات التفصيلي',
    category: 'تقرير تحليل الميزانية والإنفاق',
    wealth: 'تقرير صافي الثروة وتوزيع المحافظ',
    debts: 'كشف الذمم والديون والالتزامات',
    savings_goals: 'تقرير الأهداف المالية والمدخرات',
  };

  const titleAr = typeTitles[reportType] || 'التقرير المالي';
  const sign = kpis.netSavings >= 0 ? '+' : '';

  const lines: string[] = [
    `📊 *تطبيق ثـري المالي | ${titleAr}*`,
    `━━━━━━━━━━━━━━━━━━━━`,
    `👤 *الحساب:* ${account.name}`,
    `💼 *النطاق:* ${scope.walletNameAr}`,
    `📅 *الفترة:* ${scope.periodLabelAr}`,
    `🔢 *إجمالي العمليات:* ${kpis.totalTransactions} حركة`,
    `━━━━━━━━━━━━━━━━━━━━`,
    `📈 *المؤشرات المالية الرئيسية (${baseCode}):*`,
    `• الواردات (المقبوضات): +${Math.round(kpis.totalIncome).toLocaleString()} ${baseSymbol} (${kpis.incomeCount} قيد)`,
    `• المنصرفات (المصروفات): -${Math.round(kpis.totalExpense).toLocaleString()} ${baseSymbol} (${kpis.expenseCount + kpis.transferCount} قيد)`,
    `• صافي الفائض / العجز: ${sign}${Math.round(kpis.netSavings).toLocaleString()} ${baseSymbol} (${kpis.savingsRatePercent}% ادخار)`,
    `• الرصيد الختامي: ${Math.round(kpis.closingBalance).toLocaleString()} ${baseSymbol}`,
  ];

  if (walletLedgers.length > 0) {
    lines.push(`━━━━━━━━━━━━━━━━━━━━`);
    lines.push(`🏦 *تفصيل أرصدة وحركة المحافظ:*`);
    walletLedgers.forEach((w) => {
      const sym = w.metadata?.symbol || w.currencyCode;
      lines.push(
        `• *${w.walletName}* (${w.currencyCode}): افتتاحي ${Math.round(w.openingBalance).toLocaleString()} | وارد +${Math.round(w.totalIncome).toLocaleString()} | منصرف -${Math.round(w.totalExpense).toLocaleString()} | *الختامي: ${Math.round(w.closingBalance).toLocaleString()} ${sym}*`
      );
    });
  }

  if (currencyBreakdown.length > 1) {
    lines.push(`━━━━━━━━━━━━━━━━━━━━`);
    lines.push(`💱 *تفصيل العملات المتعددة:*`);
    currencyBreakdown.forEach((cb) => {
      lines.push(
        `• ${cb.code} (${cb.metadata.nameAr}): صافي ${cb.net >= 0 ? '+' : ''}${Math.round(cb.net).toLocaleString()} ${cb.metadata.symbol} | ختامي: ${Math.round(cb.closingBalance).toLocaleString()} ${cb.metadata.symbol}`
      );
    });
  }

  if (expenseCategories.length > 0) {
    lines.push(`━━━━━━━━━━━━━━━━━━━━`);
    lines.push(`🏷️ *أبرز بنود الإنفاق:*`);
    expenseCategories.slice(0, 4).forEach((cat) => {
      lines.push(
        `• ${cat.name}: ${Math.round(cat.totalAmount).toLocaleString()} ${baseSymbol} (${Math.round(cat.percentageOfTotal)}%)`
      );
    });
  }

  lines.push(`━━━━━━━━━━━━━━━━━━━━`);
  lines.push(`📅 تاريخ الإصدار: ${metadata.generatedAtFormattedAr}`);
  lines.push(`📱 مستخرج عبر تطبيق ثـري للإدارة المالية الذكية`);

  return lines.join('\n');
}
