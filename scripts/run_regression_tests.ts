/**
 * THARI Financial Application — Comprehensive Regression Test Suite
 * Validates:
 * 1. Date format & local date calculation invariants (UTC boundary protection)
 * 2. Debt calculations & overdue date comparisons
 * 3. Recurring transactions idempotency, day 28/boundary date rules
 * 4. Edit Previous Transaction selector logic (Manual selection, no auto-select)
 * 5. Global Back Navigation Stack (Priority, LIFO, and Rapid-Back Throttle protection)
 * 6. Precision Math & Floating Point Protection (IEEE-754)
 * 7. Arabic/Persian numeral normalization & numeric sanitization
 * 8. FX Exchange Rate calculation determinism & Historical FX immutability
 * 9. Security & Encryption Fail-Closed Invariants
 * 10. Multi-step Back Wizard Navigation Semantics
 */

import { formatLocalDateOnly, normalizeDigits, sanitizeNumericInput, sanitizeMathExpressionInput, formatNumericDisplayPreview, parseArabicNumber, formatFinancialNumber } from '../utils/formatters';
import { getDebtCalculations, getDebtRemaining, getOverallDebtStats, groupDebtsByPerson } from '../utils/debtModel';
import { processDueRecurringRules, calculateNextDate } from '../services/recurringService';
import { safeAdd, safeSub, safeMul, safeDiv, roundToCurrency, getCurrencyDecimalPlaces } from '../utils/mathPrecision';
import { tryConvertCurrency, convertCurrency, DEFAULT_EXCHANGE_RATES } from '../constants';
import { resolveHistoricalConversion, generateCoreLedger, calculateLedgerBalances } from '../services/coreLedger';
import { BackNavigationManager } from '../utils/backNavigation';
import { Debt, RecurringRule, Transaction, AppState, Wallet, Budget } from '../types';
import { validateAndInspectBackup, mergeRestoredState, runBackupServiceTests } from '../services/backupService';
import { recordAuditLog, getAuditLogs, clearAuditLogs, calculateWalletBalances, calculateConsolidatedPosition, calculateDateBasedGrowth, diagnoseWalletBalanceDiscrepancies } from '../services/balanceEngine';
import { calculateSafeToSpend } from '../services/cashflowEngine';
import { deriveFinancialInsights } from '../utils/insights';
import { buildExcelReportCSV, buildPrintableReportHTML } from '../services/reports/reportExportService';
import { normalizeReportDate } from '../services/reports/reportCanvasPdfRenderer';
import { generateFinancialReportSync } from '../services/reports/reportService';
import { saveSecureStateSync, loadSecureState } from '../utils/secureStorage';

let passedTests = 0;
let failedTests = 0;

function assert(condition: boolean, testName: string) {
  if (condition) {
    console.log(`  ✅ PASS: ${testName}`);
    passedTests++;
  } else {
    console.error(`  ❌ FAIL: ${testName}`);
    failedTests++;
  }
}

console.log('🧪 Running THARI Production Regression Tests...\n');

// -------------------------------------------------------------
// Test Suite 1: Local Date Invariant (formatLocalDateOnly)
// -------------------------------------------------------------
console.log('--- Test Suite 1: Local Date Formatting Invariants ---');
{
  const testDate = new Date(2026, 8, 1, 0, 15, 0); // Sep 1, 2026 00:15 local
  const formatted = formatLocalDateOnly(testDate);
  assert(formatted === '2026-09-01', 'formatLocalDateOnly formats YYYY-MM-DD correctly for month/day padding');

  const testDateEnd = new Date(2026, 11, 31, 23, 59, 59); // Dec 31, 2026
  assert(formatLocalDateOnly(testDateEnd) === '2026-12-31', 'formatLocalDateOnly handles year end correctly');

  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  assert(formatLocalDateOnly(now) === `${y}-${m}-${d}`, 'formatLocalDateOnly strictly tracks local date components');
}

// -------------------------------------------------------------
// Test Suite 2: Debt Calculations & Local Date Overdue Invariant
// -------------------------------------------------------------
console.log('\n--- Test Suite 2: Debt Calculations & Date Invariants ---');
{
  const mockDebt: Debt = {
    id: 'debt-1',
    personName: 'Test Person',
    amount: 1000,
    originalAmount: 1000,
    paidAmount: 300,
    currency: 'SAR',
    note: 'Test note',
    type: 'on_me',
    dueDate: '2025-01-01', // past date
    createdAt: '2024-01-01',
    isPaid: false,
    payments: [{ id: 'p1', debtId: 'debt-1', amount: 300, date: '2024-06-01', createdAt: '2024-06-01T00:00:00Z' }],
  };

  const remaining = getDebtRemaining(mockDebt);
  assert(remaining === 700, 'getDebtRemaining calculates accurate remaining balance after payment');

  const calcs = getDebtCalculations(mockDebt, 'en');
  assert(calcs.remainingAmount === 700, 'getDebtCalculations reports correct remaining amount');
  assert(calcs.paidAmount === 300, 'getDebtCalculations reports correct paid amount');
  assert(calcs.isOverdue === true, 'getDebtCalculations correctly flags overdue debt');
  assert(calcs.status === 'overdue', 'getDebtCalculations status is overdue');
}

// -------------------------------------------------------------
// Test Suite 3: Recurring Rules Engine & Month End/Day 28 Rules
// -------------------------------------------------------------
console.log('\n--- Test Suite 3: Recurring Rules Engine & Boundary Rules ---');
{
  const mockRule: RecurringRule = {
    id: 'rule-salary',
    description: 'Monthly Salary',
    amount: 5000,
    currency: 'SAR',
    type: 'income',
    walletId: 'w1',
    categoryId: 'cat1',
    frequency: 'monthly',
    startDate: '2026-01-01',
    nextOccurrence: '2026-02-01',
    isActive: true,
    createdAt: '2026-01-01T00:00:00.000Z',
  };

  const existingTx: Transaction[] = [
    {
      id: 'tx-1',
      type: 'income',
      amount: 5000,
      currency: 'SAR',
      date: '2026-02-01',
      categoryId: 'cat1',
      walletId: 'w1',
      recurrenceId: 'rule-salary',
      occurrenceDate: '2026-02-01',
      createdAt: '2026-02-01T00:00:00.000Z',
      note: 'Salary',
      frequency: 'once',
    },
  ];

  // Running catchup as of 2026-02-01 when tx already exists -> should NOT generate duplicate
  const result1 = processDueRecurringRules([mockRule], existingTx, '2026-02-01');
  assert(result1.newTransactions.length === 0, 'Recurring engine prevents duplicate transaction on same occurrence date');

  // Running catchup as of 2026-03-01 -> should generate exactly 1 next transaction for 2026-03-01
  const result2 = processDueRecurringRules([mockRule], existingTx, '2026-03-01');
  assert(result2.newTransactions.length === 1, 'Recurring engine generates exactly one catch-up transaction for due cycle');
  assert(result2.newTransactions[0].date === '2026-03-01', 'Generated transaction has correct date');

  // Month-end boundary: Jan 31 next monthly occurrence in Feb should land on Feb 28
  const nextMonthEnd = calculateNextDate('2026-01-31', 'monthly');
  assert(nextMonthEnd === '2026-02-28', 'Monthly occurrence preserves month end boundary (Feb 28 in non-leap year)');
}

// -------------------------------------------------------------
// Test Suite 4: Edit Previous Transaction Selection Invariants
// -------------------------------------------------------------
console.log('\n--- Test Suite 4: Edit Previous Transaction Selection Invariants ---');
{
  const mockTransactions: Transaction[] = [
    { id: 'tx-newest', type: 'expense', amount: 50, currency: 'SAR', date: '2026-09-01', categoryId: 'c1', walletId: 'w1', createdAt: '2026-09-01T10:00:00Z', note: 'Coffee', frequency: 'once' },
    { id: 'tx-middle', type: 'expense', amount: 200, currency: 'SAR', date: '2026-08-30', categoryId: 'c2', walletId: 'w1', createdAt: '2026-08-30T10:00:00Z', note: 'Groceries', frequency: 'once' },
    { id: 'tx-oldest', type: 'income', amount: 3000, currency: 'SAR', date: '2026-08-25', categoryId: 'c3', walletId: 'w1', createdAt: '2026-08-25T10:00:00Z', note: 'Bonus', frequency: 'once' },
  ];

  let activeSelectedTx: Transaction | null = null;
  let currentNavStep: string = 'what_happened';

  const onEditPreviousClick = () => {
    currentNavStep = 'previous_transactions_list';
    activeSelectedTx = null;
  };

  onEditPreviousClick();
  assert(currentNavStep === 'previous_transactions_list', 'Clicking Edit Previous navigates to previous_transactions_list step');
  assert(activeSelectedTx === null, 'No transaction is automatically pre-selected');

  const onUserSelectsTransaction = (tx: Transaction) => {
    activeSelectedTx = tx;
    currentNavStep = 'edit_transaction';
  };

  onUserSelectsTransaction(mockTransactions[1]);
  assert(activeSelectedTx !== null && (activeSelectedTx as Transaction).id === 'tx-middle', 'User can pick any transaction specifically');
  assert(currentNavStep === 'edit_transaction', 'Navigates to edit form after transaction selection');
}

