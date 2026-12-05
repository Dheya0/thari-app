import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Repeat, Play, Pause, Trash2, Plus, Calendar, 
  ArrowUpRight, ArrowDownLeft, ArrowLeftRight, Clock, ArrowRight
} from 'lucide-react';
import { RecurringRule, Wallet, Category, Currency } from '../types';
import { formatLocalDateOnly, parseArabicNumber, formatFinancialNumber, sanitizeNumericInput } from '../utils/formatters';
import { useBackNavigation } from '../utils/backNavigation';
import { NativeHaptics } from '../services/nativeServices';
import { FormModalShell } from './ui/FormModalShell';
import { NumericInput } from './ui/NumericInput';

interface RecurringManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  rules: RecurringRule[];
  wallets: Wallet[];
  categories: Category[];
  currencies: Currency[];
  onToggleActive: (id: string) => void;
  onDeleteRule: (id: string) => void;
  onAddRule: (rule: Omit<RecurringRule, 'id' | 'createdAt'>) => void;
  onTriggerCatchup: () => void;
  language?: 'ar' | 'en';
}

const STRINGS = {
  ar: {
    title: 'إدارة العمليات الدورية والمجدولة',
    subtitle: 'الرواتب، الإيجارات، الاشتراكات والتحويلات التلقائية',
    totalRules: 'إجمالي القواعد:',
    catchupBtn: 'فحص الاستحقاق',
    catchupTooltip: 'التحقق الآن من العمليات المستحقة وتوليدها',
    addRuleBtn: 'إضافة قاعدة دورية',
    cancel: 'إلغاء',
    newRuleHeader: 'قاعدة دورية جديدة',
    expense: 'مصروف دوري',
    income: 'دخل دوري',
    transfer: 'تحويل دوري',
    descriptionLabel: 'الوصف / العنوان',
    descriptionPlaceholder: 'مثال: إيجار الشقة، راتب شهري...',
    amountLabel: 'المبلغ',
    frequencyLabel: 'التكرار',
    walletLabel: 'المحفظة',
    sourceWalletLabel: 'المحفظة المصدر',
    destWalletLabel: 'المحفظة المستلمة',
    categoryLabel: 'التصنيف',
    saveRuleBtn: 'حفظ القاعدة',
    noRulesTitle: 'لا توجد قواعد دورية مسجلة حالياً',
    noRulesDesc: 'أضف التزاماتك المتكررة مثل الرواتب أو الإيجارات ليتم تسجيلها تلقائياً عند حلول موعدها.',
    frequencies: {
      daily: 'يومياً',
      weekly: 'أسبوعياً',
      monthly: 'شهرياً',
      yearly: 'سنوياً'
    },
    pausedBadge: 'موقوفة مؤقتاً',
    nextDate: 'القادمة:',
    pauseTitle: 'إيقاف مؤقت',
    activateTitle: 'تفعيل',
    deleteTitle: 'حذف القاعدة',
    unknownWallet: 'مجهولة'
  },
  en: {
    title: 'Recurring & Scheduled Rules',
    subtitle: 'Salaries, rents, recurring bills, and automated transfers',
    totalRules: 'Total Rules:',
    catchupBtn: 'Check Due Rules',
    catchupTooltip: 'Check and generate all currently due recurring operations',
    addRuleBtn: 'Add Recurring Rule',
    cancel: 'Cancel',
    newRuleHeader: 'New Recurring Rule',
    expense: 'Recurring Expense',
    income: 'Recurring Income',
    transfer: 'Recurring Transfer',
    descriptionLabel: 'Description / Title',
    descriptionPlaceholder: 'e.g. Apartment Rent, Monthly Salary...',
    amountLabel: 'Amount',
    frequencyLabel: 'Frequency',
    walletLabel: 'Wallet',
    sourceWalletLabel: 'Source Wallet',
    destWalletLabel: 'Destination Wallet',
    categoryLabel: 'Category',
    saveRuleBtn: 'Save Rule',
    noRulesTitle: 'No recurring rules registered yet',
    noRulesDesc: 'Add recurring obligations like salaries or rents to automate record generation on schedule.',
    frequencies: {
      daily: 'Daily',
      weekly: 'Weekly',
      monthly: 'Monthly',
      yearly: 'Yearly'
    },
    pausedBadge: 'Paused',
    nextDate: 'Next:',
    pauseTitle: 'Pause Rule',
    activateTitle: 'Activate Rule',
    deleteTitle: 'Delete Rule',
    unknownWallet: 'Unknown'
  }
};

