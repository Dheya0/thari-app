import React, { useState, useMemo, useEffect, useRef, useDeferredValue, useCallback } from 'react';
import {
  Wallet as WalletIcon,
  Coins,
  Search,
  ArrowLeftRight,
  SlidersHorizontal,
  Paperclip,
  X,
  ChevronDown,
} from 'lucide-react';
import { Transaction, Category, TransactionType, Wallet, Currency } from '../types';
import { loadReceiptDataUrl } from '../services/receiptStorage';
import { getIcon, DEFAULT_CURRENCIES, convertCurrency } from '../constants';
import { getLocalizedCurrency, LanguageKey } from '../utils/translations';
import { SwipeableRow } from './SwipeableRow';

interface TransactionListProps {
  transactions: Transaction[];
  categories: Category[];
  wallets: Wallet[];
  onDelete: (id: string) => void;
  onEdit: (transaction: Transaction) => void;
  currencySymbol: string;
  currentCurrencyCode?: string;
  currencies?: Currency[];
  exchangeRates?: Record<string, number>;
  showFilters?: boolean;
  language?: LanguageKey;
  initialWalletId?: string | null;
  onWalletFilterChange?: (walletId: string | null) => void;
}

const PAGE_SIZE = 40;

const TransactionList: React.FC<TransactionListProps> = ({
  transactions,
  categories,
  wallets,
  onDelete,
  onEdit,
  currencySymbol,
  currentCurrencyCode = 'SAR',
  currencies = DEFAULT_CURRENCIES,
  exchangeRates = {},
  showFilters = false,
  language = 'ar',
  initialWalletId,
  onWalletFilterChange,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [walletFilter, setWalletFilter] = useState<string>(initialWalletId || 'all');
  const [currencyFilter, setCurrencyFilter] = useState<string>('all');
  const [viewingReceipt, setViewingReceipt] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const loadMoreTriggerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialWalletId) {
      setWalletFilter(initialWalletId);
    } else if (initialWalletId === null) {
      setWalletFilter('all');
    }
  }, [initialWalletId]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [searchQuery, typeFilter, walletFilter, currencyFilter]);

  // O(1) lookup maps so rendering never runs O(N*M) Array.find loops
  const categoryMap = useMemo(() => {
    const map = new Map<string, Category>();
    for (const c of categories) map.set(c.id, c);
    return map;
  }, [categories]);

  const walletMap = useMemo(() => {
    const map = new Map<string, Wallet>();
    for (const w of wallets) map.set(w.id, w);
    return map;
  }, [wallets]);

  const currencyMap = useMemo(() => {
    const map = new Map<string, Currency>();
    for (const c of DEFAULT_CURRENCIES) map.set(c.code, c);
    for (const c of currencies) map.set(c.code, c);
    return map;
  }, [currencies]);

  const uniqueCurrenciesInTx = useMemo(() => {
    const set = new Set<string>();
    for (const t of transactions) {
      if (t.currency) set.add(t.currency);
    }
    return Array.from(set);
  }, [transactions]);

  const deferredQuery = useDeferredValue(searchQuery);

  // Fast in-memory token index for O(1) keyword filtering without freezing UI
  const searchIndexMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const tx of transactions) {
      if (tx.isDeleted) continue;
      const catName = categoryMap.get(tx.categoryId)?.name.toLowerCase() || '';
      const srcWalletName = (tx.walletId ? walletMap.get(tx.walletId)?.name.toLowerCase() : '') || '';
      const destWalletName = (tx.destinationWalletId ? walletMap.get(tx.destinationWalletId)?.name.toLowerCase() : '') || '';
      const token = `${tx.note || ''} ${tx.amount} ${tx.date || ''} ${catName} ${srcWalletName} ${destWalletName} ${tx.currency || ''}`.toLowerCase();
      map.set(tx.id, token);
    }
    return map;
  }, [transactions, categoryMap, walletMap]);

  const sortedTransactions = useMemo(() => {
    const query = deferredQuery.trim().toLowerCase();
    const filtered: Transaction[] = [];

    for (const tx of transactions) {
      if (tx.isDeleted) continue;
      if (typeFilter !== 'all' && tx.type !== typeFilter) continue;
      if (
        walletFilter !== 'all' &&
        tx.walletId !== walletFilter &&
        tx.destinationWalletId !== walletFilter
      ) {
        continue;
      }
      if (currencyFilter !== 'all' && tx.currency !== currencyFilter) continue;
      if (query) {
        const tokens = searchIndexMap.get(tx.id);
        if (!tokens || !tokens.includes(query)) continue;
      }
      filtered.push(tx);
    }

    filtered.sort((a, b) => {
      const dateA = a.date || '';
      const dateB = b.date || '';
      if (dateA === dateB) {
        return (b.createdAt || '').localeCompare(a.createdAt || '');
      }
      return dateB.localeCompare(dateA);
    });

    return filtered;
  }, [transactions, typeFilter, walletFilter, currencyFilter, deferredQuery, searchIndexMap]);

  const totalCount = sortedTransactions.length;
  const visibleItems = useMemo(
    () => sortedTransactions.slice(0, visibleCount),
    [sortedTransactions, visibleCount]
  );
  const hasMore = visibleCount < totalCount;

  // Automatic smooth incremental pagination as user scrolls down (zero nested scroll traps)
  useEffect(() => {
    if (!hasMore || typeof IntersectionObserver === 'undefined') return;
    const sentinel = loadMoreTriggerRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) => Math.min(totalCount, prev + PAGE_SIZE));
        }
      },
      { rootMargin: '240px 0px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, totalCount]);

  const baseLocSymbol = useMemo(() => {
    return getLocalizedCurrency(currentCurrencyCode, undefined, currencySymbol, language).symbol;
  }, [currentCurrencyCode, currencySymbol, language]);

  const closeReceiptViewer = useCallback(() => {
    setViewingReceipt((prev) => {
      if (prev && prev.startsWith('blob:')) {
        URL.revokeObjectURL(prev);
      }
      return null;
    });
  }, []);

  if (transactions.length === 0) {
    return (
      <div className="text-center py-12 sm:py-16">
        <div className="bg-[#11161C] w-16 h-16 sm:w-20 sm:h-20 rounded-3xl flex items-center justify-center mx-auto mb-4 border border-white/5">
          <WalletIcon className="text-slate-500" size={30} />
        </div>
        <p className="text-slate-400 text-xs sm:text-sm font-medium">
          {language === 'en' ? 'No transactions recorded yet' : 'لا توجد أي معاملات مسجلة بعد'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      {/* Search Bar & Instant Filter Controls */}
      {showFilters && (
        <div className="space-y-3 bg-[#11161C] p-3.5 sm:p-4 rounded-3xl border border-white/10 shadow-lg">
          {/* Live Search Field */}
          <div className="relative flex items-center">
            <Search size={15} className="absolute right-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                language === 'en'
                  ? 'Search description, category, wallet, or date...'
                  : 'البحث في الوصف، التصنيف، المحفظة، أو التاريخ...'
              }
              className="w-full bg-[#0A0D10] border border-white/10 rounded-2xl py-2.5 pr-10 pl-9 text-xs font-medium text-[#F4F1EA] placeholder:text-slate-500 focus:border-[#D9B978]/50 outline-none transition-colors text-right min-h-[44px]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute left-2 text-slate-400 hover:text-white p-2 min-w-[36px] min-h-[36px] flex items-center justify-center"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Type Filter Buttons */}
          <div className="grid grid-cols-4 bg-[#0A0D10] p-1 rounded-2xl border border-white/5 gap-1">
            {[
              { id: 'all', label: language === 'en' ? 'All' : 'الكل' },
              { id: 'expense', label: language === 'en' ? 'Expense' : 'المصاريف' },
              { id: 'income', label: language === 'en' ? 'Income' : 'الواردات' },
              { id: 'transfer', label: language === 'en' ? 'Transfer' : 'التحويلات' },
            ].map((item) => (
              <button
                type="button"
                key={item.id}
                onClick={() => setTypeFilter(item.id as any)}
                className={`py-2.5 rounded-xl text-xs font-bold tracking-wide transition-colors active:scale-95 min-h-[40px] ${
                  typeFilter === item.id
                    ? 'bg-[#D9B978] text-[#0A0D10] shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Quick Wallet & Currency Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
            <div className="flex items-center gap-2 bg-[#0A0D10] px-3 py-2 rounded-xl border border-white/5 min-h-[42px]">
              <WalletIcon size={14} className="text-[#D9B978] shrink-0" />
              <div className="flex-1 min-w-0">
                <select
                  value={walletFilter}
                  onChange={(e) => {
                    const val = e.target.value;
                    setWalletFilter(val);
                    onWalletFilterChange?.(val === 'all' ? null : val);
                  }}
                  className="w-full bg-transparent text-[#F4F1EA] text-xs font-medium outline-none cursor-pointer truncate text-right"
                >
                  <option value="all" className="bg-[#11161C] text-white">
                    {language === 'en' ? `All Wallets (${wallets.length})` : `كافة المحافظ (${wallets.length})`}
                  </option>
                  {wallets.map((w) => (
                    <option key={w.id} value={w.id} className="bg-[#11161C] text-white">
                      {w.name} ({w.currencyCode})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2 bg-[#0A0D10] px-3 py-2 rounded-xl border border-white/5 min-h-[42px]">
              <Coins size={14} className="text-[#D9B978] shrink-0" />
              <div className="flex-1 min-w-0">
                <select
                  value={currencyFilter}
                  onChange={(e) => setCurrencyFilter(e.target.value)}
                  className="w-full bg-transparent text-[#F4F1EA] text-xs font-medium outline-none cursor-pointer truncate text-right"
                >
                  <option value="all" className="bg-[#11161C] text-white">
                    {language === 'en' ? 'All Currencies' : 'كافة العملات المسجلة'}
                  </option>
                  {uniqueCurrenciesInTx.map((code) => {
                    const cObj = currencyMap.get(code);
                    return (
                      <option key={code} value={code} className="bg-[#11161C] text-white">
                        {cObj?.name || code} ({code})
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 px-1 pt-1 font-medium">
            <span>
              {language === 'en' ? 'Matching entries:' : 'العمليات المطابقة:'}{' '}
              <strong className="text-[#D9B978] font-bold font-numeric">{totalCount}</strong>
            </span>
            {(typeFilter !== 'all' || walletFilter !== 'all' || currencyFilter !== 'all' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setTypeFilter('all');
                  setWalletFilter('all');
                  setCurrencyFilter('all');
                  setSearchQuery('');
                  onWalletFilterChange?.(null);
                }}
                className="text-[#D9B978] hover:underline font-bold cursor-pointer py-1 px-2"
              >
                {language === 'en' ? 'Reset filters' : 'إعادة ضبط الفلاتر'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Clean Minimalist Swipe Hint */}
      {totalCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 px-3 py-1 text-[11px] text-slate-400 select-none">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span>{language === 'en' ? 'Swipe row:' : 'اسحب الصف:'}</span>
            <span className="text-rose-400/90 font-medium">{language === 'en' ? 'Right to delete' : 'لليمين للحذف'}</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="text-[#D9B978] font-medium">{language === 'en' ? 'Left to edit' : 'لليسار للتعديل'}</span>
          </div>
          <span className="text-[11px] text-slate-500 font-numeric">
            {totalCount} {language === 'en' ? 'entries' : 'عملية'}
          </span>
        </div>
      )}

      {/* Progressive Transaction List (No Nested Scroll Trap) */}
      <div className="space-y-2.5 pb-8">
        {totalCount === 0 ? (
          <div className="text-center py-10 bg-[#11161C]/60 rounded-2xl border border-white/5">
            <p className="text-xs text-slate-400 font-bold">
              {language === 'en' ? 'No matching transactions found.' : 'لا توجد عمليات تطابق معايير التصفية المختارة.'}
            </p>
          </div>
        ) : (
          <>
            {visibleItems.map((tx) => {
              const category = categoryMap.get(tx.categoryId);
              const wallet = tx.walletId ? walletMap.get(tx.walletId) : undefined;
              const destWallet = tx.destinationWalletId ? walletMap.get(tx.destinationWalletId) : undefined;

              const isIncome = tx.type === 'income';
              const isTransfer = tx.type === 'transfer';
              const isAdjustment = tx.type === 'adjustment';

              const txCurrencyCode = tx.currency || wallet?.currencyCode || currentCurrencyCode;
              const txCurrencyObj = currencyMap.get(txCurrencyCode);
              const txLoc = getLocalizedCurrency(txCurrencyCode, txCurrencyObj?.name, txCurrencyObj?.symbol, language);

              const isDiffCurrency = txCurrencyCode !== currentCurrencyCode;
              const convertedAmount =
                isDiffCurrency && !isTransfer
                  ? convertCurrency(tx.amount, txCurrencyCode, currentCurrencyCode, exchangeRates)
                  : null;

              const isDiffFromWallet = Boolean(wallet && txCurrencyCode !== wallet.currencyCode && !isTransfer);
              const walletCurrencyCode = wallet?.currencyCode || currentCurrencyCode;
              const walletSymbol = isDiffFromWallet
                ? getLocalizedCurrency(walletCurrencyCode, undefined, undefined, language).symbol
                : '';
              const amountInWallet = isDiffFromWallet
                ? (tx.convertedAmountInWalletCurrency || convertCurrency(tx.amount, txCurrencyCode, walletCurrencyCode, exchangeRates))
                : null;

              return (
                <SwipeableRow
                  key={tx.id}
                  id={tx.id}
                  onEdit={() => onEdit(tx)}
                  onDelete={() => onDelete(tx.id)}
                  onClick={() => onEdit(tx)}
                  editLabel={language === 'en' ? 'Edit' : 'تعديل'}
                  deleteLabel={language === 'en' ? 'Delete' : 'حذف'}
                  className="w-full rounded-2xl sm:rounded-3xl"
                >
                  <div
                    className="group bg-[#11161C] p-3 sm:p-4 rounded-2xl sm:rounded-3xl border border-white/5 flex items-center justify-between hover:border-[#D9B978]/30 hover:bg-[#151C24] transition-colors duration-150 gap-2.5 cursor-pointer min-h-[76px] relative overflow-hidden"
                  >
                    {/* Left / Primary Info */}
                    <div className="flex items-center gap-3 sm:gap-3.5 min-w-0 flex-1">
                      <div
                        className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: isTransfer
                            ? 'rgba(117, 155, 200, 0.15)'
                            : isAdjustment
                            ? 'rgba(217, 185, 120, 0.15)'
                            : `${category?.color || '#D9B978'}20`,
                          color: isTransfer
                            ? '#759BC8'
                            : isAdjustment
                            ? '#D9B978'
                            : category?.color || '#D9B978',
                        }}
                      >
                        {isTransfer ? (
                          <ArrowLeftRight size={19} />
                        ) : isAdjustment ? (
                          <SlidersHorizontal size={19} />
                        ) : (
                          getIcon(category?.icon || 'CreditCard', 19)
                        )}
                      </div>

                      <div className="space-y-1 min-w-0 flex-1 text-right">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-xs sm:text-sm text-[#F4F1EA] tracking-tight truncate max-w-[165px] sm:max-w-[240px]">
                            {isTransfer
                              ? `تحويل: ${wallet?.name || 'محفظة'} ➔ ${destWallet?.name || 'محفظة'}`
                              : isAdjustment
                              ? 'تسوية / تعديل رصيد'
                              : category?.name || 'غير مصنف'}
                          </span>
                          {tx.note && (
                            <span className="text-[11px] text-slate-400 font-normal truncate max-w-[135px] sm:max-w-[200px]">
                              — {tx.note}
                            </span>
                          )}
                          {tx.receipt && (
                            <button
                              type="button"
                              onClick={async (e) => {
                                e.stopPropagation();
                                if (tx.receipt) {
                                  const url = await loadReceiptDataUrl(tx.receipt);
                                  setViewingReceipt(url || null);
                                }
                              }}
                              className="text-[#D9B978] hover:text-[#D9B978]/80 p-1.5 min-w-[36px] min-h-[36px] inline-flex items-center justify-center"
                              title="عرض الفاتورة المرفقة"
                            >
                              <Paperclip size={15} />
                            </button>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 text-[10.5px] sm:text-[11px] text-slate-400 flex-wrap">
                          <span className="inline-flex items-center gap-1.5 font-medium text-slate-300 truncate max-w-[115px]">
                            <span
                              className="w-1.5 h-1.5 rounded-full shrink-0"
                              style={{ backgroundColor: wallet?.color || '#8EB9A7' }}
                            />
                            <span className="truncate">{wallet?.name || 'المحفظة العامة'}</span>
                          </span>

                          <span aria-hidden="true" className="text-slate-600">·</span>

                          <span className="font-mono font-semibold text-[#D9B978]/90" title={txLoc.name}>
                            {txCurrencyCode}
                          </span>

                          <span aria-hidden="true" className="text-slate-600">·</span>

                          <span className="font-numeric text-slate-400">{tx.date}</span>
                        </div>
                      </div>
                    </div>

                    {/* Right / Financial Info */}
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-left flex flex-col items-end font-numeric tabular-nums">
                        <p
                          className={`font-bold text-sm sm:text-base tracking-tight dir-ltr ${
                            isTransfer
                              ? 'text-[#759BC8]'
                              : isIncome
                              ? 'text-[#8EB9A7]'
                              : 'text-[#C98387]'
                          }`}
                        >
                          {isTransfer ? '↔ ' : isIncome ? '+' : '-'}
                          {Math.abs(tx.amount).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                          <span className="text-[11px] font-normal text-slate-300 ms-1">{txLoc.symbol}</span>
                        </p>

                        {isDiffFromWallet && amountInWallet !== null && (
                          <span className="text-[10px] font-medium text-[#D9B978]/90 dir-ltr text-right mt-0.5">
                            المخصوم: {amountInWallet.toLocaleString('en-US', { maximumFractionDigits: 1 })} {walletSymbol}
                          </span>
                        )}

                        {isDiffCurrency && convertedAmount !== null && (
                          <span className="text-[10px] font-normal text-slate-400 dir-ltr">
                            ≈ {Math.round(convertedAmount).toLocaleString()} {baseLocSymbol}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </SwipeableRow>
              );
            })}

            {hasMore && (
              <div ref={loadMoreTriggerRef} className="pt-2 flex justify-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => Math.min(totalCount, prev + PAGE_SIZE))}
                  className="px-5 py-2.5 rounded-2xl bg-[#141B24] hover:bg-[#1C2633] border border-white/10 text-xs font-bold text-[#D9B978] flex items-center gap-2 active:scale-95 transition-transform cursor-pointer"
                >
                  <ChevronDown size={15} />
                  <span>
                    {language === 'en'
                      ? `Load more (${totalCount - visibleCount} remaining)`
                      : `عرض المزيد (متبقي ${totalCount - visibleCount} عملية)`}
                  </span>
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Full-size receipt viewer */}
      {viewingReceipt && (
        <div
          className="fixed inset-0 bg-black/92 z-[300] flex flex-col items-center justify-center p-4"
          onClick={closeReceiptViewer}
        >
          <div className="flex justify-between items-center w-full max-w-lg mb-3" onClick={(e) => e.stopPropagation()}>
            <span className="text-xs font-bold text-[#D9B978] flex items-center gap-1.5">
              <Paperclip size={14} /> الفاتورة / السند المرفق
            </span>
            <button
              type="button"
              onClick={closeReceiptViewer}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-full text-white cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>
          <img
            src={viewingReceipt}
            alt="Receipt Attachment"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[80dvh] max-w-full rounded-2xl object-contain shadow-2xl border border-white/10"
          />
        </div>
      )}
    </div>
  );
};

export default React.memo(TransactionList);