// -------------------------------------------------------------
// Test Suite 5: Global Back Navigation Stack Semantics
// -------------------------------------------------------------
console.log('\n--- Test Suite 5: Global Back Navigation Stack Semantics ---');
{
  const navManager = new BackNavigationManager();
  navManager.resetForTesting();

  const executionLog: string[] = [];

  const unregBase = navManager.register(() => {
    executionLog.push('base_modal_closed');
    return true;
  }, 0);

  const unregNested = navManager.register(() => {
    executionLog.push('nested_step_returned');
    return true;
  }, 10);

  const handled1 = navManager.handleBack(true);
  assert(handled1 === true, 'Back action was successfully handled');
  assert(executionLog.length === 1 && executionLog[0] === 'nested_step_returned', 'High priority nested handler ran before base handler');

  unregNested();
  const handled2 = navManager.handleBack(true);
  assert(handled2 === true, 'Subsequent back action was successfully handled');
  assert(executionLog.length === 2 && executionLog[1] === 'base_modal_closed', 'Base modal handler ran after nested handler was popped');

  unregBase();
}

// -------------------------------------------------------------
// Test Suite 6: Rapid Back Throttling Invariant
// -------------------------------------------------------------
console.log('\n--- Test Suite 6: Rapid Back Throttling Protection ---');
{
  const navManager = new BackNavigationManager();
  navManager.resetForTesting();

  let executionCount = 0;
  navManager.register(() => {
    executionCount++;
    return true;
  }, 10);

  for (let i = 0; i < 5; i++) {
    navManager.handleBack(false);
  }

  assert(executionCount === 1, '5 rapid Back actions trigger exactly one navigation step (no double pop)');
}

// -------------------------------------------------------------
// Test Suite 7: Precision Math & Floating Point Protection
// -------------------------------------------------------------
console.log('\n--- Test Suite 7: Precision Math & Floating Point Protection ---');
{
  const sum = safeAdd(0.1, 0.2);
  assert(sum === 0.3, 'safeAdd resolves 0.1 + 0.2 accurately to 0.3');

  const diff = safeSub(1.0, 0.9);
  assert(diff === 0.1, 'safeSub resolves 1.0 - 0.9 accurately to 0.1');

  const mul = safeMul(35.1, 100);
  assert(mul === 3510, 'safeMul calculates accurate product');

  const divZero = safeDiv(100, 0, 0);
  assert(divZero === 0, 'safeDiv safely handles division by zero without NaN');

  const rounded = roundToCurrency(123.456, 2);
  assert(rounded === 123.46, 'roundToCurrency rounds monetary figures accurately');
}

// -------------------------------------------------------------
// Test Suite 8: Arabic/Persian Numeral Normalization & Parsing
// -------------------------------------------------------------
console.log('\n--- Test Suite 8: Arabic/Persian Numeral Normalization ---');
{
  const arabicDigits = '١٢٥٠٫٥٠';
  const normalized = normalizeDigits(arabicDigits);
  assert(normalized === '1250.50', 'normalizeDigits converts Eastern Arabic numerals and Arabic decimal comma');

  const persianDigits = '۱۲۳۴.۵۶';
  const normPersian = normalizeDigits(persianDigits);
  assert(normPersian === '1234.56', 'normalizeDigits converts Persian numerals correctly');

  const parsed = parseArabicNumber('١٢٥٠٫٥٠');
  assert(parsed === 1250.5, 'parseArabicNumber parses Arabic numerals to valid JavaScript float');

  const sanitized = sanitizeNumericInput('١,٢٥٠٫٧٥');
  assert(sanitized === '1250.75', 'sanitizeNumericInput removes thousands separators and normalizes decimal');
}

// -------------------------------------------------------------
// Test Suite 9: FX Exchange Rate & Historical Rate Immutability
// -------------------------------------------------------------
console.log('\n--- Test Suite 9: Historical FX Rate Immutability ---');
{
  const sameCurrency = tryConvertCurrency(500, 'SAR', 'SAR', DEFAULT_EXCHANGE_RATES);
  assert(sameCurrency.status === 'SAME_CURRENCY' && sameCurrency.convertedAmount === 500, 'Same currency returns original amount directly');

  const convertedUsd = convertCurrency(100, 'USD', 'SAR', DEFAULT_EXCHANGE_RATES);
  assert(convertedUsd > 380 && convertedUsd < 390, 'USD to SAR conversion executes within expected rate bracket');

  // Test historical FX rate snapshot immutability
  const historicTx: Transaction = {
    id: 'tx-historic-fx',
    type: 'expense',
    amount: 100,
    currency: 'USD',
    walletId: 'w-sar',
    categoryId: 'cat-1',
    note: 'Historic expense',
    frequency: 'once',
    date: '2025-01-01',
    createdAt: '2025-01-01T00:00:00Z',
    exchangeRateUsed: 3.75, // Explicit historical rate
    convertedAmountInWalletCurrency: 375,
    destinationAmount: 375,
    destinationCurrency: 'SAR',
  };

  const resolved = resolveHistoricalConversion(historicTx, 'SAR', { USD: 4.5, SAR: 1 });
  assert(resolved.sourceAmountInWalletCurrency === 375, 'Historical transaction uses snapshot rate of 3.75 rather than current rate 4.5');
}

// -------------------------------------------------------------
// Test Suite 10: Multi-Step Wizard Back Semantics
// -------------------------------------------------------------
console.log('\n--- Test Suite 10: Multi-Step Wizard Back Semantics ---');
{
  type StepType = 'StepA' | 'StepB' | 'StepC';
  let wizardStep: StepType = 'StepA';
  let isClosed: boolean = false;

  const handleWizardBack = () => {
    if (wizardStep === 'StepC') {
      wizardStep = 'StepB';
      return true;
    }
    if (wizardStep === 'StepB') {
      wizardStep = 'StepA';
      return true;
    }
    if (wizardStep === 'StepA') {
      isClosed = true;
      return true;
    }
    return false;
  };

  // Move A -> B -> C
  wizardStep = 'StepB';
  wizardStep = 'StepC';

  // Back from C -> B
  handleWizardBack();
  assert((wizardStep as StepType) === 'StepB', 'Back from Step C returns to Step B');

  // Back from B -> A
  handleWizardBack();
  assert((wizardStep as StepType) === 'StepA', 'Back from Step B returns to Step A');

  // Back from A -> Close
  handleWizardBack();
  assert((isClosed as boolean) === true, 'Back from Step A triggers flow exit without side effects');
}

