import { CurrencyMetadata } from './currencyMetadata';
import { AccountingViewMode, TransactionType } from '../../types';

export type ReportType = 'summary' | 'detailed' | 'category' | 'wealth' | 'debts' | 'savings_goals';
export type ReportLanguage = 'ar' | 'en';

export interface ReportQueryParams {
  type: ReportType;
  reportType?: ReportType;
  walletId?: string | null;
  walletIds?: string[] | null; // Multi-wallet selection (e.g. 2 out of 5)
  currencyCode?: string | null; // null or undefined means 'ALL_CURRENCIES'
  dateRangePreset?: string;
  startDate?: string | null; // YYYY-MM-DD
  endDate?: string | null;   // YYYY-MM-DD
  language?: ReportLanguage;
  targetCurrencyCode?: string; // Default base valuation currency (e.g. 'SAR')
  accountingViewMode?: AccountingViewMode; // 'strict_accounting' | 'cash_outflow'
}

export interface ReportAccountInfo {
  name: string;
  email?: string;
  accountTypeAr: string;
  accountTypeEn: string;
  totalWallets: number;
}

export interface ReportSelectedWalletItem {
  id: string;
  name: string;
  currencyCode: string;
  color?: string;
}

export interface ReportCurrencyScopeItem {
  code: string;
  nameAr: string;
  nameEn: string;
  symbol: string;
}

export interface ReportScopeInfo {
  walletId?: string | null;
  walletIds?: string[] | null;
  selectedWallets: ReportSelectedWalletItem[];
  isAllWallets: boolean;
  currenciesInScope: ReportCurrencyScopeItem[];
  walletNameAr: string;
  walletNameEn: string;
  currencyFilter?: string | null; // null if all currencies
  isAllCurrencies: boolean;
  currencyMetadata?: CurrencyMetadata;
  startDate?: string | null;
  endDate?: string | null;
  periodLabelAr: string;
  periodLabelEn: string;
  baseCurrency: CurrencyMetadata;
}

export interface ReportKPIs {
  totalIncome: number;
  totalExpense: number;
  earmarkedSavings?: number;
  netSavings: number;
  savingsRatePercent: number;
  expenseRatioPercent: number;
  incomeCount: number;
  expenseCount: number;
  transferCount: number;
  totalTransactions: number;
  avgIncomePerTx: number;
  avgExpensePerTx: number;
  openingBalance: number;
  closingBalance: number;
  highestExpenseCategory?: {
    name: string;
    amount: number;
    percentage: number;
  };
  highestIncomeSource?: {
    name: string;
    amount: number;
    percentage: number;
  };
}

export interface ReportCurrencyBreakdown {
  code: string;
  metadata: CurrencyMetadata;
  openingBalance: number;
  income: number;
  expense: number;
  net: number;
  closingBalance: number;
  transactionCount: number;
  convertedNetToBase: number;
  convertedClosingToBase: number;
  exchangeRateToBase: number;
}

export interface ReportCategorySummary {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: 'income' | 'expense';
  totalAmount: number;
  transactionCount: number;
  percentageOfTotal: number;
}

export interface ReportWalletSummary {
  id: string;
  name: string;
  currencyCode: string;
  color: string;
  rawBalance: number;
  convertedBalance: number;
  percentageOfTotalWealth: number;
}

export interface ReportLedgerEntry {
  id: string;
  index: number;
  date: string;
  formattedDateAr: string;
  formattedDateEn: string;
  time?: string;
  type: TransactionType;
  typeLabelAr: string;
  typeLabelEn: string;
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  categoryIcon: string;
  walletId: string;
  walletName: string;
  walletCurrencyCode?: string;
  walletDeductionAmount?: number;
  isCrossCurrencyWithWallet?: boolean;
  exchangeRateToWallet?: number;
  note: string;
  foreignAmount?: number;
  foreignCurrency?: string;
  exchangeRate?: number;
  conversionNote?: string;
  originalAmount: number;
  currencyCode: string;
  currencySymbol: string;
  convertedAmount: number;
  baseCurrencyCode: string;
  baseCurrencySymbol: string;
  runningBalance?: number;
  currencyRunningBalance?: number; // Running balance purely within this transaction's native currency stream
  walletRunningBalance?: number;   // Running balance purely within this transaction's specific wallet
  walletEntryDirection?: 'inflow' | 'outflow';
  // Unified-ledger semantics: internal transfers between in-scope wallets are
  // P&L-neutral (they never move the unified running balance), inflow entries
  // add money to the scope from outside, outflow entries remove it.
  unifiedEntryDirection?: 'inflow' | 'outflow' | 'internal';
}

