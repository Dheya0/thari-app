import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Target, Plus, Star, Compass, X, Trash2, ArrowUpRight, ArrowDownLeft, CheckCircle2 } from 'lucide-react';
import { Goal, Wallet, Transaction } from '../types';
import { parseArabicNumber, formatFinancialNumber, sanitizeNumericInput } from '../utils/formatters';
import { getTranslation, LanguageKey } from '../utils/translations';
import { safeDiv, safeMul, safeAdd, safeSub } from '../utils/mathPrecision';
import { useBackNavigation } from '../utils/backNavigation';
import { NativeHaptics } from '../services/nativeServices';
import { FormModalShell } from './ui/FormModalShell';
import { NumericInput } from './ui/NumericInput';

interface GoalTrackerProps {
  goals: Goal[];
  wallets: Wallet[];
  transactions: Transaction[];
  selectedWalletId?: string | null;
  onAddGoal: (goal: Omit<Goal, 'id'>) => void;
  onUpdateGoalAmount: (id: string, amount: number) => void;
  onDepositToGoal?: (goalId: string, amount: number, walletId?: string, deductFromWallet?: boolean) => void;
  onWithdrawFromGoal?: (goalId: string, amount: number, walletId?: string, creditToWallet?: boolean) => void;
  onDeleteGoal?: (id: string) => void;
  currencySymbol: string;
  language?: LanguageKey;
}

