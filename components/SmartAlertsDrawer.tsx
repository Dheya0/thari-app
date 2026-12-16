import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  Bell, 
  AlertTriangle, 
  Clock, 
  CheckCircle2, 
  X, 
  Wallet as WalletIcon,
  PieChart,
  HandCoins
} from 'lucide-react';
import { Budget, Transaction, Debt, Wallet, Category, Currency } from '../types';
import { computeSmartAlerts, SmartAlertItem } from '../utils/smartAlerts';

export { computeSmartAlerts };
export type { SmartAlertItem };

interface SmartAlertsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  budgets: Budget[];
  transactions: Transaction[];
  debts: Debt[];
  wallets: Wallet[];
  walletBalances?: Record<string, { currentBalance: number; currencyCode?: string }>;
  categories: Category[];
  currentCurrency: Currency;
  exchangeRates: Record<string, number>;
  dismissedAlertIds: string[];
  precomputedAlerts?: SmartAlertItem[];
  onDismissAlert: (alertId: string) => void;
  onOpenPayDebt?: (debt: Debt) => void;
  onOpenAdjustBudget?: (categoryId: string) => void;
  onNavigateToTab?: (tab: string) => void;
}

export const SmartAlertsDrawer: React.FC<SmartAlertsDrawerProps> = ({
  isOpen,
  onClose,
  budgets,
  transactions,
  debts,
  wallets,
  walletBalances = {},
  categories,
  currentCurrency,
  exchangeRates,
  dismissedAlertIds,
  precomputedAlerts,
  onDismissAlert,
  onOpenPayDebt,
  onOpenAdjustBudget,
  onNavigateToTab
}) => {
  const alerts = useMemo(() => {
    if (precomputedAlerts) return precomputedAlerts;
    if (!isOpen) return [];
    return computeSmartAlerts(
      budgets,
      transactions,
      debts,
      wallets,
      categories,
      currentCurrency,
      exchangeRates,
      dismissedAlertIds,
      walletBalances
    );
  }, [isOpen, precomputedAlerts, budgets, transactions, debts, wallets, walletBalances, categories, currentCurrency, exchangeRates, dismissedAlertIds]);

  if (!isOpen) return null;

  return (
    <div 
      className="thari-modal-backdrop z-[99999] flex items-end sm:items-center justify-center p-1.5 sm:p-4 bg-slate-950/85 no-print"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16, ease: 'easeOut' }}
        className="thari-modal-sheet w-full max-w-[440px] sm:max-w-md bg-[#11161C] border border-white/10 rounded-[20px] sm:rounded-[22px] shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between bg-black/30 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#D9B978]/15 border border-[#D9B978]/30 flex items-center justify-center text-[#D9B978]">
              <Bell size={20} />
            </div>
            <div>
              <h2 className="text-base font-black text-white flex items-center gap-2">
                <span>مركز التنبيهات الذكية</span>
                {alerts.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30 text-[10px] font-mono font-bold">
                    {alerts.length} تنبيه
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                متابعة استباقية لحدود الميزانيات، استحقاقات الديون، والسيولة
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق مركز التنبيهات"
            className="w-11 h-11 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content list */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-3 custom-scrollbar overscroll-contain">
          {alerts.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto">
                <CheckCircle2 size={28} />
              </div>
              <h3 className="text-sm font-black text-white">أمورك المالية في وضع آمن ومستقر!</h3>
              <p className="text-xs text-slate-400 max-w-xs mx-auto">
                لا توجد أي تجاوزات في الميزانيات أو ديون متأخرة أو تنبيهات سيولة في الوقت الحالي.
              </p>
            </div>
          ) : (
            alerts.map(alert => (
              <div
                key={alert.id}
                className={`p-4 rounded-2xl border transition-all ${
                  alert.type === 'critical'
                    ? 'bg-rose-500/10 border-rose-500/30 text-rose-200'
                    : alert.type === 'warning'
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-200'
                    : 'bg-blue-500/10 border-blue-500/30 text-blue-200'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <div className="mt-0.5">
                      {alert.type === 'critical' ? (
                        <AlertTriangle size={18} className="text-rose-400" />
                      ) : (
                        <Clock size={18} className="text-amber-400" />
                      )}
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-white leading-tight">
                        {alert.title}
                      </h4>
                      <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                        {alert.message}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDismissAlert(alert.id)}
                    aria-label="تجاهل التنبيه"
                    className="text-slate-400 hover:text-white p-3 -m-3 shrink-0"
                    title="تجاهل التنبيه"
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* Direct Action Buttons */}
                <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onDismissAlert(alert.id)}
                    className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] font-bold text-slate-300 transition-colors"
                  >
                    تأكيد واطلاع
                  </button>

                  {alert.actionType === 'pay_debt' && alert.debt && onOpenPayDebt && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenPayDebt(alert.debt!);
                      }}
                      className="px-3 py-2 rounded-lg bg-[#D9B978] hover:bg-[#D9B978]/90 text-slate-950 text-[11px] font-black flex items-center gap-1 shadow-xs transition-colors"
                    >
                      <HandCoins size={12} />
                      <span>تسجيل تسديد الآن</span>
                    </button>
                  )}

                  {alert.actionType === 'adjust_budget' && onOpenAdjustBudget && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        if (alert.budgetId) onOpenAdjustBudget(alert.budgetId);
                        if (onNavigateToTab) onNavigateToTab('budgets');
                      }}
                      className="px-3 py-2 rounded-lg bg-[#D9B978] hover:bg-[#D9B978]/90 text-slate-950 text-[11px] font-black flex items-center gap-1 shadow-xs transition-colors"
                    >
                      <PieChart size={12} />
                      <span>تعديل الميزانية</span>
                    </button>
                  )}

                  {alert.actionType === 'view_wallet' && onNavigateToTab && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigateToTab('dashboard');
                      }}
                      className="px-3 py-2 rounded-lg bg-[#D9B978] hover:bg-[#D9B978]/90 text-slate-950 text-[11px] font-black flex items-center gap-1 shadow-xs transition-colors"
                    >
                      <WalletIcon size={12} />
                      <span>عرض المحفظة</span>
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="thari-modal-footer p-3.5 border-t border-white/10 bg-black/40 text-center shrink-0">
          <p className="text-[10px] text-slate-400">
            تطبيق ثـري المالي • التنبيهات تعمل آلياً وفق القواعد المحاسبية المحفوظة محلياً على جهازك
          </p>
        </div>
      </motion.div>
    </div>
  );
};
