import React, { useEffect, useMemo, useState } from 'react';
import { Download, Printer, FileText, TrendingUp, TrendingDown, Minus, Filter, Sparkles, PieChart as PieChartIcon, BarChart3, Wallet as WalletIcon, Layers, Coins, Merge, Split } from 'lucide-react';
import { Transaction, Category, Wallet, Currency, AccountingViewMode } from '../types';
import { convertCurrency, DEFAULT_CURRENCIES } from '../constants';
import { buildExecutiveCSVContentAsync, exportAndShareExecutiveCSV } from '../utils/exportHelper';
import { safeAdd, safeSub, safeMul, safeDiv, roundForCurrency } from '../utils/mathPrecision';
import { formatLocalDateOnly } from '../utils/formatters';
import { resolveHistoricalConversion } from '../services/coreLedger';

interface AnalyticsProps {
  transactions: Transaction[];
  categories: Category[];
  currencySymbol: string;
  onPrint: (type: 'summary' | 'detailed', walletId?: string | null, currencyCode?: string | null) => void;
  currentCurrencyCode?: string; 
  exchangeRates: Record<string, number>;
  wallets: Wallet[];
  initialWalletId?: string | null;
  onFilterChange: (walletId: string | null) => void;
  userName?: string;
  currencies?: Currency[];
  accountingViewMode?: AccountingViewMode;
  onChangeAccountingViewMode?: (mode: AccountingViewMode) => void;
}