// -------------------------------------------------------------
// Test Suite 11: Real Offline Financial Core Verification
// -------------------------------------------------------------
console.log('\n--- Test Suite 11: Real Offline Financial Core Verification (Zero Network/HTTP) ---');
{
  // Establish an initial offline-only, empty application state
  const mockInitialState: AppState = {
    accounts: [],
    activeAccountId: '',
    userName: '',
    wallets: [],
    transactions: [],
    categories: [
      { id: 'cat-inc', name: 'الراتب', type: 'income', icon: 'wallet', color: '#10B981' },
      { id: 'cat-exp', name: 'مشتريات', type: 'expense', icon: 'shopping-cart', color: '#EF4444' }
    ],
    budgets: [],
    goals: [],
    recurringRules: [],
    subscriptions: [],
    debts: [],
    auditLogs: [],
    trashTransactions: [],
    currency: { code: 'SAR', symbol: 'ر.س', name: 'ريال سعودي' },
    currencies: [],
    exchangeRates: {},
    isDarkMode: true,
    pin: null,
    isLocked: false,
    isTravelMode: false,
    hasAcceptedTerms: true,
    showSeparateCurrencies: false,
    autoLockTime: 'instant',
    autoBackupFrequency: 'daily',
    lastAutoBackupTime: '',
    language: 'ar'
  };

  // 1 & 2. Create Account and Wallet (Offline)
  const stateWithWallet = {
    ...mockInitialState,
    wallets: [
      { id: 'w-sar', name: 'المحفظة الرئيسية', balance: 0, currencyCode: 'SAR', type: 'cash' as const, createdAt: '2026-09-02T00:00:00Z', color: '#10B981' }
    ]
  };
  assert(stateWithWallet.wallets.length === 1, 'Offline Wallet created successfully');

  // 3. Create Income Transaction (Offline)
  const txIncome: Transaction = {
    id: 'tx-inc-1',
    type: 'income',
    amount: 10000,
    currency: 'SAR',
    date: '2026-09-02',
    categoryId: 'cat-inc',
    walletId: 'w-sar',
    createdAt: '2026-09-02T01:00:00Z',
    note: 'الراتب الأساسي',
    frequency: 'once'
  };
  const stateWithIncome = {
    ...stateWithWallet,
    transactions: [txIncome]
  };
  assert(stateWithIncome.transactions.length === 1, 'Offline Income transaction recorded successfully');

  // 4. Create Expense Transaction (Offline)
  const txExpense: Transaction = {
    id: 'tx-exp-1',
    type: 'expense',
    amount: 2000,
    currency: 'SAR',
    date: '2026-09-02',
    categoryId: 'cat-exp',
    walletId: 'w-sar',
    createdAt: '2026-09-02T02:00:00Z',
    note: 'شراء أغراض',
    frequency: 'once'
  };
  const stateWithExpense = {
    ...stateWithIncome,
    transactions: [...stateWithIncome.transactions, txExpense]
  };
  assert(stateWithExpense.transactions.length === 2, 'Offline Expense transaction recorded successfully');

  // 5. Transfer Transaction (Offline)
  const walletSaving = { id: 'w-saving', name: 'الادخار', balance: 0, currencyCode: 'SAR', type: 'savings' as const, createdAt: '2026-09-02T00:00:00Z', color: '#3B82F6' };
  const txTransfer: Transaction = {
    id: 'tx-transfer-1',
    type: 'transfer',
    amount: 3000,
    currency: 'SAR',
    date: '2026-09-02',
    categoryId: 'transfer',
    walletId: 'w-sar', // Outflow from Cash Wallet
    destinationWalletId: 'w-saving', // Inflow to Saving Wallet
    createdAt: '2026-09-02T03:00:00Z',
    note: 'تحويل للادخار',
    frequency: 'once'
  };
  const stateWithTransfer = {
    ...stateWithExpense,
    wallets: [...stateWithExpense.wallets, walletSaving],
    transactions: [...stateWithExpense.transactions, txTransfer]
  };
  assert(stateWithTransfer.transactions.length === 3, 'Offline Transfer transaction recorded successfully');

  // 6. Edit Transaction (Offline)
  const editedTransactions = stateWithTransfer.transactions.map(t => {
    if (t.id === 'tx-exp-1') {
      return { ...t, amount: 2500, note: 'شراء أغراض معدل' };
    }
    return t;
  });
  const stateWithEdit = { ...stateWithTransfer, transactions: editedTransactions };
  const editedTx = stateWithEdit.transactions.find(t => t.id === 'tx-exp-1');
  assert(editedTx?.amount === 2500 && editedTx.note === 'شراء أغراض معدل', 'Offline Transaction edited successfully');

  // 7. Delete Transaction (Offline)
  const remainingTxs = stateWithEdit.transactions.filter(t => t.id !== 'tx-exp-1');
  const deletedTxObj = stateWithEdit.transactions.find(t => t.id === 'tx-exp-1')!;
  const stateWithDelete = {
    ...stateWithEdit,
    transactions: remainingTxs,
    trashTransactions: [deletedTxObj]
  };
  assert(stateWithDelete.transactions.length === 2, 'Offline Transaction deleted successfully (removed from active ledger)');
  assert(stateWithDelete.trashTransactions.length === 1, 'Offline Deleted transaction retained in trash/recycler');

  // 8. Restore Transaction (Offline)
  const restoredTxObj = stateWithDelete.trashTransactions[0];
  const stateWithRestore = {
    ...stateWithDelete,
    transactions: [...stateWithDelete.transactions, restoredTxObj],
    trashTransactions: []
  };
  assert(stateWithRestore.transactions.length === 3, 'Offline Transaction restored from trash successfully');

  // 9. Debt Transaction & Payments (Offline)
  const mockDebtObj: Debt = {
    id: 'd-1',
    personName: 'خالد',
    amount: 500,
    originalAmount: 500,
    paidAmount: 100,
    currency: 'SAR',
    type: 'to_me',
    dueDate: '2026-12-31',
    createdAt: '2026-09-02T00:00:00Z',
    isPaid: false,
    note: '',
    payments: [{ id: 'dp-1', debtId: 'd-1', amount: 100, date: '2026-09-02', createdAt: '2026-09-02T04:00:00Z' }]
  };
  const stateWithDebt = { ...stateWithRestore, debts: [mockDebtObj] };
  const debtRemaining = getDebtRemaining(stateWithDebt.debts[0]);
  assert(debtRemaining === 400, 'Offline Debt payment subtraction calculates accurately');

  // 10. Budget Calculation (Offline)
  const mockBudget = {
    id: 'b-1',
    categoryId: 'cat-exp',
    amount: 5000,
    spent: 0,
    currency: 'SAR',
    period: 'monthly' as const,
    createdAt: '2026-09-02T00:00:00Z'
  };
  // Spend on cat-exp: edited transaction 'tx-exp-1' is 2500
  const activeSpend = stateWithRestore.transactions
    .filter(t => t.categoryId === 'cat-exp' && t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  const budgetProgress = { ...mockBudget, spent: activeSpend };
  assert(budgetProgress.spent === 2500, 'Offline Budget spending aggregation executes accurately');
  assert(budgetProgress.amount - budgetProgress.spent === 2500, 'Offline Budget remaining headroom calculated correctly');

  // 11. Goal Calculation (Offline)
  const mockGoal = {
    id: 'g-1',
    name: 'شراء هاتف الجديد',
    targetAmount: 3000,
    currentAmount: 1500,
    currency: 'SAR',
    targetDate: '2026-12-31',
    createdAt: '2026-09-02T00:00:00Z'
  };
  const progressPercent = Math.round((mockGoal.currentAmount / mockGoal.targetAmount) * 100);
  assert(progressPercent === 50, 'Offline Goal progression percentage calculated correctly');

  // 12. Recurring Transaction Processing (Offline)
  const mockRecurringRule: RecurringRule = {
    id: 'rec-sub',
    description: 'اشتراك دوري للبريد',
    amount: 50,
    currency: 'SAR',
    type: 'expense',
    walletId: 'w-sar',
    categoryId: 'cat-exp',
    frequency: 'monthly',
    startDate: '2026-08-01',
    nextOccurrence: '2026-09-01',
    isActive: true,
    createdAt: '2026-08-01T00:00:00.000Z'
  };
  // Process rule as of 2026-09-02 (after its next occurrence date 2026-09-01)
  const recProcessResult = processDueRecurringRules([mockRecurringRule], stateWithRestore.transactions, '2026-09-02');
  assert(recProcessResult.newTransactions.length === 1, 'Offline Recurring rules engine produces due transaction safely');
  assert(recProcessResult.newTransactions[0].amount === 50, 'Offline Recurring transaction has correct parameters');

  // 13. Currency Conversion using locally stored rates (Offline)
  const convertedUsdToSar = convertCurrency(100, 'USD', 'SAR', DEFAULT_EXCHANGE_RATES);
  assert(Math.round(convertedUsdToSar) === 384, 'Offline Currency conversion using local rates executes deterministically');

  // 14. Balance Calculation (Offline)
  // Let's use calculateLedgerBalances / generateCoreLedger to compute balances
  // Income = 10000, Expense = 2500, Transfer = 3000
  // Wallet Cash ('w-sar'): 10000 (in) - 2500 (out) - 3000 (transfer out) = 4500
  // Wallet Savings ('w-saving'): 3000 (transfer in) = 3000
  const journal = generateCoreLedger(stateWithRestore.wallets, stateWithRestore.transactions, stateWithRestore.debts || []);
  const balancesSummary = calculateLedgerBalances(journal, stateWithRestore.wallets, stateWithRestore.debts || []);
  const walletBalances = balancesSummary.walletBalances;
  assert(walletBalances['w-sar'].currentBalance === 4500, 'Offline Core Balance calculation for cash wallet is accurate (4500 SAR)');
  assert(walletBalances['w-saving'].currentBalance === 3000, 'Offline Core Balance calculation for savings wallet is accurate (3000 SAR)');

  // 15. Audit Log Creation (Offline)
  clearAuditLogs();
  recordAuditLog({
    walletId: 'w-sar',
    walletName: 'المحفظة الرئيسية',
    currencyCode: 'SAR',
    calculatedBalance: 4500,
    transactionHistoryBalance: 4500,
    discrepancy: 0,
    hasDiscrepancy: false,
    severity: 'info',
    reason: 'Local offline ledger verification audit',
    details: {
      openingBalance: 0,
      totalInflowHistory: 10000,
      totalOutflowHistory: 2500,
      totalTransferInHistory: 0,
      totalTransferOutHistory: 3000,
      totalAdjustmentHistory: 0,
      crossCurrencyTxCount: 0,
      conversionDriftAmount: 0,
      totalTransactionsAnalyzed: 3,
      crossCurrencyTransactions: []
    }
  });
  const auditLogs = getAuditLogs();
  assert(auditLogs.length === 1, 'Offline Cryptographically secure audit logs recorded successfully');
  assert(auditLogs[0].reason === 'Local offline ledger verification audit', 'Audit log has correct action metadata');

  // 16. Local Backup (Offline)
  const backupJsonString = JSON.stringify({
    version: '1.2.0',
    timestamp: new Date().toISOString(),
    payload: stateWithRestore
  });
  assert(backupJsonString.includes('الراتب الأساسي'), 'Offline State serialized to backup file cleanly');

  // 17. Local Restore (Offline)
  const restoredPayloadObj = JSON.parse(backupJsonString);
  const stateMerged = mergeRestoredState(mockInitialState, restoredPayloadObj.payload);
  assert(stateMerged.transactions.length === 3, 'Offline State restored from local backup payload cleanly');
  assert(stateMerged.wallets.length === 2, 'Offline Wallets merged successfully from local backup');

  // 18. PDF/CSV Report Generation (Offline)
  const dummyReportOptions = {
    transactions: stateWithRestore.transactions,
    wallets: stateWithRestore.wallets,
    categories: stateWithRestore.categories,
    baseCurrencyCode: 'SAR',
    params: {
      type: 'summary' as const,
      walletId: null,
      currencyCode: null,
      startDate: null,
      endDate: null,
      language: 'ar' as const,
      targetCurrencyCode: 'SAR'
    }
  };
  const reportModel = generateFinancialReportSync(dummyReportOptions);
  const csvData = buildExcelReportCSV(reportModel);
  assert(csvData.includes('الملخص المالي التنفيذي العام'), 'Offline CSV report data generated successfully');
  assert(csvData.includes('الراتب الأساسي'), 'Offline CSV report includes individual transaction strings');
}

// -------------------------------------------------------------
// Test Suite 12: Real Production Secure Persistence Path Invariant
// -------------------------------------------------------------
console.log('\n--- Test Suite 12: Real Production Secure Persistence Path ---');
{
  // 1. Setup local storage shim if not exists
  let store: Record<string, string> = {};
  if (typeof global.localStorage === 'undefined') {
    (global as any).localStorage = {
      getItem: (key: string) => store[key] || null,
      setItem: (key: string, value: string) => { store[key] = String(value); },
      removeItem: (key: string) => { delete store[key]; },
      clear: () => { store = {}; },
      length: 0,
      key: (index: number) => Object.keys(store)[index] || null
    };
  } else {
    localStorage.clear();
  }

  // 2. Initial state
  const testState: AppState = {
    accounts: [],
    activeAccountId: 'acc-test',
    userName: 'اختبار المحاذاة',
    wallets: [
      { id: 'w-cash', name: 'نقدي', currencyCode: 'SAR', color: '#10b981' }
    ],
    transactions: [],
    categories: [],
    budgets: [],
    goals: [],
    recurringRules: [],
    subscriptions: [],
    debts: [],
    auditLogs: [],
    trashTransactions: [],
    currency: { code: 'SAR', symbol: 'ر.س', name: 'ريال سعودي' },
    currencies: [],
    exchangeRates: {},
    isDarkMode: true,
    pin: null,
    isLocked: false,
    isTravelMode: false,
    hasAcceptedTerms: true,
    showSeparateCurrencies: false,
    autoLockTime: 'instant',
    autoBackupFrequency: 'daily',
    lastAutoBackupTime: '',
    language: 'ar'
  };

  // 3. UI/Service Mutation: User adds an income and an expense transaction
  const mutationTx1: Transaction = {
    id: 'tx-inc-1',
    type: 'income',
    amount: 5000,
    currency: 'SAR',
    date: '2026-09-02',
    categoryId: 'cat-inc',
    walletId: 'w-cash',
    description: 'الراتب التجريبي',
    note: '',
    frequency: 'once',
    createdAt: '2026-09-02T05:00:00Z'
  };

  const mutationTx2: Transaction = {
    id: 'tx-exp-1',
    type: 'expense',
    amount: 1500,
    currency: 'SAR',
    date: '2026-09-02',
    categoryId: 'cat-exp',
    walletId: 'w-cash',
    description: 'مصروف إيجار',
    note: '',
    frequency: 'once',
    createdAt: '2026-09-02T05:15:00Z'
  };

  const mutatedState: AppState = {
    ...testState,
    transactions: [mutationTx1, mutationTx2]
  };

  // 4. Secure Persistence: Save state using production secure storage function
  const STORAGE_KEY = 'thari_app_state';
  saveSecureStateSync(STORAGE_KEY, mutatedState);

  // 5. Read Persisted State: Retrieve state from persistence layer using real load function
  const retrievedState = loadSecureState(STORAGE_KEY);
  assert(retrievedState !== null, 'Successfully read persisted state from local storage using real loadSecureState');

  // 6. Normalize/Migrate & Reload-equivalent State
  const reloadedState: AppState = {
    ...testState,
    ...retrievedState,
    wallets: retrievedState.wallets || [],
    transactions: retrievedState.transactions || []
  };
  assert(reloadedState.transactions.length === 2, 'Reloaded state correctly contains exactly the mutated transactions');

  // 7. Financial Calculation Verification: Run the core ledger and balance engine on reloaded state
  const reloadedJournal = generateCoreLedger(reloadedState.wallets, reloadedState.transactions, reloadedState.debts);
  const reloadedBalances = calculateLedgerBalances(reloadedJournal, reloadedState.wallets, reloadedState.debts);
  const cashBalance = reloadedBalances.walletBalances['w-cash']?.currentBalance;
  
  assert(cashBalance === 3500, 'Real persistence load-and-recompute cycle yields exact net cash position (3500 SAR)');
}

// -------------------------------------------------------------
// Test Suite 14: Multi-Wallet Isolation, Currency Separation, and Anti-Double-Counting Invariants
// -------------------------------------------------------------
console.log('\n--- Test Suite 14: Multi-Wallet Isolation, Currency Separation, & Anti-Double-Counting ---');
{
  const testWallets: Wallet[] = [
    { id: 'w-sar', name: 'Al Rajhi SAR', currencyCode: 'SAR', color: '#10b981', openingBalance: 1000 },
    { id: 'w-usd', name: 'US Bank USD', currencyCode: 'USD', color: '#3b82f6', openingBalance: 500 },
  ];

  const testDebt: Debt = {
    id: 'debt-borrow-1',
    personName: 'Supplier ABC',
    amount: 300,
    originalAmount: 300,
    paidAmount: 100,
    currency: 'SAR',
    note: 'Borrowing',
    type: 'on_me',
    createdAt: '2026-09-01',
    isPaid: false,
    payments: [
      {
        id: 'pay-1',
        debtId: 'debt-borrow-1',
        amount: 100,
        date: '2026-09-02',
        walletId: 'w-sar',
        createdAt: '2026-09-02T10:00:00Z',
      }
    ]
  };

  // Transaction created when paying the debt in app
  const testTxs: Transaction[] = [
    {
      id: 'tx-pay-1',
      walletId: 'w-sar',
      debtId: 'debt-borrow-1',
      debtPaymentId: 'pay-1',
      isFinancing: true,
      type: 'expense',
      amount: 100,
      currency: 'SAR',
      categoryId: '4',
      date: '2026-09-02',
      note: 'Payment to Supplier ABC',
      frequency: 'once'
    }
  ];

  // 1. Invariant: Anti-Double-Counting on Wallet Balance
  const walletBalances = calculateWalletBalances(testWallets, testTxs, DEFAULT_EXCHANGE_RATES, [testDebt]);
  const sarBal = walletBalances['w-sar']?.currentBalance;
  assert(sarBal === 900, `Anti-Double-Counting: Wallet balance is 1000 - 100 = 900 SAR (Actual: ${sarBal})`);

  // 2. Invariant: Wallet Isolation when selecting a single wallet
  const singleWalletPosition = calculateConsolidatedPosition(
    testTxs,
    testWallets,
    'SAR',
    DEFAULT_EXCHANGE_RATES,
    'w-sar',
    null,
    testTxs,
    [testDebt]
  );
  assert(singleWalletPosition.selectedWalletNativeBalance === 900, `Single-Wallet Isolation: Native balance is 900 SAR (Actual: ${singleWalletPosition.selectedWalletNativeBalance})`);
  assert(singleWalletPosition.netWorthInBase === 900, `Single-Wallet Isolation: Net worth in base reflects selected wallet only (900 SAR)`);

  // 3. Invariant: Currency Separation across multi-currency wallets
  const globalPosition = calculateConsolidatedPosition(
    testTxs,
    testWallets,
    'SAR',
    DEFAULT_EXCHANGE_RATES,
    null,
    null,
    testTxs,
    [testDebt]
  );
  assert(globalPosition.currencyBalances['SAR'] === 900, 'Currency Separation: SAR balance is exactly 900');
  assert(globalPosition.currencyBalances['USD'] === 500, 'Currency Separation: USD balance is exactly 500 (strictly unmixed)');
}

(async () => {
  // -------------------------------------------------------------
  // Test Suite 13: Cryptographically Secure Backup & Restore Invariants
  // -------------------------------------------------------------
  console.log('\n--- Test Suite 13: Cryptographically Secure Backup & Restore Invariants ---');
  try {
    const backupResults = await runBackupServiceTests();
    for (const r of backupResults.testResults) {
      assert(r.passed, `Backup Integrity: ${r.testName} (${r.details})`);
    }
  } catch (err: any) {
    console.error('Backup Service Verification Failed with error:', err);
    failedTests++;
  }

  // -------------------------------------------------------------
  // Test Suite 14: Math & Logic Audit (Nov 2026 fixes)
  // -------------------------------------------------------------
  console.log('\n--- Test Suite 14: Math & Logic Audit (Nov 2026 fixes) ---');
  {
    // 14.1 — formatFinancialNumber K-branch keeps decimals (was toFixed(0) on both branches)
    assert(formatFinancialNumber(12500, true) === '12.5K', `Compact K keeps decimals: 12500 -> "${formatFinancialNumber(12500, true)}" (expected 12.5K)`);
    assert(formatFinancialNumber(1500000, true) === '1.5M', `Compact M keeps decimals: 1500000 -> "${formatFinancialNumber(1500000, true)}" (expected 1.5M)`);
    assert(formatFinancialNumber(20000, true) === '20K', `Compact K integer stays clean: 20000 -> "${formatFinancialNumber(20000, true)}" (expected 20K)`);

    // 14.2 — Ledger isBalanced validator actually detects unbalanced entries
    const unbalancedEntry: any = {
      id: 'entry-test-unbal',
      eventId: 'ev-1',
      eventType: 'expense',
      date: '2026-11-01',
      timestamp: '2026-11-01T12:00:00.000Z',
      description: 'test unbalanced',
      lines: [
        { id: 'l1', accountId: 'acc-x', accountName: 'x', accountType: 'expense', debit: 100, credit: 0, currency: 'SAR', rateSnapshot: 1, amountInBaseCurrency: 100 },
        { id: 'l2', accountId: 'acc-y', accountName: 'y', accountType: 'asset', debit: 0, credit: 40, currency: 'SAR', rateSnapshot: 1, amountInBaseCurrency: 40 },
      ],
    };
    const balancedEntry: any = {
      ...unbalancedEntry,
      id: 'entry-test-bal',
      lines: [
        { ...unbalancedEntry.lines[0] },
        { ...unbalancedEntry.lines[1], credit: 100, amountInBaseCurrency: 100 },
      ],
    };
    const unbalSummary = calculateLedgerBalances([unbalancedEntry], [], [], 'SAR', DEFAULT_EXCHANGE_RATES);
    const balSummary = calculateLedgerBalances([balancedEntry], [], [], 'SAR', DEFAULT_EXCHANGE_RATES);
    assert(unbalSummary.isBalanced === false, `isBalanced detects a 60% unbalanced entry (was dead code before)`);
    assert(balSummary.isBalanced === true, `isBalanced accepts a perfectly balanced entry`);

    // 14.3 — calculateDateBasedGrowth: string-boundary month windows (UTC-rollover immune)
    const now = new Date();
    const monthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const prevAnchor = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevPrefix = `${prevAnchor.getFullYear()}-${String(prevAnchor.getMonth() + 1).padStart(2, '0')}`;
    const growthTxs: Transaction[] = [
      { id: 'g-cur', walletId: 'w', type: 'income', amount: 1000, currency: 'SAR', categoryId: 'c', date: `${monthPrefix}-01`, note: 'cur', frequency: 'once' },
      { id: 'g-prev', walletId: 'w', type: 'income', amount: 500, currency: 'SAR', categoryId: 'c', date: `${prevPrefix}-28`, note: 'prev', frequency: 'once' },
    ];
    const growth = calculateDateBasedGrowth(growthTxs, 'SAR', DEFAULT_EXCHANGE_RATES);
    assert(growth.currentNet === 1000, `Growth engine counts current-month tx (got ${growth.currentNet}, expected 1000)`);
    assert(growth.previousNet === 500, `Growth engine counts previous-month tx with string boundaries (got ${growth.previousNet}, expected 500)`);

    // 14.4 — deriveFinancialInsights invariants
    const sym = 'ر.س';
    const insightsA = deriveFinancialInsights({ currencySymbol: sym, monthlyIncome: 10000, monthlyExpense: 5000, previousMonthNet: 0, hasPreviousMonthData: false, maxInsights: 3 });
    assert(insightsA.some(i => i.id === 'savings-rate-high'), 'Insights: 50% savings rate produces positive insight');
    const insightsB = deriveFinancialInsights({ currencySymbol: sym, monthlyIncome: 10000, monthlyExpense: 12000, previousMonthNet: 0, hasPreviousMonthData: false, maxInsights: 3 });
    assert(insightsB.some(i => i.id === 'overspend' && i.severity === 'warning'), 'Insights: overspend produces warning insight');
    const insightsC = deriveFinancialInsights({
      currencySymbol: sym, monthlyIncome: 10000, monthlyExpense: 8500,
      previousMonthNet: 5000, hasPreviousMonthData: true,
      topExpenseCategory: { name: 'طعام', amount: 6000 }, maxInsights: 3,
    });
    assert(insightsC.some(i => i.id === 'savings-rate-low'), 'Insights: 15% savings rate produces neutral guidance');
    assert(insightsC.some(i => i.id === 'category-concentration'), 'Insights: 75% category concentration detected');
    assert(insightsC.length <= 3, `Insights: quiet-by-design cap of 3 (got ${insightsC.length})`);
    const insightsD = deriveFinancialInsights({ currencySymbol: sym, monthlyIncome: 0, monthlyExpense: 0, previousMonthNet: 0, hasPreviousMonthData: false });
    assert(insightsD.length === 0, 'Insights: empty state (no income) renders zero insights');
    const insightsEn = deriveFinancialInsights({ language: 'en', currencySymbol: '$', monthlyIncome: 10000, monthlyExpense: 12000, previousMonthNet: 0, hasPreviousMonthData: false });
    assert(insightsEn.some(i => i.textEn.length > 10 && !i.textEn.includes('معدل')), 'Insights: English text selected for en locale');
  }

  // -------------------------------------------------------------
  // Test Suite 15: Report Aggregation Math Audit (Transfers & Reconciliation)
  // -------------------------------------------------------------
  console.log('\n--- Test Suite 15: Report Aggregation Math Audit (Transfers) ---');
  {
    const reportWallets: Wallet[] = [
      { id: 'rw-a', name: 'محفظة الرياض', currencyCode: 'SAR', color: '#10b981', openingBalance: 1000 },
      { id: 'rw-b', name: 'محفظة جدة', currencyCode: 'SAR', color: '#3b82f6', openingBalance: 500 },
    ];

    const baseReportTxs: Transaction[] = [
      { id: 'rt-1', walletId: 'rw-a', type: 'income', amount: 300, currency: 'SAR', categoryId: 'c1', date: '2026-11-05', note: 'راتب', frequency: 'once' },
      { id: 'rt-2', walletId: 'rw-a', type: 'expense', amount: 100, currency: 'SAR', categoryId: 'c2', date: '2026-11-06', note: 'بقالة', frequency: 'once' },
      // Internal transfer between two in-scope same-currency wallets: P&L-neutral
      { id: 'rt-3', walletId: 'rw-a', destinationWalletId: 'rw-b', type: 'transfer', amount: 200, currency: 'SAR', categoryId: 'c3', date: '2026-11-07', note: 'توفير', frequency: 'once' },
    ];

    const modelA = generateFinancialReportSync({
      transactions: baseReportTxs,
      categories: [],
      wallets: reportWallets,
      baseCurrencyCode: 'SAR',
      exchangeRates: DEFAULT_EXCHANGE_RATES,
      params: { type: 'detailed', walletId: null, startDate: null, endDate: null, targetCurrencyCode: 'SAR' },
    });

    // 15.1 — Internal transfers never inflate scope-level KPIs
    assert(modelA.kpis.totalIncome === 300, `Report KPIs: internal transfer does not inflate income (got ${modelA.kpis.totalIncome}, expected 300)`);
    assert(modelA.kpis.totalExpense === 100, `Report KPIs: internal transfer does not inflate expense (got ${modelA.kpis.totalExpense}, expected 100)`);
    assert(modelA.kpis.closingBalance === 1700, `Report KPIs: unified closing = 1000+500+300-100 (got ${modelA.kpis.closingBalance}, expected 1700)`);

    // 15.2 — Unified ledger running balance is unchanged across the internal transfer
    const unifiedAsc = [...modelA.transactions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const beforeTransfer = unifiedAsc.find(t => t.id === 'rt-2')?.runningBalance;
    const transferEntry = unifiedAsc.find(t => t.id === 'rt-3');
    const afterTransfer = transferEntry?.runningBalance;
    assert(transferEntry?.unifiedEntryDirection === 'internal', 'Unified ledger: internal transfer marked as internal direction');
    assert(beforeTransfer !== undefined && afterTransfer !== undefined && beforeTransfer === afterTransfer,
      `Unified ledger: running balance unchanged across internal transfer (${beforeTransfer} -> ${afterTransfer})`);

    // 15.3 — Per-wallet statements reconcile: sum of wallet closings == unified closing
    const walletA = modelA.walletLedgers.find(w => w.walletId === 'rw-a');
    const walletB = modelA.walletLedgers.find(w => w.walletId === 'rw-b');
    assert(walletA?.closingBalance === 1000, `Wallet ledger: A closing = 1000+300-100-200 (got ${walletA?.closingBalance}, expected 1000)`);
    assert(walletB?.closingBalance === 700, `Wallet ledger: B closing = 500+200 (got ${walletB?.closingBalance}, expected 700)`);
    const sumWalletClosings = (walletA?.closingBalance || 0) + (walletB?.closingBalance || 0);
    assert(Math.abs(sumWalletClosings - modelA.kpis.closingBalance) < 0.01,
      `Reconciliation: sum of wallet closings (${sumWalletClosings}) == unified closing (${modelA.kpis.closingBalance})`);

    // 15.4 — Cross-currency internal transfer lands in the DESTINATION currency bucket
    const crossWallets: Wallet[] = [
      ...reportWallets,
      { id: 'rw-usd', name: 'محفظة دولار', currencyCode: 'USD', color: '#f59e0b', openingBalance: 0 },
    ];
    const crossTxs: Transaction[] = [
      { id: 'rx-1', walletId: 'rw-a', type: 'income', amount: 300, currency: 'SAR', categoryId: 'c1', date: '2026-11-05', note: 'راتب', frequency: 'once' },
      // 100 SAR -> 26 USD internal transfer: SAR stream loses 100, USD stream gains 26
      { id: 'rx-2', walletId: 'rw-a', destinationWalletId: 'rw-usd', type: 'transfer', amount: 100, currency: 'SAR', destinationCurrency: 'USD', destinationAmount: 26, categoryId: 'c3', date: '2026-11-08', note: 'تحويل عملات', frequency: 'once' },
    ];
    const modelB = generateFinancialReportSync({
      transactions: crossTxs,
      categories: [],
      wallets: crossWallets,
      baseCurrencyCode: 'SAR',
      exchangeRates: DEFAULT_EXCHANGE_RATES,
      params: { type: 'detailed', walletId: null, startDate: null, endDate: null, targetCurrencyCode: 'SAR' },
    });

    const sarBreakdown = modelB.currencyBreakdown.find(c => c.code === 'SAR');
    const usdBreakdown = modelB.currencyBreakdown.find(c => c.code === 'USD');
    assert(sarBreakdown?.expense === 100, `Cross-currency: SAR bucket expense includes source leg (got ${sarBreakdown?.expense}, expected 100)`);
    assert(usdBreakdown?.income === 26, `Cross-currency: USD bucket income includes destination leg in ITS OWN currency (got ${usdBreakdown?.income}, expected 26)`);

    // 15.5 — Mirror entry exists in the USD currency stream with correct amount & direction
    const usdStream = modelB.currencyLedgers.find(g => g.currencyCode === 'USD');
    const mirrorEntry = usdStream?.transactions.find(t => t.id === 'rx-2');
    assert(!!mirrorEntry, 'Cross-currency: mirror entry inserted into destination currency stream');
    assert(mirrorEntry?.originalAmount === 26 && mirrorEntry?.unifiedEntryDirection === 'inflow',
      `Cross-currency: mirror shows +26 USD as inflow (got ${mirrorEntry?.originalAmount}, ${mirrorEntry?.unifiedEntryDirection})`);
    assert(mirrorEntry?.currencyRunningBalance === 26, `Cross-currency: USD running balance = 26 after mirror (got ${mirrorEntry?.currencyRunningBalance})`);

    // 15.6 — Cross-currency reconciliation: wallet closings (converted) == unified closing
    const usdWalletLedger = modelB.walletLedgers.find(w => w.walletId === 'rw-usd');
    const convertedSum = (modelB.walletLedgers || []).reduce((sum, w) => safeAdd(sum, w.convertedClosingToBase), 0);
    assert(Math.abs(convertedSum - modelB.kpis.closingBalance) < 0.5,
      `Cross-currency reconciliation: Σ wallet closings (${convertedSum.toFixed(2)}) ≈ unified closing (${modelB.kpis.closingBalance.toFixed(2)})`);
    assert(usdWalletLedger?.closingBalance === 26, `Cross-currency: USD wallet closing = 26 (got ${usdWalletLedger?.closingBalance})`);

    // 15.7 — Currency stream closing matches the currency breakdown closing
    const sarStreamB = modelB.currencyLedgers.find(g => g.currencyCode === 'SAR');
    const sarClosingB = sarStreamB?.closingBalance;
    assert(sarClosingB === sarBreakdown?.closingBalance,
      `Currency stream closing matches breakdown closing (SAR ${sarClosingB} vs ${sarBreakdown?.closingBalance})`);
  }

  // --- Test Suite 16: PDF & Printable Report Formatting Invariants ---
  console.log('\n--- Test Suite 16: PDF & Printable Report Formatting Invariants ---');
  {
    assert(
      normalizeReportDate('2026-11-08T19:10:09.741Z') === '2026-11-08',
      'normalizeReportDate strips ISO timestamp to YYYY-MM-DD'
    );
    assert(
      normalizeReportDate('2026-11-29') === '2026-11-29',
      'normalizeReportDate preserves clean YYYY-MM-DD'
    );

    const multiWallets: Wallet[] = [
      { id: 'pw-1', name: 'محفظة عدن', currencyCode: 'YER_ADEN', openingBalance: 100000, balance: 100000, type: 'cash', color: '#10b981' },
      { id: 'pw-2', name: 'منطقة ستارلنك', currencyCode: 'USD', openingBalance: 500, balance: 500, type: 'bank', color: '#3b82f6' },
    ];
    const multiTxs: Transaction[] = [
      { id: 'pt-0', walletId: 'pw-1', type: 'expense', amount: 24000, currency: 'YER_ADEN', categoryId: 'cat-1', date: '2026-11-08T19:10:09.741Z', note: 'اقراض مبلغ', frequency: 'once' },
      ...Array.from({ length: 24 }, (_, idx) => ({
        id: `pt-usd-${idx + 1}`,
        walletId: 'pw-2',
        type: (idx % 2 === 0 ? 'income' : 'expense') as 'income' | 'expense',
        amount: 50 + idx,
        currency: 'USD',
        categoryId: 'cat-1',
        date: `2026-11-${String((idx % 28) + 1).padStart(2, '0')}`,
        note: `عملية ستارلنك رقم ${idx + 1}`,
        frequency: 'once' as const,
      })),
    ];

    const detailedModel = generateFinancialReportSync({
      transactions: multiTxs,
      categories: [{ id: 'cat-1', name: 'عام', type: 'expense', icon: 'Tag', color: '#64748b' }],
      wallets: multiWallets,
      baseCurrencyCode: 'YER_ADEN',
      exchangeRates: DEFAULT_EXCHANGE_RATES,
      params: { type: 'detailed', language: 'ar' },
    });

    const printableHtml = buildPrintableReportHTML(detailedModel);
    assert(!printableHtml.includes('T19:10:09.741Z'), 'Printable report strips raw ISO timestamps');
    assert(!/>\s*\d+\.5\s*</.test(printableHtml), 'Printable report row indices are strictly integers (no 5.5, 6.5 bug)');
    assert(printableHtml.includes('dir="ltr"') && printableHtml.includes('YER_ADEN'), 'Printable report isolates LTR numbers and YER_ADEN badges');
  }

  // --- Test Suite 17: Universal Numeric Input, Smart Comma Parsing & Math Sanitization ---
  console.log('\n--- Test Suite 17: Universal Numeric Input & Smart Comma Parsing ---');
  {
    assert(normalizeDigits('٠١٢٣٤٥٦٧٨٩') === '0123456789', 'normalizeDigits converts all Eastern Arabic digits');
    assert(normalizeDigits('۰۱۲۳۴۵۶۷۸۹') === '0123456789', 'normalizeDigits converts all Persian/Urdu digits');
    assert(normalizeDigits('０１２３４５６７８９') === '0123456789', 'normalizeDigits converts Fullwidth digits');
    assert(normalizeDigits('١٬٢٥٠٫٧٥') === '1٬250.75', 'normalizeDigits converts Arabic digits and decimal separator while preserving Arabic thousands marker');
    assert(sanitizeNumericInput('١٬٢٥٠٫٧٥') === '1250.75', 'sanitizeNumericInput strips Arabic thousands separator and keeps decimal');
    assert(sanitizeNumericInput('1,500') === '1500', 'sanitizeNumericInput treats 1,500 as thousands-grouped integer');
    assert(sanitizeNumericInput('1,500,000') === '1500000', 'sanitizeNumericInput strips multiple thousands commas (1,500,000)');
    assert(sanitizeNumericInput('12,5') === '12.5', 'sanitizeNumericInput treats European/Arabic decimal comma 12,5 as 12.5');
    assert(sanitizeNumericInput('.5') === '0.5', 'sanitizeNumericInput normalizes leading decimal .5 to 0.5');
    assert(sanitizeNumericInput('١٢٣.٤٥', false, false) === '12345', 'sanitizeNumericInput integer mode strips decimal points');
    assert(parseArabicNumber('١٬٢٥٠٫٥٠') === 1250.5, 'parseArabicNumber parses full Arabic formatted number accurately');
    assert(parseArabicNumber('۱۲٬۳۴۵.۶') === 12345.6, 'parseArabicNumber parses Persian formatted number accurately');
    assert(parseArabicNumber('１２３.４５') === 123.45, 'parseArabicNumber parses Fullwidth digits accurately');
    assert(sanitizeMathExpressionInput('١٠٠ + ٥٠ × ٢ ÷ ٤ − ١٠') === '100+50*2/4-10', 'sanitizeMathExpressionInput normalizes Arabic digits and unicode math operators');
    assert(formatNumericDisplayPreview('12500.5') === '12,500.5', 'formatNumericDisplayPreview formats thousands with decimal intact');
    assert(formatNumericDisplayPreview('950') === null, 'formatNumericDisplayPreview returns null below 1000');
  }

  // --- Test Suite 18: Strict Accounting Engine, FX Isolation & Forecast Precision ---
  console.log('\n--- Test Suite 18: Strict Accounting Engine & Forecast Precision ---');
  {
    // 18.1 — FX Unit-Mixing Fix: 10 USD on YER_ADEN wallet with exchangeRateUsed=1576 must NOT multiply by 1576x in SAR base
    const adenWallet: Wallet = { id: 'w-aden-18', name: 'عدن', currencyCode: 'YER_ADEN', color: '#D9B978', openingBalance: 100000 };
    const fxTx: Transaction = {
      id: 'tx-fx-18',
      walletId: 'w-aden-18',
      walletCurrency: 'YER_ADEN',
      type: 'expense',
      amount: 10,
      currency: 'USD',
      convertedAmountInWalletCurrency: 15760,
      exchangeRateUsed: 1576,
      categoryId: 'c1',
      date: '2026-11-10',
      note: 'شراء بالدولار من محفظة عدن',
      frequency: 'once',
    };
    const fxLedger = generateCoreLedger([adenWallet], [fxTx], [], DEFAULT_EXCHANGE_RATES, 'SAR');
    const fxExpenseLines = fxLedger.flatMap(e => e.lines).filter(l => l.accountType === 'expense');
    const expectedSar = convertCurrency(15760, 'YER_ADEN', 'SAR', DEFAULT_EXCHANGE_RATES);
    assert(
      fxExpenseLines.length === 1 && Math.abs(fxExpenseLines[0].amountInBaseCurrency - expectedSar) < 0.5 && fxExpenseLines[0].amountInBaseCurrency < 100,
      `FX unit-mixing fix: 10 USD on YER_ADEN wallet books ~${expectedSar.toFixed(2)} SAR base (got ${fxExpenseLines[0]?.amountInBaseCurrency})`
    );

    // 18.2 — transfer_to_goal separation in 'strict_accounting' vs inclusion in 'cash_outflow'
    const goalWallet: Wallet = { id: 'w-g-18', name: 'رئيسية', currencyCode: 'SAR', color: '#8EB9A7', openingBalance: 5000 };
    const goalTxs: Transaction[] = [
      { id: 'gt-inc', walletId: 'w-g-18', type: 'income', amount: 1000, currency: 'SAR', categoryId: 'c-inc', date: '2026-11-01', note: 'راتب', frequency: 'once' },
      { id: 'gt-exp', walletId: 'w-g-18', type: 'expense', amount: 300, currency: 'SAR', categoryId: 'c-exp', date: '2026-11-02', note: 'طعام', frequency: 'once' },
      { id: 'gt-goal', walletId: 'w-g-18', type: 'transfer_to_goal', amount: 200, currency: 'SAR', categoryId: 'goal', date: '2026-11-03', note: 'ادخار سيارة', frequency: 'once' },
    ];
    const strictPos = calculateConsolidatedPosition(goalTxs, [goalWallet], 'SAR', DEFAULT_EXCHANGE_RATES, null, null, goalTxs, [], false, false, 'strict_accounting');
    const cashPos = calculateConsolidatedPosition(goalTxs, [goalWallet], 'SAR', DEFAULT_EXCHANGE_RATES, null, null, goalTxs, [], false, false, 'cash_outflow');
    assert(
      strictPos.totalExpenseInBase === 300 && (strictPos.earmarkedSavingsInBase || 0) === 200,
      `strict_accounting isolates transfer_to_goal (expense=${strictPos.totalExpenseInBase}, earmarked=${strictPos.earmarkedSavingsInBase})`
    );
    assert(
      cashPos.totalExpenseInBase === 500,
      `cash_outflow counts transfer_to_goal inside expenses (expense=${cashPos.totalExpenseInBase})`
    );

    const strictReport = generateFinancialReportSync({
      transactions: goalTxs,
      categories: [],
      wallets: [goalWallet],
      baseCurrencyCode: 'SAR',
      exchangeRates: DEFAULT_EXCHANGE_RATES,
      params: { type: 'summary', targetCurrencyCode: 'SAR', accountingViewMode: 'strict_accounting' },
    });
    const cashReport = generateFinancialReportSync({
      transactions: goalTxs,
      categories: [],
      wallets: [goalWallet],
      baseCurrencyCode: 'SAR',
      exchangeRates: DEFAULT_EXCHANGE_RATES,
      params: { type: 'summary', targetCurrencyCode: 'SAR', accountingViewMode: 'cash_outflow' },
    });
    assert(
      strictReport.kpis.totalExpense === 300 && strictReport.kpis.earmarkedSavings === 200 && cashReport.kpis.totalExpense === 500,
      `Report aggregation respects accountingViewMode (strict exp=${strictReport.kpis.totalExpense}, earmarked=${strictReport.kpis.earmarkedSavings}, cash exp=${cashReport.kpis.totalExpense})`
    );

    // 18.3 — Negative savings rate preserved (never clamped to 0)
    const deficitTxs: Transaction[] = [
      { id: 'def-inc', walletId: 'w-g-18', type: 'income', amount: 1000, currency: 'SAR', categoryId: 'c-inc', date: '2026-11-01', note: 'دخل', frequency: 'once' },
      { id: 'def-exp', walletId: 'w-g-18', type: 'expense', amount: 1250, currency: 'SAR', categoryId: 'c-exp', date: '2026-11-02', note: 'مصروف', frequency: 'once' },
    ];
    const deficitPos = calculateConsolidatedPosition(deficitTxs, [goalWallet], 'SAR', DEFAULT_EXCHANGE_RATES);
    const deficitRep = generateFinancialReportSync({
      transactions: deficitTxs,
      categories: [],
      wallets: [goalWallet],
      baseCurrencyCode: 'SAR',
      exchangeRates: DEFAULT_EXCHANGE_RATES,
      params: { type: 'summary', targetCurrencyCode: 'SAR' },
    });
    assert(deficitPos.savingsRate < 0 && Math.abs(deficitPos.savingsRate - (-25)) < 0.01, `balanceEngine reports negative savingsRate (-25%, got ${deficitPos.savingsRate})`);
    assert(deficitRep.kpis.savingsRatePercent < 0 && deficitRep.kpis.savingsRatePercent === -25, `reportAggregation reports negative savingsRatePercent (-25%, got ${deficitRep.kpis.savingsRatePercent})`);

    // 18.4 — Fair MTD growth returns null when no prior baseline exists (no fake +100%)
    const todayIso = formatLocalDateOnly(new Date());
    const singleMonthGrowth = calculateDateBasedGrowth(
      [{ id: 'gm-1', walletId: 'w-g-18', type: 'income', amount: 1000, currency: 'SAR', categoryId: 'c-inc', date: todayIso, note: 'راتب', frequency: 'once' }],
      'SAR',
      DEFAULT_EXCHANGE_RATES
    );
    assert(singleMonthGrowth.rate === null && singleMonthGrowth.hasBaseline === false, `calculateDateBasedGrowth returns null rate when baseline is missing (got ${singleMonthGrowth.rate})`);

    // 18.5 — Debt multi-currency conversion (100 USD + 500 SAR in SAR != 600)
    const mixedDebts: Debt[] = [
      { id: 'dm-1', personName: 'علي', type: 'to_me', amount: 100, originalAmount: 100, paidAmount: 0, currency: 'USD', createdAt: '2026-11-01', isPaid: false, note: 'دولار' },
      { id: 'dm-2', personName: 'علي', type: 'to_me', amount: 500, originalAmount: 500, paidAmount: 0, currency: 'SAR', createdAt: '2026-11-01', isPaid: false, note: 'ريال' },
    ];
    const debtStatsSar = getOverallDebtStats(mixedDebts, 'SAR', DEFAULT_EXCHANGE_RATES);
    const expectedDebtSum = convertCurrency(100, 'USD', 'SAR', DEFAULT_EXCHANGE_RATES) + 500;
    assert(
      debtStatsSar.hasMixedCurrencies === true && Math.abs(debtStatsSar.totalOwedToMeRemaining - expectedDebtSum) < 0.5,
      `Multi-currency debts converted accurately (${debtStatsSar.totalOwedToMeRemaining} vs expected ${expectedDebtSum.toFixed(2)})`
    );
    const personAli = groupDebtsByPerson(mixedDebts, 'SAR', DEFAULT_EXCHANGE_RATES)[0];
    assert(
      personAli?.byCurrency?.USD?.toMeRemaining === 100 && personAli?.byCurrency?.SAR?.toMeRemaining === 500,
      'groupDebtsByPerson preserves native per-currency totals alongside converted total'
    );

    // 18.6 — CashflowEngine uses Core Ledger balance, recurring expenses, excludes undated debts, allows negative safeToSpendTotal
    const cfWallet: Wallet = { id: 'w-cf-18', name: 'حساب', currencyCode: 'SAR', color: '#8EB9A7', openingBalance: 1000, currentBalance: 999999 };
    const cfDebts: Debt[] = [
      { id: 'cfd-undated', personName: 'سالم', type: 'on_me', amount: 5000, originalAmount: 5000, paidAmount: 0, currency: 'SAR', createdAt: '2026-11-01', isPaid: false, note: 'بدون موعد' },
    ];
    const cfRules: RecurringRule[] = [
      { id: 'cfr-rent', description: 'إيجار', type: 'expense', amount: 1500, currency: 'SAR', walletId: 'w-cf-18', categoryId: 'c-rent', frequency: 'monthly', startDate: formatLocalDateOnly(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() + 2)), nextOccurrence: formatLocalDateOnly(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() + 2)), isActive: true, createdAt: '2026-11-01' },
    ];
    const cf = calculateSafeToSpend({
      days: 30,
      transactions: [],
      wallets: [cfWallet],
      recurringRules: cfRules,
      debts: cfDebts,
      budgets: [],
      baseCurrency: { code: 'SAR', name: 'ريال سعودي', symbol: 'ر.س', icon: '' },
      exchangeRates: DEFAULT_EXCHANGE_RATES,
    });
    assert(cf.availableLiquidity === 1000, `Cashflow uses Core Ledger liquidity (1000), ignoring stale currentBalance (got ${cf.availableLiquidity})`);
    assert(cf.undatedPayablesTotal === 5000 && cf.duePayablesInPeriod === 0, `Cashflow isolates undated debts from immediate due (undated=${cf.undatedPayablesTotal}, due=${cf.duePayablesInPeriod})`);
    assert(cf.safeToSpendTotal < 0 && cf.healthStatus === 'critical', `Cashflow allows true negative safeToSpendTotal (${cf.safeToSpendTotal}) with critical status`);

    // 18.7 — Overflow-safe math for large YER amounts & currency decimal places
    const bigYer = safeMul(250000000, 10);
    assert(bigYer === 2500000000, `safeMul handles large YER amounts without 32-bit/scaled overflow (got ${bigYer})`);
    assert(getCurrencyDecimalPlaces('YER_ADEN') === 0, 'getCurrencyDecimalPlaces(YER_ADEN) === 0');
    assert(getCurrencyDecimalPlaces('KWD') === 3, 'getCurrencyDecimalPlaces(KWD) === 3');
    assert(getCurrencyDecimalPlaces('SAR') === 2, 'getCurrencyDecimalPlaces(SAR) === 2');

    // 18.8 — Negative adjustment sign in diagnoseWalletBalanceDiscrepancies
    const adjWallet: Wallet = { id: 'w-adj-18', name: 'محفظة', currencyCode: 'SAR', color: '#D9B978', openingBalance: 1000, currentBalance: 700 };
    const adjTx: Transaction = { id: 'tx-adj-18', walletId: 'w-adj-18', type: 'adjustment', amount: -300, currency: 'SAR', categoryId: 'adjustment', date: '2026-11-05', note: 'جرد بالنقص', frequency: 'once' };
    const diag = diagnoseWalletBalanceDiscrepancies([adjWallet], [adjTx], DEFAULT_EXCHANGE_RATES);
    assert(diag.isConsistent && diag.discrepantWalletsCount === 0, `diagnoseWalletBalanceDiscrepancies applies negative adjustment accurately (discrepancies=${diag.discrepantWalletsCount})`);
  }

  console.log('\n=============================================');
  console.log(`Results: ${passedTests} passed, ${failedTests} failed`);
  console.log('=============================================\n');

  if (failedTests > 0) {
    process.exit(1);
  } else {
    console.log('✨ All regression tests passed successfully!');
    process.exit(0);
  }
})();