const GoalTracker: React.FC<GoalTrackerProps> = ({ 
  goals, 
  wallets, 
  transactions, 
  selectedWalletId,
  onAddGoal, 
  onUpdateGoalAmount,
  onDepositToGoal,
  onWithdrawFromGoal,
  onDeleteGoal,
  currencySymbol, 
  language = 'ar' 
}) => {
  const t = getTranslation(language);
  const isRtl = language === 'ar';
  const isEn = language === 'en';
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [selectedWallet, setSelectedWallet] = useState(selectedWalletId || wallets[0]?.id || '');
  
  // Deposit modal state
  const [depositGoalId, setDepositGoalId] = useState<string | null>(null);
  const [depositAmount, setDepositAmount] = useState('');
  const [depositWalletId, setDepositWalletId] = useState(selectedWalletId || wallets[0]?.id || '');
  const [deductFromWallet, setDeductFromWallet] = useState(true);

  // Withdraw modal state
  const [withdrawGoalId, setWithdrawGoalId] = useState<string | null>(null);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawWalletId, setWithdrawWalletId] = useState(selectedWalletId || wallets[0]?.id || '');
  const [creditToWallet, setCreditToWallet] = useState(true);
  
  useBackNavigation(() => {
    if (depositGoalId) {
      setDepositGoalId(null);
      setDepositAmount('');
      return true;
    }
    if (withdrawGoalId) {
      setWithdrawGoalId(null);
      setWithdrawAmount('');
      return true;
    }
    if (showAdd) {
      setShowAdd(false);
      return true;
    }
    return false;
  }, showAdd || Boolean(depositGoalId) || Boolean(withdrawGoalId), 15);

  const activeDepositGoal = goals.find(g => g.id === depositGoalId);
  const activeWithdrawGoal = goals.find(g => g.id === withdrawGoalId);

  const handleDepositSubmit = () => {
    if (!depositGoalId || !depositAmount) return;
    const num = parseArabicNumber(depositAmount);
    if (isNaN(num) || num <= 0) return;
    NativeHaptics.notification('SUCCESS').catch(() => {});
    if (onDepositToGoal) {
      onDepositToGoal(depositGoalId, num, depositWalletId, deductFromWallet);
    } else {
      onUpdateGoalAmount(depositGoalId, num);
    }
    setDepositGoalId(null);
    setDepositAmount('');
  };

  const handleWithdrawSubmit = () => {
    if (!withdrawGoalId || !withdrawAmount) return;
    const num = parseArabicNumber(withdrawAmount);
    if (isNaN(num) || num <= 0) return;
    NativeHaptics.notification('SUCCESS').catch(() => {});
    if (onWithdrawFromGoal) {
      onWithdrawFromGoal(withdrawGoalId, num, withdrawWalletId, creditToWallet);
    }
    setWithdrawGoalId(null);
    setWithdrawAmount('');
  };

  return (
    <div className="space-y-6 pb-24 animate-fade text-start" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="flex justify-between items-center px-2">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
          <Target size={14} className="text-[#D9B978]" /> {t.goalsTitle}
        </h3>
        <button 
          onClick={() => {
            NativeHaptics.impact('LIGHT').catch(() => {});
            setShowAdd(true);
          }} 
          className="p-2.5 bg-[#D9B978]/10 hover:bg-[#D9B978]/20 text-[#D9B978] border border-[#D9B978]/20 rounded-xl active:scale-95 transition-all flex items-center gap-1.5 text-xs font-bold"
        >
          <Plus size={16} />
          <span>{isRtl ? 'هدف جديد' : 'New Goal'}</span>
        </button>
      </div>

      <div className="grid gap-4 sm:gap-5">
        {goals.length === 0 && (
          <div className="bg-[#11161C] p-8 sm:p-10 rounded-3xl border border-dashed border-white/10 text-center space-y-3">
            <div className="w-14 h-14 bg-[#0A0D10] border border-white/5 rounded-2xl flex items-center justify-center mx-auto text-[#D9B978]">
               <Star size={26} />
            </div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t.noGoalsYet}</p>
          </div>
        )}

        {goals.map((goal) => {
          const currentAmt = Number(goal.currentAmount) || 0;
          const targetAmt = Number(goal.targetAmount) || 0;
          const progress = targetAmt > 0 ? Math.min(100, Math.max(0, safeMul(safeDiv(currentAmt, targetAmt), 100))) : 0;
          const isCompleted = progress >= 100;
          const linkedWallet = wallets.find(w => w.id === goal.walletId);
          const remainingAmt = Math.max(0, safeSub(targetAmt, currentAmt));
          const localAdviceText = isRtl
            ? `متبقي ${formatFinancialNumber(remainingAmt)} ${currencySymbol} لتحقيق هدفك بالكامل.`
            : `${formatFinancialNumber(remainingAmt)} ${currencySymbol} remaining to achieve your goal.`;

          return (
            <div key={goal.id} className={`bg-[#11161C] p-5 sm:p-6 rounded-3xl border space-y-4 transition-all shadow-sm ${isCompleted ? 'border-[#8EB9A7]/40 bg-[#8EB9A7]/5' : 'border-white/10 hover:border-white/20'}`}>
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3.5">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-md ${isCompleted ? 'bg-[#8EB9A7] text-[#0A0D10]' : 'bg-[#D9B978]/15 text-[#D9B978] border border-[#D9B978]/20'}`}>
                    <Star size={20} fill={isCompleted ? "currentColor" : "none"} />
                  </div>
                  <div>
                    <h4 className="font-bold text-[#F4F1EA] text-base">{goal.name}</h4>
                    <div className="flex items-center gap-2 mt-0.5">
                        {linkedWallet && <div className="w-2 h-2 rounded-full" style={{backgroundColor: linkedWallet.color}} />}
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{linkedWallet?.name || t.generalWallet}</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-lg font-bold font-numeric ${isCompleted ? 'text-[#8EB9A7]' : 'text-[#D9B978]'}`}>{formatFinancialNumber(Math.round(progress))}%</span>
                  {onDeleteGoal && (
                    <button
                      type="button"
                      onClick={() => {
                        NativeHaptics.impact('MEDIUM').catch(() => {});
                        onDeleteGoal(goal.id);
                      }}
                      className="p-1.5 text-slate-500 hover:text-[#C98387] rounded-lg hover:bg-white/5 transition-colors"
                      title={isRtl ? 'حذف الهدف' : 'Delete Goal'}
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider font-numeric">
                  <span>{t.achieved}: {formatFinancialNumber(goal.currentAmount)} {currencySymbol}</span>
                  <span>{t.targetAmount}: {formatFinancialNumber(goal.targetAmount)} {currencySymbol}</span>
                </div>
                <div className="h-2.5 bg-[#0A0D10] rounded-full overflow-hidden border border-white/5">
                   <div className={`h-full rounded-full transition-all duration-1000 ${isCompleted ? 'bg-[#8EB9A7]' : 'bg-[#D9B978]'}`} style={{ width: `${progress}%` }} />
                </div>
              </div>

              {/* Action buttons on goal */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      NativeHaptics.impact('LIGHT').catch(() => {});
                      setDepositGoalId(goal.id);
                      setDepositWalletId(goal.walletId || selectedWalletId || wallets[0]?.id || '');
                      setDepositAmount('');
                    }}
                    className="px-3.5 py-2 rounded-xl bg-[#D9B978]/15 hover:bg-[#D9B978] text-[#D9B978] hover:text-slate-950 border border-[#D9B978]/30 text-xs font-bold flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer shadow-sm"
                  >
                    <ArrowUpRight size={14} />
                    <span>{isRtl ? '+ إيداع في الهدف' : '+ Deposit into Goal'}</span>
                  </button>

                  {currentAmt > 0 && onWithdrawFromGoal && (
                    <button
                      type="button"
                      onClick={() => {
                        NativeHaptics.impact('LIGHT').catch(() => {});
                        setWithdrawGoalId(goal.id);
                        setWithdrawWalletId(goal.walletId || selectedWalletId || wallets[0]?.id || '');
                        setWithdrawAmount('');
                      }}
                      className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 text-xs font-bold flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                    >
                      <ArrowDownLeft size={14} className="text-[#C98387]" />
                      <span>{isRtl ? 'سحب / استرداد' : 'Withdraw / Refund'}</span>
                    </button>
                  )}
                </div>

                {isCompleted && (
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#8EB9A7]">
                    <CheckCircle2 size={16} />
                    <span>{isRtl ? 'تم تحقيق الهدف بنجاح!' : 'Goal Achieved!'}</span>
                  </div>
                )}
              </div>

              {!isCompleted && (
                <div className="bg-[#0A0D10] rounded-2xl p-3.5 border border-[#D9B978]/20 relative group">
                  <div className="flex items-center justify-between mb-1.5">
                     <span className="text-[10px] font-bold text-[#D9B978] uppercase tracking-wider flex items-center gap-1.5">
                        <Compass size={12} /> {t.goalAdviceTitle}
                     </span>
                  </div>
                  <p className="text-xs font-normal text-slate-300 leading-relaxed font-numeric">
                    {localAdviceText}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add Goal Modal */}
      {showAdd && typeof document !== 'undefined' && createPortal(
        <FormModalShell
          isOpen={showAdd}
          onClose={() => setShowAdd(false)}
          title={t.newGoal}
          size="sm"
          zIndexClass="z-[99999]"
          language={isRtl ? 'ar' : 'en'}
          footer={
            <button
              type="button"
              onClick={() => {
                if (name && target) {
                  NativeHaptics.notification('SUCCESS').catch(() => {});
                  onAddGoal({ name, targetAmount: parseArabicNumber(target), currentAmount: 0, color: '#D9B978', icon: 'Star', walletId: selectedWallet });
                  setShowAdd(false); setName(''); setTarget('');
                }
              }}
              disabled={!name || !target || parseArabicNumber(target) <= 0}
              className="w-full min-h-[48px] py-3 bg-[#D9B978] hover:bg-[#E5C98D] disabled:opacity-40 text-[#0A0D10] font-black rounded-2xl text-sm shadow-lg shadow-[#D9B978]/20 active:scale-[0.98] transition-all cursor-pointer"
            >
              {t.createGoalNow}
            </button>
          }
        >
          <div className="space-y-4" dir={isRtl ? 'rtl' : 'ltr'}>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#B8C1CC] px-0.5 block">{t.goalDreamPrompt}</label>
              <input
                type="text"
                enterKeyHint="next"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder={t.goalDreamPlaceholder}
                className="thari-input text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <NumericInput
                label={t.targetAmount}
                value={target}
                onChange={setTarget}
                currencySymbol={currencySymbol}
                placeholder="0.00"
                variant="standard"
              />
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#B8C1CC] px-0.5 block">{t.linkToWallet}</label>
                <select
                  value={selectedWallet}
                  onChange={e => setSelectedWallet(e.target.value)}
                  className="thari-input text-sm"
                >
                  {wallets.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
              </div>
            </div>
          </div>
        </FormModalShell>,
        document.body
      )}

      {/* Deposit to Goal Modal */}
      {depositGoalId && activeDepositGoal && typeof document !== 'undefined' && createPortal(
        <FormModalShell
          isOpen={true}
          onClose={() => { setDepositGoalId(null); setDepositAmount(''); }}
          title={isRtl ? 'إيداع في الهدف' : 'Deposit into Goal'}
          subtitle={activeDepositGoal.name}
          size="sm"
          zIndexClass="z-[99999]"
          language={isRtl ? 'ar' : 'en'}
          footer={
            <button
              type="button"
              onClick={handleDepositSubmit}
              disabled={!depositAmount || parseArabicNumber(depositAmount) <= 0}
              className="w-full min-h-[48px] py-3 bg-[#D9B978] hover:bg-[#E5C98D] disabled:opacity-40 text-[#0A0D10] font-black rounded-2xl text-sm shadow-lg shadow-[#D9B978]/20 active:scale-[0.98] transition-all cursor-pointer"
            >
              {isRtl ? 'تأكيد الإيداع' : 'Confirm Deposit'}
            </button>
          }
        >
          <div className="space-y-4" dir={isRtl ? 'rtl' : 'ltr'}>
            <div className="p-3.5 bg-[#0A0D10] rounded-2xl border border-white/[0.08] flex justify-between items-center text-xs">
              <span className="text-slate-400 font-medium">{isRtl ? 'المحقق حالياً' : 'Current Progress'}</span>
              <span className="font-bold text-[#F4F1EA] font-numeric" dir="ltr">
                {formatFinancialNumber(activeDepositGoal.currentAmount)} / {formatFinancialNumber(activeDepositGoal.targetAmount)} {currencySymbol}
              </span>
            </div>

            <NumericInput
              label={isRtl ? 'مبلغ الإيداع' : 'Deposit Amount'}
              value={depositAmount}
              onChange={setDepositAmount}
              currencySymbol={currencySymbol}
              placeholder="0.00"
              autoFocus
              variant="hero"
              accentTextClass="text-[#D9B978]"
            />

            {/* Source Wallet Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#B8C1CC] px-0.5 block text-start">
                {isRtl ? 'المحفظة / الحساب المخصوم منه' : 'Source Account / Wallet'}
              </label>
              <select
                value={depositWalletId}
                onChange={e => setDepositWalletId(e.target.value)}
                className="thari-input text-sm"
              >
                {wallets.map(w => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({w.currencyCode})
                  </option>
                ))}
              </select>
            </div>

            {/* Deduct from wallet checkbox */}
            <label className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#0A0D10] border border-white/10 cursor-pointer min-h-[48px]">
              <input
                type="checkbox"
                checked={deductFromWallet}
                onChange={e => setDeductFromWallet(e.target.checked)}
                className="rounded text-[#D9B978] focus:ring-0 w-4 h-4 cursor-pointer shrink-0"
              />
              <span className="text-xs font-bold text-slate-300 leading-relaxed">
                {isRtl ? 'خصم المبلغ وقيده من رصيد المحفظة في الحسابات' : 'Deduct amount & record outflow in wallet accounts'}
              </span>
            </label>
          </div>
        </FormModalShell>,
        document.body
      )}

      {/* Withdraw / Refund from Goal Modal */}
      {withdrawGoalId && activeWithdrawGoal && typeof document !== 'undefined' && createPortal(
        <FormModalShell
          isOpen={true}
          onClose={() => { setWithdrawGoalId(null); setWithdrawAmount(''); }}
          title={isRtl ? 'سحب واسترداد من الهدف' : 'Withdraw from Goal'}
          subtitle={activeWithdrawGoal.name}
          size="sm"
          zIndexClass="z-[99999]"
          language={isRtl ? 'ar' : 'en'}
          footer={
            <button
              type="button"
              onClick={handleWithdrawSubmit}
              disabled={!withdrawAmount || parseArabicNumber(withdrawAmount) <= 0 || parseArabicNumber(withdrawAmount) > (activeWithdrawGoal.currentAmount || 0)}
              className="w-full min-h-[48px] py-3 bg-[#C98387] hover:bg-[#d89296] disabled:opacity-40 text-slate-950 font-black rounded-2xl text-sm shadow-lg shadow-[#C98387]/20 active:scale-[0.98] transition-all cursor-pointer"
            >
              {isRtl ? 'تأكيد السحب والاسترداد' : 'Confirm Withdrawal'}
            </button>
          }
        >
          <div className="space-y-4" dir={isRtl ? 'rtl' : 'ltr'}>
            <div className="p-3.5 bg-[#0A0D10] rounded-2xl border border-white/[0.08] flex justify-between items-center text-xs">
              <span className="text-slate-400 font-medium">{isRtl ? 'الرصيد المدخر في الهدف' : 'Saved Balance in Goal'}</span>
              <span className="font-bold text-[#8EB9A7] font-numeric" dir="ltr">
                {formatFinancialNumber(activeWithdrawGoal.currentAmount)} {currencySymbol}
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center px-0.5">
                <label className="text-xs font-bold text-[#B8C1CC]">{isRtl ? 'مبلغ السحب' : 'Withdrawal Amount'}</label>
                <button
                  type="button"
                  onClick={() => setWithdrawAmount(String(activeWithdrawGoal.currentAmount || 0))}
                  className="text-xs text-[#D9B978] hover:underline font-bold px-2 py-1 rounded-lg bg-[#D9B978]/10"
                >
                  {isRtl ? 'سحب كامل المبلغ' : 'Full Amount'}
                </button>
              </div>
              <NumericInput
                value={withdrawAmount}
                onChange={setWithdrawAmount}
                currencySymbol={currencySymbol}
                placeholder="0.00"
                autoFocus
                variant="hero"
                accentTextClass="text-[#C98387]"
                accentBorderClass="border-white/10 focus-within:border-[#C98387]/70 focus-within:ring-2 focus-within:ring-[#C98387]/20"
              />
            </div>

            {/* Destination Wallet Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#B8C1CC] px-0.5 block text-start">
                {isRtl ? 'المحفظة / الحساب المستلم للمبلغ' : 'Receiving Account / Wallet'}
              </label>
              <select
                value={withdrawWalletId}
                onChange={e => setWithdrawWalletId(e.target.value)}
                className="thari-input text-sm"
              >
                {wallets.map(w => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({w.currencyCode})
                  </option>
                ))}
              </select>
            </div>

            {/* Credit to wallet checkbox */}
            <label className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#0A0D10] border border-white/10 cursor-pointer min-h-[48px]">
              <input
                type="checkbox"
                checked={creditToWallet}
                onChange={e => setCreditToWallet(e.target.checked)}
                className="rounded text-[#8EB9A7] focus:ring-0 w-4 h-4 cursor-pointer shrink-0"
              />
              <span className="text-xs font-bold text-slate-300 leading-relaxed">
                {isRtl ? 'إيداع المبلغ وقيده في رصيد المحفظة كاسترداد مدخرات' : 'Deposit amount & record inflow in wallet accounts'}
              </span>
            </label>
          </div>
        </FormModalShell>,
        document.body
      )}
    </div>
  );
};

export default GoalTracker;