const Analytics: React.FC<AnalyticsProps> = ({ 
  transactions, 
  categories, 
  currencySymbol, 
  onPrint, 
  currentCurrencyCode = 'SAR', 
  exchangeRates, 
  wallets, 
  initialWalletId, 
  onFilterChange, 
  userName = 'مستخدم ثري',
  currencies = DEFAULT_CURRENCIES,
  accountingViewMode = 'strict_accounting',
  onChangeAccountingViewMode
}) => {
  const [chartView, setChartView] = useState<'donut' | 'bar'>('donut');
  const [chartLib, setChartLib] = useState<any>(null);

  useEffect(() => {
    let mounted = true;
    import('recharts').then((mod) => {
      if (mounted) setChartLib(mod);
    });
    return () => {
      mounted = false;
    };
  }, []);
  
  // Reporting scope state: 'merged' (all wallets & currencies), 'by-wallet', 'by-currency'
  const [reportMode, setReportMode] = useState<'merged' | 'by-wallet' | 'by-currency'>('merged');
  const [selectedReportWallet, setSelectedReportWallet] = useState<string>(initialWalletId || '');
  const [selectedReportCurrency, setSelectedReportCurrency] = useState<string>('');

  // Extract unique currencies in transactions
  const uniqueCurrenciesInTx = useMemo(() => {
    const set = new Set<string>();
    transactions.forEach(t => {
      if (t.currency) set.add(t.currency);
    });
    return Array.from(set);
  }, [transactions]);

  // Active transactions for Analytics view (filtered from deleted & financing)
  const activeAnalyticsTxs = useMemo(() => {
    const validTxs = (transactions || []).filter(t => !t.isDeleted && !t.isFinancing);
    if (reportMode === 'by-wallet' && selectedReportWallet) {
      return validTxs.filter(t => t.walletId === selectedReportWallet);
    }
    if (reportMode === 'by-currency' && selectedReportCurrency) {
      return validTxs.filter(t => t.currency === selectedReportCurrency);
    }
    return validTxs;
  }, [transactions, reportMode, selectedReportWallet, selectedReportCurrency]);

  const walletCurrencyMap = useMemo(() => {
    const map = new Map<string, string>();
    wallets.forEach(w => map.set(w.id, w.currencyCode));
    return map;
  }, [wallets]);

  const toBaseAmount = (t: Transaction): number => {
    const raw = Math.abs(Number(t.amount) || 0);
    if (raw === 0) return 0;
    const txCurr = t.currency || currentCurrencyCode;
    const walletCurr = t.walletCurrency || walletCurrencyMap.get(t.walletId) || currentCurrencyCode;
    const conv = resolveHistoricalConversion(t, walletCurr, exchangeRates);
    return (txCurr !== walletCurr && !conv.isLegacy)
      ? convertCurrency(Math.abs(conv.sourceAmountInWalletCurrency), walletCurr, currentCurrencyCode, exchangeRates)
      : convertCurrency(raw, txCurr, currentCurrencyCode, exchangeRates);
  };

  const isExpenseTx = (t: Transaction) =>
    t.type === 'expense' || (accountingViewMode === 'cash_outflow' && t.type === 'transfer_to_goal');

  const stats = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;
    let earmarkedSavings = 0;

    activeAnalyticsTxs.forEach(t => {
      const converted = toBaseAmount(t);
      if (t.type === 'income') {
        totalIncome = safeAdd(totalIncome, converted);
      } else if (t.type === 'expense') {
        totalExpense = safeAdd(totalExpense, converted);
      } else if (t.type === 'transfer_to_goal') {
        if (accountingViewMode === 'cash_outflow') {
          totalExpense = safeAdd(totalExpense, converted);
        } else {
          earmarkedSavings = safeAdd(earmarkedSavings, converted);
        }
      }
    });
    
    const netSavings = safeSub(totalIncome, totalExpense);
    const savingsRatio = totalIncome > 0
      ? Math.round(safeMul(safeDiv(netSavings, totalIncome), 100))
      : (totalExpense > 0 ? -100 : 0);
        
    return { 
      totalIncome: roundForCurrency(totalIncome, currentCurrencyCode), 
      totalExpense: roundForCurrency(totalExpense, currentCurrencyCode), 
      earmarkedSavings: roundForCurrency(earmarkedSavings, currentCurrencyCode),
      netSavings: roundForCurrency(netSavings, currentCurrencyCode), 
      savingsRatio 
    };
  }, [activeAnalyticsTxs, currentCurrencyCode, exchangeRates, accountingViewMode, walletCurrencyMap]);

  const momStats = useMemo(() => {
    const now = new Date();
    const curStart = formatLocalDateOnly(new Date(now.getFullYear(), now.getMonth(), 1));
    const curEnd = formatLocalDateOnly(now);
    const prevMonthLastDay = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    const comparedDay = Math.min(now.getDate(), prevMonthLastDay);
    const prevStart = formatLocalDateOnly(new Date(now.getFullYear(), now.getMonth() - 1, 1));
    const prevWindowEnd = formatLocalDateOnly(new Date(now.getFullYear(), now.getMonth() - 1, comparedDay));

    let curInc = 0;
    let curExp = 0;
    let prevInc = 0;
    let prevExp = 0;

    activeAnalyticsTxs.forEach(t => {
      const dateStr = (t.date || '').slice(0, 10);
      if (!dateStr) return;
      const converted = toBaseAmount(t);
      if (dateStr >= curStart && dateStr <= curEnd) {
        if (t.type === 'income') curInc = safeAdd(curInc, converted);
        else if (isExpenseTx(t)) curExp = safeAdd(curExp, converted);
      } else if (dateStr >= prevStart && dateStr <= prevWindowEnd) {
        if (t.type === 'income') prevInc = safeAdd(prevInc, converted);
        else if (isExpenseTx(t)) prevExp = safeAdd(prevExp, converted);
      }
    });

    const calcChange = (cur: number, prev: number): number | null => {
      if (prev === 0) return null;
      return safeMul(safeDiv(safeSub(cur, prev), prev), 100);
    };

    return {
      comparedDay,
      incomeChange: calcChange(curInc, prevInc),
      expenseChange: calcChange(curExp, prevExp),
      curInc: roundForCurrency(curInc, currentCurrencyCode), 
      curExp: roundForCurrency(curExp, currentCurrencyCode),
      prevInc: roundForCurrency(prevInc, currentCurrencyCode),
      prevExp: roundForCurrency(prevExp, currentCurrencyCode)
    };
  }, [activeAnalyticsTxs, currentCurrencyCode, exchangeRates, accountingViewMode, walletCurrencyMap]);

  const expenseData = useMemo(() => {
    const expenses = activeAnalyticsTxs.filter(t => isExpenseTx(t));
    const categoryTotals: Record<string, number> = {};
    
    expenses.forEach(t => { 
      const convertedAmount = toBaseAmount(t);
      categoryTotals[t.categoryId] = safeAdd(categoryTotals[t.categoryId] || 0, convertedAmount); 
    });

    return Object.keys(categoryTotals).map(catId => {
      const cat = categories.find(c => c.id === catId);
      return { 
        name: cat?.name || 'أخرى', 
        value: roundForCurrency(categoryTotals[catId], currentCurrencyCode), 
        color: cat?.color || '#f59e0b' 
      };
    }).sort((a, b) => b.value - a.value);
  }, [activeAnalyticsTxs, categories, currentCurrencyCode, exchangeRates, accountingViewMode, walletCurrencyMap]);

  // Handle report triggers with selected scopes
  const handleTriggerPrint = (type: 'summary' | 'detailed') => {
    const walletId = reportMode === 'by-wallet' ? (selectedReportWallet || null) : null;
    const currencyCode = reportMode === 'by-currency' ? (selectedReportCurrency || null) : null;
    onPrint(type, walletId, currencyCode);
  };

  const handleExportCSV = async () => {
    const walletId = reportMode === 'by-wallet' ? (selectedReportWallet || null) : null;
    const currencyCode = reportMode === 'by-currency' ? (selectedReportCurrency || null) : null;

    const csvContent = await buildExecutiveCSVContentAsync({
      transactions,
      categories,
      wallets,
      userName,
      currency: { code: currentCurrencyCode, symbol: currencySymbol, name: currentCurrencyCode, icon: '' },
      exchangeRates,
      type: 'detailed',
      filterWalletId: walletId,
      filterCurrency: currencyCode
    });

    const fileName = `Thari_Executive_Report_${formatLocalDateOnly(new Date())}.csv`;
    exportAndShareExecutiveCSV(csvContent, fileName);
  };

  if (transactions.length === 0) {
    return (
      <div className="space-y-4 animate-fade">
        <div className="text-center py-16 bg-[#11161C] rounded-3xl border border-white/10">
          <Layers className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400 text-xs font-bold">لا توجد بيانات مالية مسجلة للتحليل حالياً.</p>
        </div>
      </div>
    );
  }

  const { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } = chartLib || {};
  const chartsReady = !!PieChart && !!Pie && !!ResponsiveContainer && !!BarChart && !!Bar;

  return (
    <div className="space-y-6 pb-8 animate-fade">
      
      {/* Executive Quick Stats Strip */}
      <div className="bg-[#11161C] p-5 sm:p-6 rounded-3xl border border-white/10 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-white/5 pb-3.5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-[#D9B978]/15 flex items-center justify-center text-[#D9B978] border border-[#D9B978]/30">
              <Sparkles size={18} />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-black text-[#F4F1EA]">المركز المالي والمؤشرات التنفيذية</p>
              <p className="text-[10px] text-slate-400 font-bold mt-0.5">
                {reportMode === 'merged' 
                  ? `كافة المحافظ مدمجة • التقييم المعياري بـ ${currentCurrencyCode}`
                  : reportMode === 'by-wallet' 
                    ? `مفصول حسب محفظة محددة`
                    : `مفصول حسب عملة: ${selectedReportCurrency || 'محددة'}`}
              </p>
            </div>
          </div>
          <div className="text-left">
            <span className={`text-[10px] font-black px-3 py-1 rounded-xl border ${
              stats.savingsRatio >= 0
                ? 'text-[#8EB9A7] bg-[#8EB9A7]/10 border-[#8EB9A7]/30'
                : 'text-[#C98387] bg-[#C98387]/10 border-[#C98387]/30'
            }`} dir="ltr">
              {stats.savingsRatio >= 0 ? `وفر ${stats.savingsRatio}%` : `عجز ${stats.savingsRatio}%`}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          {/* MoM Income */}
          <div className="bg-[#0A0D10] p-4 rounded-2xl border border-white/5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                <TrendingUp size={13} className="text-[#8EB9A7]" /> واردات الشهر (أول {momStats.comparedDay} يوم)
              </span>
              {momStats.incomeChange === null ? (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/5 text-slate-400" title="لا توجد بيانات مماثلة من الشهر السابق">—</span>
              ) : (
                <div className={`flex items-center text-[10px] font-black px-1.5 py-0.5 rounded ${momStats.incomeChange >= 0 ? 'bg-[#8EB9A7]/15 text-[#8EB9A7]' : 'bg-[#C98387]/15 text-[#C98387]'}`} dir="ltr">
                  {momStats.incomeChange > 0 ? '+' : ''}{momStats.incomeChange.toFixed(1)}%
                </div>
              )}
            </div>
            <p className="text-base sm:text-lg font-black text-[#F4F1EA] dir-ltr text-right">
              +{Math.round(momStats.curInc).toLocaleString()} <span className="text-xs text-slate-400">{currencySymbol}</span>
            </p>
          </div>

          {/* MoM Expense */}
          <div className="bg-[#0A0D10] p-4 rounded-2xl border border-white/5">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                <TrendingDown size={13} className="text-[#C98387]" /> منصرفات الشهر (أول {momStats.comparedDay} يوم)
              </span>
              {momStats.expenseChange === null ? (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/5 text-slate-400" title="لا توجد بيانات مماثلة من الشهر السابق">—</span>
              ) : (
                <div className={`flex items-center text-[10px] font-black px-1.5 py-0.5 rounded ${momStats.expenseChange <= 0 ? 'bg-[#8EB9A7]/15 text-[#8EB9A7]' : 'bg-[#C98387]/15 text-[#C98387]'}`} dir="ltr">
                  {momStats.expenseChange > 0 ? '+' : ''}{momStats.expenseChange.toFixed(1)}%
                </div>
              )}
            </div>
            <p className="text-base sm:text-lg font-black text-[#F4F1EA] dir-ltr text-right">
              -{Math.round(momStats.curExp).toLocaleString()} <span className="text-xs text-slate-400">{currencySymbol}</span>
            </p>
          </div>
        </div>
        {accountingViewMode === 'strict_accounting' && stats.earmarkedSavings > 0 && (
          <div className="text-[11px] font-bold text-[#D9B978] bg-[#D9B978]/10 border border-[#D9B978]/20 px-3 py-2 rounded-xl flex items-center justify-between">
            <span>تحويلات مخصصة للأهداف (خارج المصروف التشغيلي)</span>
            <span className="font-numeric" dir="ltr">{Math.round(stats.earmarkedSavings).toLocaleString()} {currencySymbol}</span>
          </div>
        )}
      </div>

      {/* Analytics Scope Filter (دمج المحافظ أو فصل العملات في الرسوم البيانية) */}
      <div className="bg-[#11161C] p-4 sm:p-5 rounded-3xl border border-white/10 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <Filter size={16} className="text-[#D9B978]" />
              <h3 className="text-sm font-black text-[#F4F1EA]">نطاق عرض الرسوم والتحليلات</h3>
            </div>
            <p className="text-[11px] text-slate-400">
              اختر دمج كافة المحافظ معاً أو تصفية التحليلات حسب محفظة أو عملة محددة
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button 
              type="button"
              onClick={() => handleTriggerPrint('detailed')}
              className="flex items-center gap-1.5 py-2.5 px-3.5 bg-[#D9B978] hover:bg-[#c9a764] text-slate-950 rounded-xl text-xs font-black transition-all active:scale-95 cursor-pointer shadow-sm"
              title="تنزيل تقرير PDF"
            >
              <Printer size={14} />
              <span className="hidden xs:inline">تنزيل تقرير PDF</span>
            </button>
            <button 
              type="button"
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 py-2.5 px-3.5 bg-[#171D24] border border-white/10 text-slate-200 rounded-xl text-xs font-bold transition-all active:scale-95 hover:border-[#8EB9A7]/50 cursor-pointer"
              title="تصدير CSV"
            >
              <Download size={14} className="text-[#8EB9A7]" />
              <span className="hidden xs:inline">تصدير CSV</span>
            </button>
          </div>
        </div>

        {/* Mode Selector Tabs */}
        <div className="grid grid-cols-3 gap-1.5 bg-[#0A0D10] p-1.5 rounded-2xl border border-white/5">
          <button
            type="button"
            onClick={() => { setReportMode('merged'); onFilterChange(null); }}
            className={`py-2.5 px-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              reportMode === 'merged' 
                ? 'bg-[#D9B978] text-[#0A0D10] shadow-md font-black' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Merge size={14} />
            <span>دمج شامل</span>
          </button>

          <button
            type="button"
            onClick={() => { 
              setReportMode('by-wallet'); 
              if (!selectedReportWallet && wallets[0]) {
                setSelectedReportWallet(wallets[0].id);
                onFilterChange(wallets[0].id);
              }
            }}
            className={`py-2.5 px-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              reportMode === 'by-wallet' 
                ? 'bg-[#D9B978] text-[#0A0D10] shadow-md font-black' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <WalletIcon size={14} />
            <span>حسب المحفظة</span>
          </button>

          <button
            type="button"
            onClick={() => { 
              setReportMode('by-currency'); 
              if (!selectedReportCurrency && uniqueCurrenciesInTx[0]) {
                setSelectedReportCurrency(uniqueCurrenciesInTx[0]);
              }
            }}
            className={`py-2.5 px-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              reportMode === 'by-currency' 
                ? 'bg-[#D9B978] text-[#0A0D10] shadow-md font-black' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Coins size={14} />
            <span>حسب العملة</span>
          </button>
        </div>

        {/* Sub-selector based on active mode */}
        {reportMode === 'by-wallet' && (
          <div className="bg-[#0A0D10] p-3 rounded-2xl border border-white/10 flex items-center gap-3">
            <WalletIcon size={16} className="text-[#D9B978] shrink-0" />
            <div className="flex-1 min-w-0">
              <label className="text-[10px] font-black text-slate-400 block mb-0.5">اختر المحفظة المستهدفة:</label>
              <select
                value={selectedReportWallet}
                onChange={(e) => {
                  setSelectedReportWallet(e.target.value);
                  onFilterChange(e.target.value || null);
                }}
                className="w-full bg-transparent text-[#F4F1EA] font-bold outline-none text-xs cursor-pointer"
              >
                {wallets.map(w => (
                  <option key={w.id} value={w.id} className="bg-[#11161C] text-white">
                    {w.name} ({w.currencyCode})
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {reportMode === 'by-currency' && (
          <div className="bg-[#0A0D10] p-3 rounded-2xl border border-white/10 flex items-center gap-3">
            <Coins size={16} className="text-[#D9B978] shrink-0" />
            <div className="flex-1 min-w-0">
              <label className="text-[10px] font-black text-slate-400 block mb-0.5">اختر العملة المستهدفة:</label>
              <select
                value={selectedReportCurrency}
                onChange={(e) => setSelectedReportCurrency(e.target.value)}
                className="w-full bg-transparent text-[#F4F1EA] font-bold outline-none text-xs cursor-pointer"
              >
                {uniqueCurrenciesInTx.map(code => {
                  const cObj = (currencies || DEFAULT_CURRENCIES).find(c => c.code === code);
                  return (
                    <option key={code} value={code} className="bg-[#11161C] text-white">
                      {cObj?.name || code} ({code})
                    </option>
                  );
                })}
              </select>
            </div>
          </div>
        )}

        {onChangeAccountingViewMode && (
          <div className="pt-2 border-t border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-slate-400">طريقة احتساب تحويلات الأهداف في التحليل:</span>
            <div className="grid grid-cols-2 gap-1 bg-[#0A0D10] p-1 rounded-xl border border-white/10">
              <button
                type="button"
                onClick={() => onChangeAccountingViewMode('strict_accounting')}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                  accountingViewMode === 'strict_accounting' ? 'bg-[#D9B978] text-[#0A0D10]' : 'text-slate-400 hover:text-white'
                }`}
              >
                فصل محاسبي دقيق
              </button>
              <button
                type="button"
                onClick={() => onChangeAccountingViewMode('cash_outflow')}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                  accountingViewMode === 'cash_outflow' ? 'bg-[#D9B978] text-[#0A0D10]' : 'text-slate-400 hover:text-white'
                }`}
              >
                تدفق نقدي كلي
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Spending Distribution Breakdown Section */}
      <div className="bg-[#11161C] border border-white/10 p-5 sm:p-6 rounded-3xl shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm sm:text-base font-black text-[#F4F1EA]">
              هيكل توزيع المصروفات
            </h3>
            <p className="text-[10px] text-slate-400 font-bold mt-0.5">مقيمة بـ {currentCurrencyCode}</p>
          </div>

          <div className="flex bg-[#0A0D10] p-1 rounded-xl border border-white/10">
            <button 
              onClick={() => setChartView('donut')}
              className={`p-1.5 rounded-lg transition-all ${chartView === 'donut' ? 'bg-[#D9B978] text-[#0A0D10] font-black' : 'text-slate-400 hover:text-white'}`}
              title="رسم بياني دائري"
            >
              <PieChartIcon size={16} />
            </button>
            <button 
              onClick={() => setChartView('bar')}
              className={`p-1.5 rounded-lg transition-all ${chartView === 'bar' ? 'bg-[#D9B978] text-[#0A0D10] font-black' : 'text-slate-400 hover:text-white'}`}
              title="رسم بياني عمودي"
            >
              <BarChart3 size={16} />
            </button>
          </div>
        </div>

        {/* Chart View */}
        {!chartsReady ? (
          <div className="h-60 rounded-2xl bg-[#0A0D10] border border-white/5 flex items-center justify-center text-[11px] font-bold text-slate-400">
            جاري تحميل التحليلات...
          </div>
        ) : chartView === 'donut' ? (
          <div className="h-60 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie 
                  data={expenseData} 
                  cx="50%" 
                  cy="50%" 
                  innerRadius={68} 
                  outerRadius={92} 
                  paddingAngle={5} 
                  dataKey="value"
                >
                  {expenseData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="#0A0D10" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: any) => [`${Number(value).toLocaleString()} ${currencySymbol}`, 'المصروف']}
                  contentStyle={{ background: '#11161C', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.15)', color: '#F4F1EA', fontSize: '11px', fontWeight: 'bold' }}
                />
              </PieChart>
            </ResponsiveContainer>
            
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">إجمالي المصروفات</span>
              <span className="text-lg sm:text-xl font-black text-[#F4F1EA] mt-0.5">
                {Math.round(stats.totalExpense).toLocaleString()} <span className="text-xs text-[#D9B978]">{currencySymbol}</span>
              </span>
            </div>
          </div>
        ) : (
          <div className="h-60 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={expenseData.slice(0, 6)} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 9, fill: '#94a3b8' }} hide />
                <Tooltip 
                  formatter={(value: any) => [`${Number(value).toLocaleString()} ${currencySymbol}`, 'المصروف']}
                  contentStyle={{ background: '#11161C', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.15)', color: '#F4F1EA', fontSize: '11px', fontWeight: 'bold' }}
                />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {expenseData.slice(0, 6).map((entry, index) => (
                    <Cell key={`bar-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Category List Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2">
          {expenseData.slice(0, 6).map((item, idx) => {
            const pct = stats.totalExpense > 0 ? ((item.value / stats.totalExpense) * 100).toFixed(0) : '0';
            return (
              <div key={idx} className="bg-[#0A0D10] p-2.5 rounded-xl border border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-1.5 min-w-0">
                  <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="text-[11px] font-bold text-slate-200 truncate">{item.name}</span>
                </div>
                <span className="text-[10px] font-mono font-bold text-[#D9B978] shrink-0">{pct}%</span>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};

export default Analytics;