export const RecurringManagerModal: React.FC<RecurringManagerModalProps> = ({
  isOpen,
  onClose,
  rules,
  wallets,
  categories,
  currencies,
  onToggleActive,
  onDeleteRule,
  onAddRule,
  onTriggerCatchup,
  language = 'ar',
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [description, setDescription] = useState('');
  const [type, setType] = useState<'income' | 'expense' | 'transfer'>('expense');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState(currencies[0]?.code || 'SAR');
  const [walletId, setWalletId] = useState(wallets[0]?.id || '');
  const [destinationWalletId, setDestinationWalletId] = useState(wallets[1]?.id || '');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('monthly');
  const [startDate, setStartDate] = useState(formatLocalDateOnly(new Date()));

  if (!isOpen) return null;

  const isRTL = language === 'ar';
  const t = STRINGS[language] || STRINGS.ar;

  useBackNavigation(() => {
    if (isAdding) {
      setIsAdding(false);
      return true;
    }
    onClose();
    return true;
  }, isOpen, 15);

  const handleSubmitNew = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmt = parseArabicNumber(amount);
    if (!description || !amount || parsedAmt <= 0 || !walletId) return;

    NativeHaptics.notification('SUCCESS').catch(() => {});
    onAddRule({
      description,
      type,
      amount: parsedAmt,
      currency,
      walletId,
      destinationWalletId: type === 'transfer' ? destinationWalletId : undefined,
      categoryId: type === 'transfer' ? '' : categoryId,
      frequency,
      startDate,
      nextOccurrence: startDate,
      isActive: true,
    });

    setIsAdding(false);
    setDescription('');
    setAmount('');
  };

  const getFrequencyLabel = (freq: string) => {
    return t.frequencies[freq as keyof typeof t.frequencies] || freq;
  };

  const selectedWalletObj = wallets.find(w => w.id === walletId);
  const selectedWalletCurrencySymbol =
    currencies.find(c => c.code === selectedWalletObj?.currencyCode)?.symbol ||
    selectedWalletObj?.currencyCode ||
    '';

  const headerControls = (
    <div className="flex items-center justify-between gap-2 pt-1">
      <div className="text-xs text-[#8C98A6]">
        {t.totalRules} <span className="font-bold text-[#D9B978] font-numeric">{rules.length}</span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            NativeHaptics.impact('LIGHT').catch(() => {});
            onTriggerCatchup();
          }}
          className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold bg-[#1A212B] hover:bg-[#232C39] text-slate-200 border border-white/[0.08] transition-colors flex items-center gap-1.5"
          title={t.catchupTooltip}
        >
          <Clock size={14} />
          <span>{t.catchupBtn}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            NativeHaptics.impact('LIGHT').catch(() => {});
            setIsAdding(!isAdding);
          }}
          className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-black bg-[#D9B978] hover:bg-[#E5C98D] text-[#0A0D10] transition-colors flex items-center gap-1.5 shadow-sm"
        >
          <Plus size={14} />
          <span>{isAdding ? t.cancel : t.addRuleBtn}</span>
        </button>
      </div>
    </div>
  );

  const content = (
    <FormModalShell
      isOpen={isOpen}
      onClose={() => {
        if (isAdding) setIsAdding(false);
        else onClose();
      }}
      title={isAdding ? t.newRuleHeader : t.title}
      subtitle={
        isAdding
          ? language === 'ar'
            ? 'اضغط رجوع للعودة إلى قائمة القواعد'
            : 'Press back to return to rules list'
          : t.subtitle
      }
      icon={
        <div className="flex items-center gap-2">
          {isAdding && (
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="w-9 h-9 rounded-xl bg-[#1A212B] text-[#D9B978] hover:bg-[#232C39] active:scale-95 transition-all border border-[#D9B978]/25 flex items-center justify-center"
              aria-label={language === 'ar' ? 'الرجوع للقائمة' : 'Back to list'}
            >
              {isRTL ? <ArrowRight size={17} /> : <ArrowUpRight size={17} className="rotate-180" />}
            </button>
          )}
          <div className="w-9 h-9 rounded-xl bg-[#D9B978]/15 text-[#D9B978] border border-[#D9B978]/25 flex items-center justify-center">
            <Repeat size={19} />
          </div>
        </div>
      }
      headerExtra={headerControls}
      size="xl"
      zIndexClass="z-[99999]"
      language={language}
      footer={
        isAdding ? (
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="min-h-[46px] px-4 text-xs font-bold text-slate-300 hover:text-white rounded-2xl bg-[#1A212B] border border-white/[0.08] transition-colors"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              form="thari-recurring-form"
              className="flex-1 min-h-[46px] px-4 text-sm font-black bg-[#D9B978] hover:bg-[#E5C98D] text-[#0A0D10] rounded-2xl transition-colors shadow-md"
            >
              {t.saveRuleBtn}
            </button>
          </div>
        ) : undefined
      }
    >
      <div dir={isRTL ? 'rtl' : 'ltr'} className="space-y-4">
        {/* Add Form */}
        <AnimatePresence>
          {isAdding && (
            <motion.form
              id="thari-recurring-form"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleSubmitNew}
              className="bg-[#0B0F14] border border-[#D9B978]/25 p-4 rounded-2xl space-y-3.5 overflow-hidden"
            >
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setType('expense')}
                  className={`min-h-[42px] py-2 text-xs font-bold rounded-xl border transition-all ${
                    type === 'expense'
                      ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                      : 'bg-[#11161C] border-white/[0.08] text-slate-400'
                  }`}
                >
                  {t.expense}
                </button>
                <button
                  type="button"
                  onClick={() => setType('income')}
                  className={`min-h-[42px] py-2 text-xs font-bold rounded-xl border transition-all ${
                    type === 'income'
                      ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                      : 'bg-[#11161C] border-white/[0.08] text-slate-400'
                  }`}
                >
                  {t.income}
                </button>
                <button
                  type="button"
                  onClick={() => setType('transfer')}
                  className={`min-h-[42px] py-2 text-xs font-bold rounded-xl border transition-all ${
                    type === 'transfer'
                      ? 'bg-[#759BC8]/20 border-[#759BC8]/50 text-[#759BC8]'
                      : 'bg-[#11161C] border-white/[0.08] text-slate-400'
                  }`}
                >
                  {t.transfer}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#B8C1CC] block">{t.descriptionLabel}</label>
                  <input
                    type="text"
                    enterKeyHint="next"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={t.descriptionPlaceholder}
                    className="thari-input text-sm"
                    required
                  />
                </div>
                <NumericInput
                  label={t.amountLabel}
                  value={amount}
                  onChange={setAmount}
                  currencySymbol={selectedWalletCurrencySymbol}
                  placeholder="0.00"
                  required
                  variant="standard"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#B8C1CC] block">{t.frequencyLabel}</label>
                  <select
                    value={frequency}
                    onChange={(e: any) => setFrequency(e.target.value)}
                    className="thari-input text-sm"
                  >
                    <option value="daily">{t.frequencies.daily}</option>
                    <option value="weekly">{t.frequencies.weekly}</option>
                    <option value="monthly">{t.frequencies.monthly}</option>
                    <option value="yearly">{t.frequencies.yearly}</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#B8C1CC] block">
                    {type === 'transfer' ? t.sourceWalletLabel : t.walletLabel}
                  </label>
                  <select
                    value={walletId}
                    onChange={(e) => setWalletId(e.target.value)}
                    className="thari-input text-sm"
                  >
                    {wallets.map(w => (
                      <option key={w.id} value={w.id}>{w.name} ({w.currencyCode})</option>
                    ))}
                  </select>
                </div>

                {type === 'transfer' ? (
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#B8C1CC] block">{t.destWalletLabel}</label>
                    <select
                      value={destinationWalletId}
                      onChange={(e) => setDestinationWalletId(e.target.value)}
                      className="thari-input text-sm"
                    >
                      {wallets.filter(w => w.id !== walletId).map(w => (
                        <option key={w.id} value={w.id}>{w.name} ({w.currencyCode})</option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#B8C1CC] block">{t.categoryLabel}</label>
                    <select
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                      className="thari-input text-sm"
                    >
                      {categories.filter(c => c.type === (type === 'income' ? 'income' : 'expense')).map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </motion.form>
          )}
        </AnimatePresence>

          {/* Rules List */}
          {rules.length === 0 ? (
            <div className="text-center py-12 px-4 border border-dashed border-slate-800 rounded-2xl space-y-2">
              <Calendar className="mx-auto text-slate-600" size={36} />
              <div className="text-sm font-bold text-slate-400">{t.noRulesTitle}</div>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {t.noRulesDesc}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {rules.map((rule) => {
                const wallet = wallets.find(w => w.id === rule.walletId);
                const destWallet = rule.destinationWalletId ? wallets.find(w => w.id === rule.destinationWalletId) : null;
                const category = categories.find(c => c.id === rule.categoryId);

                return (
                  <div
                    key={rule.id}
                    className={`p-3.5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      rule.isActive
                        ? 'bg-slate-950/40 border-slate-800 hover:border-slate-700'
                        : 'bg-slate-950/20 border-slate-800/40 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2.5 rounded-xl shrink-0 ${
                        rule.type === 'income' 
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : rule.type === 'transfer'
                          ? 'bg-[#759BC8]/10 text-[#759BC8] border border-[#759BC8]/20'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}>
                        {rule.type === 'income' ? <ArrowDownLeft size={16} /> : rule.type === 'transfer' ? <ArrowLeftRight size={16} /> : <ArrowUpRight size={16} />}
                      </div>

                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white">{rule.description}</span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300">
                            {getFrequencyLabel(rule.frequency)}
                          </span>
                          {!rule.isActive && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-500">
                              {t.pausedBadge}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-2">
                          <span>{t.walletLabel}: {wallet?.name || t.unknownWallet}</span>
                          {destWallet && <span>→ {destWallet.name}</span>}
                          {category && <span>• {category.name}</span>}
                          <span>• {t.nextDate} {rule.nextOccurrence}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800/60">
                      <div className="text-left sm:text-right font-numeric font-bold text-sm text-white">
                        {formatFinancialNumber(rule.amount)} <span className="text-[10px] text-slate-400">{rule.currency}</span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            NativeHaptics.impact('LIGHT').catch(() => {});
                            onToggleActive(rule.id);
                          }}
                          className={`p-2 rounded-xl border transition-colors ${
                            rule.isActive
                              ? 'bg-amber-500/10 border-amber-500/20 text-amber-400 hover:bg-amber-500/20'
                              : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                          }`}
                          title={rule.isActive ? t.pauseTitle : t.activateTitle}
                        >
                          {rule.isActive ? <Pause size={14} /> : <Play size={14} />}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            NativeHaptics.impact('MEDIUM').catch(() => {});
                            onDeleteRule(rule.id);
                          }}
                          className="p-2 rounded-xl border border-slate-800 bg-slate-900 text-slate-400 hover:text-rose-400 hover:border-rose-500/30 transition-colors"
                          title={t.deleteTitle}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
      </div>
    </FormModalShell>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : content;
};

export default RecurringManagerModal;