export interface ReportCurrencyLedgerGroup {
  currencyCode: string;
  metadata: CurrencyMetadata;
  openingBalance: number;
  totalIncome: number;
  totalExpense: number;
  netAmount: number;
  closingBalance: number;
  transactions: ReportLedgerEntry[];
}

export interface ReportWalletLedgerGroup {
  walletId: string;
  walletName: string;
  walletColor: string;
  currencyCode: string;
  metadata: CurrencyMetadata;
  openingBalance: number;
  totalIncome: number;
  totalExpense: number;
  netAmount: number;
  closingBalance: number;
  convertedClosingToBase: number;
  transactions: ReportLedgerEntry[];
}

export interface ReportMetadataInfo {
  reportId: string;
  reportType?: ReportType;
  fingerprint: string;
  generatedAtISO: string;
  generatedAtFormattedAr: string;
  generatedAtFormattedEn: string;
  generatedTimeFormattedAr: string;
  generatedTimeFormattedEn: string;
  qrPayload: string;
  qrDataUrl?: string;
  appNameAr: string;
  appNameEn: string;
  language: ReportLanguage;
  version: string;
}

export interface ReportBudgetSummary {
  categoryId: string;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
  budgetAmount: number;
  spentAmount: number;
  remainingAmount: number;
  percentageUsed: number;
  isOverBudget: boolean;
  statusLabelAr: string;
}

export interface ReportDebtItem {
  id: string;
  personName: string;
  personPhone?: string;
  type: 'to_me' | 'on_me';
  typeLabelAr: string;
  originalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  convertedRemaining: number;
  currency: string;
  createdAt: string;
  dueDate?: string;
  isPaid: boolean;
  status: 'active' | 'partial' | 'settled' | 'overdue';
  statusLabelAr: string;
  note: string;
  paymentCount: number;
}

export interface ReportDebtSummary {
  totalReceivable: number; // ديون لي
  totalPayable: number;    // ديون علي
  netDebtPosition: number; // الصافي (ديون لي - ديون علي)
  receivableCount: number;
  payableCount: number;
  settledCount: number;
  activeCount: number;
  overdueCount: number;
  items: ReportDebtItem[];
}

export interface ReportGoalItem {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  convertedTarget: number;
  convertedCurrent: number;
  progressPercent: number;
  remainingAmount: number;
  deadline?: string;
  icon: string;
  color: string;
  isCompleted: boolean;
}

export interface ReportGoalSummary {
  totalTargetAmount: number;
  totalSavedAmount: number;
  overallProgressPercent: number;
  goalsCount: number;
  completedCount: number;
  items: ReportGoalItem[];
}

export interface ReportModel {
  metadata: ReportMetadataInfo;
  reportType: ReportType;
  account: ReportAccountInfo;
  scope: ReportScopeInfo;
  kpis: ReportKPIs;
  currencyBreakdown: ReportCurrencyBreakdown[];
  walletSummaries: ReportWalletSummary[];
  expenseCategories: ReportCategorySummary[];
  incomeCategories: ReportCategorySummary[];
  transactions: ReportLedgerEntry[];
  ledger?: ReportLedgerEntry[];
  currencyLedgers?: ReportCurrencyLedgerGroup[]; // Currency-segregated ledgers with independent running balances
  walletLedgers?: ReportWalletLedgerGroup[];     // Wallet-segregated ledgers with independent per-wallet running balances
  budgets?: ReportBudgetSummary[];
  debts?: ReportDebtSummary;
  goals?: ReportGoalSummary;
  validation: {
    isValid: boolean;
    errors: string[];
    warnings: string[];
  };
}
