import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, LayoutDashboard, History, Settings as SettingsIcon, HandCoins, Sparkles, Wallet as WalletIcon, WifiOff, ChevronDown, RefreshCw, X, BarChart3, Globe, TrendingUp, Bell, FileDown } from 'lucide-react';
import { AppState, Wallet, Transaction, Category, Debt, DebtPayment, Account, RecurringRule, FinancialEventType, TransactionType, Subscription, ZakatPaymentRecord, AccountingViewMode } from './types';
import { INITIAL_CATEGORIES, DEFAULT_CURRENCIES, DEFAULT_EXCHANGE_RATES, convertCurrency } from './constants';
import { formatLocalDateOnly } from './utils/formatters';
import { safeAdd, safeSub } from './utils/mathPrecision';
import { saveSecureStateSync, loadSecureStateAsync, queueSecureStateSave, flushSecureStateSave, deobfuscateData } from './utils/secureStorage';
import { applyFavicon, isValidLogoDataUrl, saveCustomLogoToCache } from './utils/customLogo';
import { calculateConsolidatedPosition } from './services/balanceEngine';
import { processDueRecurringRules } from './services/recurringService';
import { isNativeCapacitorEnvironment } from './services/biometricService';
import { WidgetService } from './services/widgetService';
import { getTranslation, getLocalizedCurrency } from './utils/translations';
import { NativeKeyboard, NativeHaptics } from './services/nativeServices';
import { App as CapApp } from '@capacitor/app';
import { SplashScreen } from '@capacitor/splash-screen';
import { migrateStateReceipts, deleteReceiptFile } from './services/receiptStorage';
import { appLifecycleService } from './services/appLifecycleService';
import { backNavigationManager, useBackNavigation } from './utils/backNavigation';
import { computeSmartAlerts } from './utils/smartAlerts';
import ElegantDashboard from './components/ElegantDashboard';
import TransactionList from './components/TransactionList';
import Logo from './components/Logo';
import { DesktopSidebar } from './components/DesktopSidebar';
import { GlobalToast, ToastData, emitGlobalToast } from './components/GlobalToast';

// Lazy-loaded secondary screens & modals for instant mobile boot
const Analytics = React.lazy(() => import('./components/Analytics'));
const DebtManager = React.lazy(() => import('./components/DebtManager'));
const SubscriptionManager = React.lazy(() => import('./components/SubscriptionManager'));
const BudgetManager = React.lazy(() => import('./components/BudgetManager'));
const GoalTracker = React.lazy(() => import('./components/GoalTracker'));
const Settings = React.lazy(() => import('./components/Settings'));
const ZakatCalculator = React.lazy(() => import('./components/ZakatCalculator'));
const CashflowForecast = React.lazy(() => import('./components/CashflowForecast').then(m => ({ default: m.CashflowForecast })));
const TransactionForm = React.lazy(() => import('./components/TransactionForm'));
const ConfirmDeleteModal = React.lazy(() => import('./components/ConfirmDeleteModal').then(m => ({ default: m.ConfirmDeleteModal })));
const WelcomeScreen = React.lazy(() => import('./components/WelcomeScreen'));
const OnboardingGuideModal = React.lazy(() => import('./components/OnboardingGuideModal'));
const LockScreen = React.lazy(() => import('./components/LockScreen'));
const SmartAlertsDrawer = React.lazy(() => import('./components/SmartAlertsDrawer').then(m => ({ default: m.SmartAlertsDrawer })));
const AboutAndPrivacy = React.lazy(() => import('./components/AboutAndPrivacy').then(m => ({ default: m.AboutAndPrivacy })));
const ReportModal = React.lazy(() => import('./components/reports/ReportModal').then(m => ({ default: m.ReportModal })));
const TrashModal = React.lazy(() => import('./components/TrashModal').then(m => ({ default: m.TrashModal })));
const RecurringManagerModal = React.lazy(() => import('./components/RecurringManagerModal').then(m => ({ default: m.RecurringManagerModal })));
const ToolsHubModal = React.lazy(() => import('./components/ToolsHubModal').then(m => ({ default: m.ToolsHubModal })));
const CurrencySelectorModal = React.lazy(() => import('./components/CurrencySelectorModal'));
const CurrencyOnboardingModal = React.lazy(() => import('./components/CurrencyOnboardingModal').then(m => ({ default: m.CurrencyOnboardingModal })));
const WalletSelectorModal = React.lazy(() => import('./components/WalletSelectorModal'));

const STORAGE_KEY = 'thari_app_v4';

const DEFAULT_ACCOUNTS: Account[] = [
  {
    id: 'acc-main',
    name: 'الحساب الشخصي',
    type: 'personal',
    description: 'الحساب المالي الأساسي لإدارة المصاريف والدخل اليومي',
    status: 'active',
    createdAt: new Date().toISOString()
  }
];

const INITIAL_STATE: AppState = {
  accounts: DEFAULT_ACCOUNTS,
  activeAccountId: 'acc-main',
  userName: 'مستخدم ثري',
  userEmail: '',
  transactions: [],
  trashTransactions: [],
  recurringRules: [],
  subscriptions: [],
  categories: INITIAL_CATEGORIES,
  wallets: [
    { id: 'w-yer-1', name: 'الراتب', currencyCode: 'YER_SANAA', color: '#D9B978' },
    { id: 'w-sar-1', name: 'كاش سعودي', currencyCode: 'SAR', color: '#8EB9A7' }
  ],
  goals: [],
  debts: [],
  budgets: [],
  currency: DEFAULT_CURRENCIES[0], // Default to SAR
  currencies: DEFAULT_CURRENCIES,
  exchangeRates: DEFAULT_EXCHANGE_RATES,
  auditLogs: [],
  isDarkMode: true,
  pin: null,
  isLocked: false,
  isBiometricEnabled: false,
  requireBiometricOnOpen: true,
  isTravelMode: false,
  showSeparateCurrencies: false,
  hasAcceptedTerms: false,
  hasSeenWalkthrough: false,
  autoLockTime: 'instant',
  autoBackupFrequency: 'daily',
  lastAutoBackupTime: '',
  syncStatus: 'LOCAL_ONLY',
  language: 'ar',
  accountingViewMode: 'strict_accounting',
  customLogo: null,
};

function normalizeStoredState(parsed: any): AppState {
  if (!parsed || typeof parsed !== 'object') {
    return INITIAL_STATE;
  }

  let activeCurrency = parsed.currency;
  if (typeof activeCurrency === 'string') {
    activeCurrency = DEFAULT_CURRENCIES.find(c => c.code === activeCurrency) || DEFAULT_CURRENCIES[0];
  } else if (!activeCurrency || !activeCurrency.code) {
    activeCurrency = DEFAULT_CURRENCIES[0];
  }

  const rawCurrencies = (parsed.currencies && Array.isArray(parsed.currencies) && parsed.currencies.length > 0)
    ? parsed.currencies
    : DEFAULT_CURRENCIES;

  const defaultCodes = new Set(DEFAULT_CURRENCIES.map(c => c.code));
  const currencies = [
    ...DEFAULT_CURRENCIES,
    ...rawCurrencies.filter((c: any) => c && c.code && !defaultCodes.has(c.code))
  ];

  const categories = (parsed.categories && Array.isArray(parsed.categories) && parsed.categories.length > 0)
    ? parsed.categories
    : INITIAL_CATEGORIES;

  const wallets = (parsed.wallets && Array.isArray(parsed.wallets) && parsed.wallets.length > 0)
    ? parsed.wallets
    : INITIAL_STATE.wallets;

  const accounts = (parsed.accounts && Array.isArray(parsed.accounts) && parsed.accounts.length > 0)
    ? parsed.accounts
    : DEFAULT_ACCOUNTS;

  const exchangeRates = (parsed.exchangeRates && typeof parsed.exchangeRates === 'object')
    ? { ...DEFAULT_EXCHANGE_RATES, ...parsed.exchangeRates }
    : DEFAULT_EXCHANGE_RATES;

  const hasPin = !!parsed.pin && typeof parsed.pin === 'string' && parsed.pin.trim().length > 0;
  const isSecurityProtected = hasPin || (parsed.isBiometricEnabled === true && parsed.requireBiometricOnOpen === true);
  const shouldLockOnOpen = isSecurityProtected && parsed.autoLockTime !== 'never';

  return {
    ...INITIAL_STATE,
    ...parsed,
    accounts,
    activeAccountId: parsed.activeAccountId || accounts[0]?.id || 'acc-main',
    currency: activeCurrency,
    currencies,
    categories,
    wallets,
    transactions: Array.isArray(parsed.transactions)
      ? parsed.transactions
          .filter((t: any) => t && typeof t === 'object')
          .map((t: any) => ({
            ...t,
            amount: t.type === 'adjustment' ? Number(t.amount) || 0 : Math.abs(Number(t.amount) || 0),
            convertedAmountInWalletCurrency: t.convertedAmountInWalletCurrency !== undefined ? Math.abs(Number(t.convertedAmountInWalletCurrency) || 0) : undefined,
            destinationAmount: t.destinationAmount !== undefined ? Math.abs(Number(t.destinationAmount) || 0) : undefined,
          }))
          .filter((t: any) => t.type === 'adjustment' || t.amount > 0)
      : [],
    trashTransactions: Array.isArray(parsed.trashTransactions) ? parsed.trashTransactions : [],
    recurringRules: Array.isArray(parsed.recurringRules) ? parsed.recurringRules : [],
    subscriptions: Array.isArray(parsed.subscriptions) ? parsed.subscriptions : [],
    debts: Array.isArray(parsed.debts) ? parsed.debts : [],
    goals: Array.isArray(parsed.goals) ? parsed.goals : [],
    budgets: Array.isArray(parsed.budgets) ? parsed.budgets : [],
    auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
    exchangeRates,
    userEmail: parsed.userEmail || '',
    userName: parsed.userName || 'مستخدم ثري',
    accountingViewMode: parsed.accountingViewMode === 'cash_outflow' ? 'cash_outflow' : 'strict_accounting',
    customLogo: parsed.customLogo && isValidLogoDataUrl(parsed.customLogo.dataUrl)
      ? {
          dataUrl: parsed.customLogo.dataUrl,
          fit: parsed.customLogo.fit === 'cover' ? 'cover' : 'contain',
          updatedAt: typeof parsed.customLogo.updatedAt === 'string' ? parsed.customLogo.updatedAt : new Date().toISOString(),
        }
      : null,
    isLocked: shouldLockOnOpen,
  };
}

/**
 * Synchronous Fast-Boot Hydration:
 * Instantly recovers persisted state from synchronous storage in <1ms or recognizes
 * a first-time launch so the app renders immediately without any artificial splash delays.
 */
function getInitialFastState(): { state: AppState; isHydrated: boolean } {
  try {
    if (typeof localStorage !== 'undefined') {
      // 1. Check synchronous fast snapshot
      const syncGuard = localStorage.getItem(`${STORAGE_KEY}_sync_guard`);
      if (syncGuard) {
        const raw = deobfuscateData(syncGuard);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            return { state: normalizeStoredState(parsed), isHydrated: true };
          }
        }
      }

      // 2. Check direct local store
      const rawDirect = localStorage.getItem(STORAGE_KEY);
      if (rawDirect) {
        if (rawDirect.startsWith('{') || rawDirect.startsWith('[')) {
          const parsed = JSON.parse(rawDirect);
          if (parsed && typeof parsed === 'object') {
            return { state: normalizeStoredState(parsed), isHydrated: true };
          }
        } else if (rawDirect.startsWith('THR4_') || rawDirect.startsWith('RAW_')) {
          const deobf = deobfuscateData(rawDirect);
          if (deobf) {
            const parsed = JSON.parse(deobf);
            if (parsed && typeof parsed === 'object') {
              return { state: normalizeStoredState(parsed), isHydrated: true };
            }
          }
        }
      }

      // 3. Detect first-time launch: No Thari keys present in storage
      let hasAnyThariKey = false;
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k.startsWith('thari_') || k === STORAGE_KEY)) {
          hasAnyThariKey = true;
          break;
        }
      }

      if (!hasAnyThariKey) {
        // Confirmed first launch: render WelcomeScreen instantly!
        return { state: INITIAL_STATE, isHydrated: true };
      }
    }
  } catch (e) {
    console.warn('Fast state init fallback:', e);
  }
  return { state: INITIAL_STATE, isHydrated: false };
}

const App: React.FC = () => {
  const initialBoot = useMemo(() => getInitialFastState(), []);
  const [state, setState] = useState<AppState>(initialBoot.state);
  const [isHydrated, setIsHydrated] = useState(initialBoot.isHydrated);
  const isHydratedRef = useRef(initialBoot.isHydrated);
  const stateRevisionRef = useRef(0);
  const skipNextSaveStateRef = useRef<AppState | null>(null);

  useEffect(() => {
    stateRevisionRef.current += 1;
  }, [state]);

  useEffect(() => {
    // Hide Capacitor native splash immediately when app loads
    SplashScreen.hide().catch(() => {});
    let cancelled = false;
    let bgTimerId: number | null = null;

    const hydrateState = async () => {
      try {
        const parsed = await loadSecureStateAsync(STORAGE_KEY);
        if (cancelled) return;

        if (parsed && typeof parsed === 'object') {
          const normalized = normalizeStoredState(parsed);
          // Skip redundant immediate re-encryption write for freshly hydrated state
          skipNextSaveStateRef.current = normalized;
          setState(normalized);
          if (normalized.customLogo) {
            saveCustomLogoToCache(normalized.customLogo);
          } else {
            applyFavicon(null);
          }
          isHydratedRef.current = true;
          setIsHydrated(true);

          // Trigger walkthrough on first launch if not seen yet
          if (normalized.hasAcceptedTerms && !normalized.hasSeenWalkthrough) {
            try {
              if (!localStorage.getItem('thari_walkthrough_seen_v1')) {
                setShowWalkthroughModal(true);
              }
            } catch (e) {}
          }

          // Only schedule background receipt migration if legacy base64 receipts actually exist
          const hasLegacyReceipts =
            Array.isArray(parsed.transactions) &&
            parsed.transactions.some((tx: Transaction) => Boolean(tx.receipt?.dataUrl && !tx.receipt?.receiptPath));

          if (hasLegacyReceipts) {
            const initialRevision = stateRevisionRef.current;
            bgTimerId = window.setTimeout(async () => {
              try {
                const migrated = await migrateStateReceipts(parsed);
                if (!cancelled && migrated !== parsed) {
                  if (stateRevisionRef.current === initialRevision) {
                    setState(normalizeStoredState(migrated));
                  } else {
                    setState(currentState => {
                      let hasMergeChanges = false;
                      const migTxs = Array.isArray(migrated?.transactions) ? migrated.transactions : [];
                      const migMap = new Map<string, Transaction>();
                      for (const mt of migTxs) migMap.set(mt.id, mt);
                      const updatedTransactions = currentState.transactions.map(currTx => {
                        const migTx = migMap.get(currTx.id);
                        if (migTx && migTx.receipt && migTx.receipt.receiptPath && !currTx.receipt?.receiptPath) {
                          hasMergeChanges = true;
                          return { ...currTx, receipt: migTx.receipt };
                        }
                        return currTx;
                      });
                      if (hasMergeChanges) {
                        return { ...currentState, transactions: updatedTransactions };
                      }
                      return currentState;
                    });
                  }
                }
              } catch (bgErr) {
                console.warn('Background migration warning:', bgErr);
              }
            }, 900);
          }
        } else {
          isHydratedRef.current = true;
          setIsHydrated(true);
        }
      } catch (error) {
        console.warn('App hydrate error:', error);
        if (!cancelled) {
          isHydratedRef.current = true;
          setIsHydrated(true);
        }
      }
    };

    void hydrateState();
    return () => {
      cancelled = true;
      if (bgTimerId !== null) window.clearTimeout(bgTimerId);
    };
  }, []);

  type TabType = 'dashboard' | 'forecast' | 'budgets' | 'debts' | 'reports' | 'transactions' | 'chat' | 'subscriptions' | 'settings' | 'goals' | 'zakat';
  const [activeTab, setActiveTabState] = useState<TabType>('dashboard');
  const [debtFilter, setDebtFilter] = useState<'all' | 'to_me' | 'on_me' | 'active' | 'settled' | 'overdue'>('all');
  const [tabHistory, setTabHistory] = useState<TabType[]>(['dashboard']);
  const tabHistoryRef = useRef<TabType[]>(['dashboard']);
  useEffect(() => {
    tabHistoryRef.current = tabHistory;
  }, [tabHistory]);

  const setActiveTab = useCallback((targetTab: TabType) => {
    setActiveTabState(targetTab);
    setTabHistory((prev) => {
      if (prev[prev.length - 1] === targetTab) return prev;
      const next = [...prev, targetTab];
      tabHistoryRef.current = next;
      return next;
    });
  }, []);

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [transactionToDelete, setTransactionToDelete] = useState<Transaction | null>(null);
  const lastDeletedTransactionRef = useRef<Transaction | null>(null);
  const [showPrivacyPolicy, setShowPrivacyPolicy] = useState(false);
  const [showWalkthroughModal, setShowWalkthroughModal] = useState<boolean>(false);
  const [showReportModal, setShowReportModal] = useState<boolean>(false);
  const [showTrashModal, setShowTrashModal] = useState<boolean>(false);
  const [showRecurringModal, setShowRecurringModal] = useState<boolean>(false);
  const [showToolsHub, setShowToolsHub] = useState<boolean>(false);
  const [showCurrencySelector, setShowCurrencySelector] = useState<boolean>(false);
  const [showCurrencyOnboarding, setShowCurrencyOnboarding] = useState<boolean>(false);
  const [showWalletSelector, setShowWalletSelector] = useState<boolean>(false);
  const [showSmartAlertsDrawer, setShowSmartAlertsDrawer] = useState<boolean>(false);
  const [dismissedAlertIds, setDismissedAlertIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('thari_dismissed_alerts');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const handleDismissAlert = useCallback((alertId: string) => {
    setDismissedAlertIds(prev => {
      const next = [...prev, alertId];
      try {
        localStorage.setItem('thari_dismissed_alerts', JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);
  
  // Wallet Filter State (null = All Wallets)
  const [selectedWalletId, setSelectedWalletId] = useState<string | null>(null);
  const [timePeriodFilter, setTimePeriodFilter] = useState<'all' | 'today' | 'week' | 'month'>('all');
  const [formDefaultType, setFormDefaultType] = useState<FinancialEventType | TransactionType | undefined>(undefined);
  const [formPrefillPerson, setFormPrefillPerson] = useState<string | undefined>(undefined);
  const [formPrefillDebtId, setFormPrefillDebtId] = useState<string | undefined>(undefined);
  const [formPrefillDebt, setFormPrefillDebt] = useState<Debt | null>(null);
  const [transactionsSubView, setTransactionsSubView] = useState<'list' | 'analytics'>('list');

  const showToast = useCallback((message: string, type: 'success' | 'info' | 'error' = 'info', action?: { label: string; onClick: () => void }) => {
    emitGlobalToast({
      id: `toast_${Date.now()}_${Math.random()}`,
      message,
      type,
      action,
    });
  }, []);

  // Check if Currency Portfolio has been configured
  useEffect(() => {
    try {
      const configured = localStorage.getItem('thari_currency_portfolio_configured');
      if (!configured) {
        setShowCurrencyOnboarding(true);
      }
    } catch {}
  }, []);

  // Sync Document Direction & Language
  useEffect(() => {
    const lang = state.language || 'ar';
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [state.language]);

  const activeLanguage = state.language || 'ar';
  const t = getTranslation(activeLanguage);

  const localizedCurrency = useMemo(() => {
    const loc = getLocalizedCurrency(
      state.currency?.code || 'SAR',
      state.currency?.name,
      state.currency?.symbol,
      activeLanguage
    );
    return {
      ...state.currency,
      name: loc.name,
      symbol: loc.symbol,
    };
  }, [state.currency, activeLanguage]);

  const localizedCurrencies = useMemo(() => {
    return (state.currencies || DEFAULT_CURRENCIES).map(c => {
      const loc = getLocalizedCurrency(c.code, c.name, c.symbol, activeLanguage);
      return {
        ...c,
        name: loc.name,
        symbol: loc.symbol,
      };
    });
  }, [state.currencies, activeLanguage]);

  // PWA states
  const [isUpdateAvailable, setIsUpdateAvailable] = useState(false);
  const [swRegistration, setSwRegistration] = useState<ServiceWorkerRegistration | null>(null);
  const [installPrompt, setInstallPrompt] = useState<any>(null);

  const backgroundedAtRef = useRef<number | null>(null);
  const justUnlockedRef = useRef<number>(0);



  // Check and process due recurring transactions on initial mount
  useEffect(() => {
    setState(prev => {
      if (!prev.recurringRules || prev.recurringRules.length === 0) return prev;
      const { newTransactions, updatedRules } = processDueRecurringRules(
        prev.recurringRules,
        prev.transactions
      );
      if (newTransactions.length === 0) return prev;
      return {
        ...prev,
        transactions: [...newTransactions, ...prev.transactions],
        recurringRules: updatedRules,
      };
    });
  }, []);

  useEffect(() => {
    const handleUpdate = (e: Event) => {
      console.log("Thari App: PWA update detected on client!");
      setIsUpdateAvailable(true);
      if (e instanceof CustomEvent && e.detail) {
        setSwRegistration(e.detail);
      }
    };
    const handleInstallPrompt = (e: any) => {
      e.preventDefault();
      setInstallPrompt(e);
    };

    window.dispatchEvent(new CustomEvent('pwa-check-status'));

    window.addEventListener('pwa-update-available', handleUpdate);
    window.addEventListener('beforeinstallprompt', handleInstallPrompt);

    return () => {
      window.removeEventListener('pwa-update-available', handleUpdate);
      window.removeEventListener('beforeinstallprompt', handleInstallPrompt);
    };
  }, []);

  // Unified Viewport, Safe Keyboard & Native Keyboard Controller
  const isKeyboardOpenRef = useRef(false);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  useEffect(() => {
    const subs: any[] = [];
    let rafId = 0;
    let focusOutTimer = 0;
    let scrollTimers: number[] = [];
    let lastVvHeight = -1;
    let lastVvTop = -1;
    let lastActive = -1;
    let nativeKeyboardHeight = 0;
    let fullViewportHeight = Math.max(window.innerHeight || 0, Math.round(window.visualViewport?.height || 0));

    const clearScrollTimers = () => {
      scrollTimers.forEach((id) => window.clearTimeout(id));
      scrollTimers = [];
    };

    const emitKeyboardState = (open: boolean, height: number) => {
      if (isKeyboardOpenRef.current !== open) {
        isKeyboardOpenRef.current = open;
        setIsKeyboardVisible(open);
      }
      window.dispatchEvent(new CustomEvent('thari-keyboard-state', { detail: { open, height } }));
    };

    const findScrollParent = (el: HTMLElement): HTMLElement | null => {
      let node: HTMLElement | null = el.parentElement;
      while (node && node !== document.body) {
        const attr = node.getAttribute('data-modal-scroller');
        if (attr === 'true') return node;
        const style = window.getComputedStyle(node);
        const oy = style.overflowY;
        if ((oy === 'auto' || oy === 'scroll') && node.scrollHeight > node.clientHeight + 2) {
          return node;
        }
        node = node.parentElement;
      }
      return null;
    };

    const ensureFocusedFieldVisible = (targetEl?: HTMLElement | null) => {
      const el = (targetEl || document.activeElement) as HTMLElement | null;
      if (!el) return;
      const tag = el.tagName?.toLowerCase();
      if (tag !== 'input' && tag !== 'textarea' && tag !== 'select') return;
      if (tag === 'input') {
        const inputType = (el as HTMLInputElement).type;
        if (inputType === 'checkbox' || inputType === 'radio' || inputType === 'file') return;
      }

      const scrollIntoVisibleArea = () => {
        if (document.activeElement !== el) return;
        // Keep root page anchored at 0 when a modal is open so iOS WKWebView never drifts fixed sheets
        if (document.querySelector('.thari-modal-backdrop') && (window.scrollY > 0 || document.documentElement.scrollTop > 0)) {
          window.scrollTo(0, 0);
        }

        const vvTop = window.visualViewport?.offsetTop || 0;
        const currentVv = window.visualViewport?.height || window.innerHeight;
        const osAlreadyResized = currentVv < fullViewportHeight - 80 || window.innerHeight < fullViewportHeight - 80;
        const visibleHeight = osAlreadyResized
          ? currentVv
          : (nativeKeyboardHeight > 0 ? Math.max(240, fullViewportHeight - nativeKeyboardHeight) : currentVv);
        const vvBottom = vvTop + visibleHeight;

        const scroller = findScrollParent(el);
        const elRect = el.getBoundingClientRect();

        if (scroller) {
          const sRect = scroller.getBoundingClientRect();
          const safeTop = Math.max(sRect.top, vvTop) + 12;
          const safeBottom = Math.min(sRect.bottom, vvBottom) - 18;
          if (elRect.bottom > safeBottom) {
            scroller.scrollBy({ top: elRect.bottom - safeBottom + 14, behavior: 'smooth' });
          } else if (elRect.top < safeTop) {
            scroller.scrollBy({ top: elRect.top - safeTop - 12, behavior: 'smooth' });
          }
        } else {
          const safeBottom = vvBottom - 36;
          if (elRect.bottom > safeBottom || elRect.top < vvTop + 60) {
            try {
              el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
            } catch {
              el.scrollIntoView(false);
            }
          }
        }
      };

      clearScrollTimers();
      scrollTimers.push(window.setTimeout(scrollIntoVisibleArea, 60));
      scrollTimers.push(window.setTimeout(scrollIntoVisibleArea, 200));
      scrollTimers.push(window.setTimeout(scrollIntoVisibleArea, 400));
    };

    const setViewportCssVars = (vvHeight: number, vvOffsetTop: number, active: boolean) => {
      const safeVv = Math.max(240, Math.round(vvHeight));
      const safeTop = Math.max(0, Math.round(vvOffsetTop));
      const activeNum = active ? 1 : 0;

      if (safeVv !== lastVvHeight) {
        lastVvHeight = safeVv;
        document.documentElement.style.setProperty('--visual-viewport-height', `${safeVv}px`);
      }
      if (safeTop !== lastVvTop) {
        lastVvTop = safeTop;
        document.documentElement.style.setProperty('--vv-offset-top', `${safeTop}px`);
      }
      if (activeNum !== lastActive) {
        lastActive = activeNum;
        document.documentElement.style.setProperty('--keyboard-active', String(activeNum));
        document.documentElement.style.setProperty('--keyboard-inset', '0px');
      }
    };

    const getEstimatedVisibleHeight = (kbHeight: number): { height: number; offsetTop: number } => {
      const offsetTop = window.visualViewport ? Math.max(0, window.visualViewport.offsetTop) : 0;
      const currentVv = window.visualViewport?.height || window.innerHeight;
      const osResized = currentVv < fullViewportHeight - 80 || window.innerHeight < fullViewportHeight - 80;
      if (osResized) {
        return { height: currentVv, offsetTop };
      }
      if (kbHeight > 0) {
        return { height: Math.max(240, fullViewportHeight - kbHeight), offsetTop };
      }
      return { height: currentVv, offsetTop };
    };

    if (NativeKeyboard.isAvailable()) {
      NativeKeyboard.setStyle('DARK').catch(() => {});
      NativeKeyboard.setResizeMode('body').catch(() => {});
      // Keep iOS accessory bar visible so users always have a Done button on numeric/decimal keypads
      NativeKeyboard.setAccessoryBarVisible(true).catch(() => {});

      NativeKeyboard.addListener('keyboardWillShow', (info) => {
        const kh = info?.keyboardHeight || 280;
        nativeKeyboardHeight = kh;
        const { height, offsetTop } = getEstimatedVisibleHeight(kh);
        setViewportCssVars(height, offsetTop, true);
        emitKeyboardState(true, kh);
        ensureFocusedFieldVisible();
      }).then(s => { subs.push(s); }).catch(() => {});

      NativeKeyboard.addListener('keyboardDidShow', (info) => {
        const kh = info?.keyboardHeight || nativeKeyboardHeight || 280;
        nativeKeyboardHeight = kh;
        const { height, offsetTop } = getEstimatedVisibleHeight(kh);
        setViewportCssVars(height, offsetTop, true);
        emitKeyboardState(true, kh);
        ensureFocusedFieldVisible();
      }).then(s => { subs.push(s); }).catch(() => {});

      NativeKeyboard.addListener('keyboardWillHide', () => {
        nativeKeyboardHeight = 0;
        const vvHeight = window.visualViewport?.height || window.innerHeight;
        setViewportCssVars(vvHeight, 0, false);
        emitKeyboardState(false, 0);
      }).then(s => { subs.push(s); }).catch(() => {});

      NativeKeyboard.addListener('keyboardDidHide', () => {
        nativeKeyboardHeight = 0;
        const vvHeight = window.visualViewport?.height || window.innerHeight;
        fullViewportHeight = Math.max(fullViewportHeight, window.innerHeight, vvHeight);
        setViewportCssVars(vvHeight, 0, false);
        emitKeyboardState(false, 0);
      }).then(s => { subs.push(s); }).catch(() => {});
    }

    const applyViewportMetrics = () => {
      rafId = 0;
      if (window.visualViewport) {
        const vvHeight = Math.round(window.visualViewport.height);
        const offsetTop = Math.max(0, Math.round(window.visualViewport.offsetTop || 0));
        const diffFromFull = Math.max(0, Math.round(fullViewportHeight - vvHeight - offsetTop));
        const diffFromInner = Math.max(0, Math.round(window.innerHeight - vvHeight - offsetTop));
        const active = diffFromFull > 110 || diffFromInner > 110 || nativeKeyboardHeight > 0;

        if (!active) {
          fullViewportHeight = Math.max(fullViewportHeight, window.innerHeight, vvHeight);
        }

        const effective = getEstimatedVisibleHeight(active ? nativeKeyboardHeight : 0);
        setViewportCssVars(effective.height, effective.offsetTop, active);
        emitKeyboardState(active, active ? (nativeKeyboardHeight || diffFromInner || diffFromFull) : 0);
        if (active) {
          ensureFocusedFieldVisible();
        }
      } else {
        if (nativeKeyboardHeight === 0) {
          fullViewportHeight = Math.max(fullViewportHeight, window.innerHeight);
        }
        setViewportCssVars(window.innerHeight, 0, nativeKeyboardHeight > 0);
      }
    };

    const scheduleViewportUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyViewportMetrics);
      }
    };

    applyViewportMetrics();
    window.addEventListener('resize', scheduleViewportUpdate, { passive: true });
    window.visualViewport?.addEventListener('resize', scheduleViewportUpdate, { passive: true });
    window.visualViewport?.addEventListener('scroll', scheduleViewportUpdate, { passive: true });

    const isTouchDevice = typeof window !== 'undefined' && (
      isNativeCapacitorEnvironment() ||
      window.matchMedia?.('(pointer: coarse)').matches
    );

    const handleFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') {
        if (isTouchDevice) {
          window.clearTimeout(focusOutTimer);
          emitKeyboardState(true, nativeKeyboardHeight);
        }
        ensureFocusedFieldVisible(target);
      }
    };

    const handleFocusOut = () => {
      if (!isTouchDevice) return;
      window.clearTimeout(focusOutTimer);
      focusOutTimer = window.setTimeout(() => {
        const activeTag = document.activeElement?.tagName?.toLowerCase();
        if (activeTag !== 'input' && activeTag !== 'textarea' && activeTag !== 'select') {
          nativeKeyboardHeight = 0;
          const vvHeight = window.visualViewport?.height || window.innerHeight;
          setViewportCssVars(vvHeight, 0, false);
          emitKeyboardState(false, 0);
        }
      }, 160);
    };

    window.addEventListener('focusin', handleFocusIn, { passive: true });
    if (isTouchDevice) {
      window.addEventListener('focusout', handleFocusOut, { passive: true });
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.clearTimeout(focusOutTimer);
      clearScrollTimers();
      subs.forEach(s => {
        if (s?.remove) s.remove();
      });
      window.removeEventListener('resize', scheduleViewportUpdate);
      window.visualViewport?.removeEventListener('resize', scheduleViewportUpdate);
      window.visualViewport?.removeEventListener('scroll', scheduleViewportUpdate);
      window.removeEventListener('focusin', handleFocusIn);
      if (isTouchDevice) {
        window.removeEventListener('focusout', handleFocusOut);
      }
    };
  }, []);

  const isAnyModalActive = Boolean(
    transactionToDelete ||
    showPrivacyPolicy ||
    showWalkthroughModal ||
    showTrashModal ||
    showToolsHub ||
    showCurrencySelector ||
    showWalletSelector ||
    showReportModal ||
    showRecurringModal ||
    showSmartAlertsDrawer ||
    showCurrencyOnboarding ||
    showAddForm
  );

  // Register top-level modals in centralized back navigation stack with priority 5
  useBackNavigation(() => {
    if (transactionToDelete) {
      setTransactionToDelete(null);
      return true;
    }
    if (showSmartAlertsDrawer) {
      setShowSmartAlertsDrawer(false);
      return true;
    }
    if (showPrivacyPolicy) {
      setShowPrivacyPolicy(false);
      return true;
    }
    if (showWalkthroughModal) {
      setShowWalkthroughModal(false);
      setState(p => ({ ...p, hasSeenWalkthrough: true }));
      return true;
    }
    if (showTrashModal) {
      setShowTrashModal(false);
      return true;
    }
    if (showToolsHub) {
      setShowToolsHub(false);
      return true;
    }
    if (showCurrencyOnboarding) {
      try { localStorage.setItem('thari_currency_portfolio_configured', 'true'); } catch {}
      setShowCurrencyOnboarding(false);
      return true;
    }
    if (showCurrencySelector) {
      setShowCurrencySelector(false);
      return true;
    }
    if (showWalletSelector) {
      setShowWalletSelector(false);
      return true;
    }
    if (showReportModal) {
      setShowReportModal(false);
      return true;
    }
    if (showRecurringModal) {
      setShowRecurringModal(false);
      return true;
    }
    if (showAddForm) {
      setShowAddForm(false);
      setEditingTransaction(null);
      setFormDefaultType(undefined);
      return true;
    }
    return false;
  }, isAnyModalActive, 5);

  // Tab back navigation: step back ONE level in history stack (priority 2)
  useBackNavigation(() => {
    if (tabHistoryRef.current.length > 1) {
      const newHistory = tabHistoryRef.current.slice(0, -1);
      const prevTab = newHistory[newHistory.length - 1];
      tabHistoryRef.current = newHistory;
      setTabHistory(newHistory);
      setActiveTabState(prevTab);
      return true;
    }
    if (activeTab !== 'dashboard') {
      setActiveTabState('dashboard');
      tabHistoryRef.current = ['dashboard'];
      setTabHistory(['dashboard']);
      return true;
    }
    return false;
  }, tabHistory.length > 1 || activeTab !== 'dashboard', 2);

  useEffect(() => {
    let cancelled = false;
    let backButtonListener: any = null;
    if (isNativeCapacitorEnvironment()) {
      CapApp.addListener('backButton', () => {
        // 1. If Keyboard open -> close keyboard only
        if (isKeyboardOpenRef.current || (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName))) {
          if (NativeKeyboard.isAvailable()) {
            NativeKeyboard.hide().catch(() => {});
          }
          if (document.activeElement instanceof HTMLElement) {
            document.activeElement.blur();
          }
          isKeyboardOpenRef.current = false;
          return;
        }

        // 2. Delegate to prioritized Back Navigation Manager (handles modals, sub-sections, and tab history step-by-step)
        const wasHandled = backNavigationManager.handleBack();
        if (wasHandled) {
          return;
        }

        // 3. If at root Dashboard with no history & no overlay -> allow app exit
        CapApp.exitApp();
      }).then(l => {
        if (cancelled) {
          l?.remove?.();
        } else {
          backButtonListener = l;
        }
      }).catch(() => {});
    }
    return () => {
      cancelled = true;
      if (backButtonListener && backButtonListener.remove) {
        backButtonListener.remove();
      }
    };
  }, []);

  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Single Save Pipeline with 400ms debounce, generation counter, and coalescing
  // Skip redundant immediate write on the initial hydration tick before any user mutation.
  const hasSkippedInitialSaveRef = useRef(false);
  useEffect(() => {
    if (!isHydrated) return;
    if (!hasSkippedInitialSaveRef.current) {
      hasSkippedInitialSaveRef.current = true;
      return;
    }
    if (skipNextSaveStateRef.current === state) {
      skipNextSaveStateRef.current = null;
      return;
    }
    queueSecureStateSave(STORAGE_KEY, state);
  }, [state, isHydrated]);

  // Flush state immediately on page unload / pagehide using sync recovery snapshot + async flush
  useEffect(() => {
    const handleImmediateFlush = () => {
      if (isHydratedRef.current && stateRef.current) {
        saveSecureStateSync(STORAGE_KEY, stateRef.current);
        void flushSecureStateSave(STORAGE_KEY);
      }
    };

    window.addEventListener('beforeunload', handleImmediateFlush);
    window.addEventListener('pagehide', handleImmediateFlush);

    return () => {
      window.removeEventListener('beforeunload', handleImmediateFlush);
      window.removeEventListener('pagehide', handleImmediateFlush);
    };
  }, []);

  // Unified App Lifecycle via appLifecycleService
  useEffect(() => {
    appLifecycleService.init();

    const unsubscribe = appLifecycleService.addListener((event) => {
      if (event === 'APP_BACKGROUND') {
        const now = Date.now();
        backgroundedAtRef.current = now;
        try {
          sessionStorage.setItem('thari_bg_ts', now.toString());
        } catch (e) {}

        if (stateRef.current) {
          saveSecureStateSync(STORAGE_KEY, stateRef.current);
          void flushSecureStateSave(STORAGE_KEY);
        }

        const currentState = stateRef.current;
        const isSecurityConfigured = !!currentState.pin || currentState.isBiometricEnabled === true;
        if (isSecurityConfigured && (!currentState.autoLockTime || currentState.autoLockTime === 'instant')) {
          setState(p => ({ ...p, isLocked: true }));
        }
      } else if (event === 'APP_FOREGROUND') {
        if (Date.now() < justUnlockedRef.current) {
          backgroundedAtRef.current = null;
          try { sessionStorage.removeItem('thari_bg_ts'); } catch (e) {}
          return;
        }
        let bgTime = backgroundedAtRef.current;
        if (!bgTime) {
          try {
            const stored = sessionStorage.getItem('thari_bg_ts');
            if (stored) bgTime = parseInt(stored, 10);
          } catch (e) {}
        }

        const currentState = stateRef.current;
        const isSecurityConfigured = !!currentState.pin || currentState.isBiometricEnabled === true;
        if (isSecurityConfigured && currentState.autoLockTime && currentState.autoLockTime !== 'never') {
          if (bgTime && currentState.autoLockTime !== 'instant') {
            const elapsedMs = Date.now() - bgTime;
            const thresholdMs = currentState.autoLockTime === '1min' ? 60000 : 300000;
            if (elapsedMs >= thresholdMs) {
              setState(p => ({ ...p, isLocked: true }));
            }
          } else if (!currentState.autoLockTime || currentState.autoLockTime === 'instant') {
            const bgDuration = bgTime ? Date.now() - bgTime : 0;
            if (!bgTime || bgDuration >= 1000) {
              setState(p => ({ ...p, isLocked: true }));
            }
          }
        }
        backgroundedAtRef.current = null;
        try { sessionStorage.removeItem('thari_bg_ts'); } catch (e) {}
      } else if (event === 'QUICK_ACTION') {
        setShowAddForm(true);
        setEditingTransaction(null);
        setFormDefaultType('expense');
        try {
          window.history.replaceState({}, '', window.location.pathname);
        } catch (e) {}
      }
    });

    return () => {
      unsubscribe();
      appLifecycleService.destroy();
    };
  }, []);

  // Deferred Automated Periodic / On-Open Snapshot Backup Runner (never blocks initial launch)
  useEffect(() => {
    if (!isHydrated) return;
    const freq = state.autoBackupFrequency || 'daily';
    if (freq === 'disabled') return;

    const now = Date.now();
    const lastBackupIso = state.lastAutoBackupTime;
    const lastTime = lastBackupIso ? new Date(lastBackupIso).getTime() : 0;
    const elapsedMs = now - lastTime;

    let shouldBackup = false;
    if (freq === 'on_open') {
      shouldBackup = elapsedMs > 60000;
    } else if (freq === 'daily') {
      shouldBackup = elapsedMs > 86400000; // 24 hours
    } else if (freq === 'weekly') {
      shouldBackup = elapsedMs > 7 * 86400000; // 7 days
    }

    if (!shouldBackup) return;

    const runBackup = () => {
      try {
        const current = stateRef.current;
        const serialized = JSON.stringify(current);
        // Protect localStorage quota on large accounts
        if (serialized.length > 450_000) return;

        const timestampIso = new Date().toISOString();
        const snapshotItem = {
          id: `auto_${Date.now()}`,
          timestamp: timestampIso,
          dateFormatted: new Date().toLocaleDateString('ar-SA') + ' ' + new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }),
          transactionsCount: current.transactions.length,
          walletsCount: current.wallets.length,
          debtsCount: current.debts.length,
          data: serialized
        };

        const savedHistory = localStorage.getItem('thari_auto_backup_history');
        let history = savedHistory ? JSON.parse(savedHistory) : [];
        history = [snapshotItem, ...history.filter((h: any) => h.id !== snapshotItem.id)].slice(0, 3);
        localStorage.setItem('thari_auto_backup_history', JSON.stringify(history));

        setState(prev => ({
          ...prev,
          lastAutoBackupTime: timestampIso
        }));
      } catch (e) {
        console.warn("Auto backup runner error:", e);
      }
    };

    const timerId = window.setTimeout(() => {
      const ric = (window as any).requestIdleCallback;
      if (typeof ric === 'function') {
        ric(runBackup, { timeout: 2000 });
      } else {
        runBackup();
      }
    }, 3000);

    return () => window.clearTimeout(timerId);
  }, [isHydrated, state.autoBackupFrequency]);

  // --- Smart In-App User Inactivity Auto-Lock Watchdog ---
  useEffect(() => {
    const isSecurityConfigured = !!state.pin || state.isBiometricEnabled === true;
    const lockSetting = state.autoLockTime;

    if (!isSecurityConfigured || !lockSetting || lockSetting === 'never' || state.isLocked) {
      return;
    }

    const timeoutMap: Record<string, number> = {
      instant: 30000, // 30s idle if instant, plus window blur locks immediately
      '1min': 60000,
      '3min': 180000,
      '5min': 300000,
    };
    const idleTimeoutMs = timeoutMap[lockSetting] || 300000;

    let lastActivityTime = Date.now();

    const handleUserInteraction = () => {
      lastActivityTime = Date.now();
    };

    const activityEvents = ['pointerdown', 'keydown', 'touchstart', 'scroll'];
    activityEvents.forEach(evt => {
      window.addEventListener(evt, handleUserInteraction, { passive: true });
    });

    const handleWindowBlur = () => {
      if (lockSetting === 'instant' && Date.now() > justUnlockedRef.current + 2000) {
        setState(p => {
          if (!p.isLocked) return { ...p, isLocked: true };
          return p;
        });
      }
    };
    window.addEventListener('blur', handleWindowBlur);

    const intervalId = setInterval(() => {
      if (Date.now() < justUnlockedRef.current + 2000) {
        lastActivityTime = Date.now();
        return;
      }
      const idleDuration = Date.now() - lastActivityTime;
      if (idleDuration >= idleTimeoutMs) {
        setState(p => {
          if (!p.isLocked) return { ...p, isLocked: true };
          return p;
        });
      }
    }, 5000);

    return () => {
      activityEvents.forEach(evt => {
        window.removeEventListener(evt, handleUserInteraction);
      });
      window.removeEventListener('blur', handleWindowBlur);
      clearInterval(intervalId);
    };
  }, [state.pin, state.isBiometricEnabled, state.autoLockTime, state.isLocked]);

  // --- Filtering Logic ---
  
  // 1. Get Transactions based on Selected Wallet & Time Period
  const filteredTransactions = useMemo(() => {
      let list = state.transactions;
      if (selectedWalletId) {
          list = list.filter(t => t.walletId === selectedWalletId || t.destinationWalletId === selectedWalletId);
      }
      if (timePeriodFilter !== 'all') {
          const todayStr = formatLocalDateOnly(new Date());
          if (timePeriodFilter === 'today') {
              list = list.filter(t => t.date === todayStr);
          } else if (timePeriodFilter === 'week') {
              const sevenDaysAgo = new Date();
              sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
              const limitStr = formatLocalDateOnly(sevenDaysAgo);
              list = list.filter(t => t.date >= limitStr);
          } else if (timePeriodFilter === 'month') {
              const monthStr = todayStr.substring(0, 7);
              list = list.filter(t => t.date.startsWith(monthStr));
          }
      }
      return list;
  }, [state.transactions, selectedWalletId, timePeriodFilter]);

  // 2. Calculate Totals and Multi-Currency Breakdown via Balance Engine
  // Lifetime transactions ensure accurate cumulative Wallet Balances & Net Worth,
  // while filteredTransactions determine period Inflows (Income) and Outflows (Expenses).
  const totals = useMemo(() => {
    return calculateConsolidatedPosition(
      filteredTransactions,
      state.wallets,
      state.currency.code,
      state.exchangeRates,
      selectedWalletId,
      null,
      state.transactions,
      state.debts,
      state.isTravelMode || state.showSeparateCurrencies,
      state.showSeparateCurrencies,
      state.accountingViewMode || 'strict_accounting'
    );
  }, [filteredTransactions, state.transactions, state.wallets, state.currency.code, state.exchangeRates, selectedWalletId, state.debts, state.isTravelMode, state.showSeparateCurrencies, state.accountingViewMode]);

  // Global total liquidity across all wallets (for selectors and modals)
  const allWalletsLiquidityInBase = useMemo(() => {
    return (state.wallets || []).reduce((sum, w) => {
      const summary = totals.walletSummaries[w.id];
      const bal = summary ? summary.currentBalance : (Number(w.openingBalance) || 0);
      return safeAdd(sum, convertCurrency(bal, w.currencyCode, state.currency.code, state.exchangeRates));
    }, 0);
  }, [state.wallets, totals.walletSummaries, state.currency.code, state.exchangeRates]);

  const activeSmartAlerts = useMemo(() => {
    return computeSmartAlerts(
      state.budgets || [],
      state.transactions || [],
      state.debts || [],
      state.wallets || [],
      state.categories || [],
      state.currency,
      state.exchangeRates,
      dismissedAlertIds,
      totals.walletSummaries
    );
  }, [
    state.budgets,
    state.transactions,
    state.debts,
    state.wallets,
    state.categories,
    state.currency,
    state.exchangeRates,
    dismissedAlertIds,
    totals.walletSummaries
  ]);

  // Synchronize with native home screen widgets (debounced so rapid edits don't spam storage)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      WidgetService.updateWidgetData({
        totalBalance: totals.netWorthInBase,
        availableBalance: totals.availableLiquidityInBase,
        currency: totals.activeCurrencyCode,
        currencySymbol: localizedCurrency.symbol || totals.activeCurrencyCode,
        lastUpdated: new Date().toLocaleTimeString(activeLanguage === 'ar' ? 'ar-SA' : 'en-US', { hour: '2-digit', minute: '2-digit' }),
        activeWalletsCount: state.wallets.filter(w => !w.status || w.status === 'active').length,
      });
    }, 400);
    return () => window.clearTimeout(timer);
  }, [totals.netWorthInBase, totals.availableLiquidityInBase, totals.activeCurrencyCode, state.wallets, localizedCurrency.symbol, activeLanguage]);

  // Specific calculation for current month's Cashflow (Income, Expense, Net)
  // Scoped to selected wallet's native currency if filtered, or base currency if all wallets
  const monthlyMetrics = useMemo(() => {
    const currentMonthPrefix = formatLocalDateOnly(new Date()).substring(0, 7); // YYYY-MM
    let income = 0;
    let expense = 0;

    const selectedWallet = selectedWalletId ? state.wallets.find(w => w.id === selectedWalletId) : null;
    const targetCurrency = selectedWallet ? selectedWallet.currencyCode : state.currency.code;

    state.transactions.forEach(t => {
      if (t.isDeleted || t.isFinancing || !t.date || !t.date.startsWith(currentMonthPrefix)) return;

      const amt = Number(t.amount) || 0;
      if (amt <= 0) return;

      if (selectedWalletId) {
        // Specific wallet filtered
        const isSource = t.walletId === selectedWalletId;
        const isDest = t.destinationWalletId === selectedWalletId;
        if (!isSource && !isDest) return;

        if (t.type === 'income' && isSource) {
          const txCurr = t.currency || targetCurrency;
          const inTarget = convertCurrency(amt, txCurr, targetCurrency, state.exchangeRates);
          income = safeAdd(income, inTarget);
        } else if ((t.type === 'expense' || t.type === 'transfer_to_goal') && isSource) {
          const txCurr = t.currency || targetCurrency;
          const inTarget = convertCurrency(amt, txCurr, targetCurrency, state.exchangeRates);
          expense = safeAdd(expense, inTarget);
        }
        // Internal transfers (type === 'transfer') are deliberately excluded from
        // income/expense in the wallet-filtered view as well. Moving money between
        // your own wallets is not P&L — this keeps the summary semantically
        // identical to the global view and the Core Ledger invariant
        // (Transfers never count as income or expense).
      } else {
        // All wallets (global metrics in base currency)
        const txCurr = t.currency || state.currency.code;
        const amtInBase = convertCurrency(amt, txCurr, state.currency.code, state.exchangeRates);

        if (t.type === 'income') {
          income = safeAdd(income, amtInBase);
        } else if (t.type === 'expense' || t.type === 'transfer_to_goal') {
          expense = safeAdd(expense, amtInBase);
        }
      }
    });

    return {
      monthlyIncome: income,
      monthlyExpense: expense,
      monthlyNet: safeSub(income, expense)
    };
  }, [state.transactions, state.currency.code, state.exchangeRates, selectedWalletId, state.wallets]);

  // Debts owed to me (receivable) and Debts I owe (payable) converted to current base currency
  const debtTotals = useMemo(() => {
    let owedToMe = 0;
    let iOwe = 0;

    state.debts.forEach(d => {
      if (d.isPaid || d.status === 'settled') return;
      const remainingAmt = Math.max(0, (Number(d.amount) || 0) - (Number(d.paidAmount) || 0));
      const debtCurr = d.currency || state.currency.code;
      const inBase = convertCurrency(remainingAmt, debtCurr, state.currency.code, state.exchangeRates);

      if (d.type === 'to_me') {
        owedToMe += inBase;
      } else {
        iOwe += inBase;
      }
    });

    return {
      debtsOwedToMe: owedToMe,
      debtsIOwe: iOwe
    };
  }, [state.debts, state.currency.code, state.exchangeRates]);

  // Handle Wallet Selection
  const handleSelectWallet = (id: string | null) => {
    setSelectedWalletId(id);
  };

  const isExportingInAppRef = useRef(false);

  const runReportAction = useCallback(async (
    mode: 'print' | 'share' | 'excel',
    type: 'summary' | 'detailed' = 'detailed',
    walletId?: string | null,
    currencyFilter?: string | null,
    startDate?: string | null,
    endDate?: string | null
  ) => {
    if (isExportingInAppRef.current) return;
    isExportingInAppRef.current = true;
    const current = stateRef.current;
    const targetWalletId = walletId !== undefined ? walletId : selectedWalletId;

    try {
      const [{ generateFinancialReportSync }, { printOrShareFinancialReport }] = await Promise.all([
        import('./services/reports/reportService'),
        import('./services/reports/reportExportService')
      ]);

      const model = generateFinancialReportSync({
        transactions: current.transactions,
        categories: current.categories,
        wallets: current.wallets,
        userName: current.userName,
        baseCurrencyCode: current.currency.code,
        exchangeRates: current.exchangeRates,
        budgets: current.budgets,
        debts: current.debts,
        goals: current.goals,
        params: {
          type,
          walletId: targetWalletId,
          currencyCode: currencyFilter || null,
          startDate: startDate || null,
          endDate: endDate || null,
          targetCurrencyCode: current.currency.code,
          accountingViewMode: current.accountingViewMode || 'strict_accounting',
        },
      });

      await printOrShareFinancialReport(model, mode);
    } catch (e) {
      console.warn(`Report ${mode} error:`, e);
      if (mode === 'excel') {
        const { buildExecutiveCSVContentAsync, exportAndShareExecutiveCSV } = await import('./utils/exportHelper');
        const csvContent = await buildExecutiveCSVContentAsync({
          transactions: current.transactions,
          categories: current.categories,
          wallets: current.wallets,
          userName: current.userName,
          currency: current.currency,
          exchangeRates: current.exchangeRates,
          type,
          filterWalletId: targetWalletId,
          filterCurrency: currencyFilter || null,
          startDate: startDate || null,
          endDate: endDate || null,
        });
        const fileName = `Thari_Executive_Report_${type}_${formatLocalDateOnly(new Date())}.csv`;
        exportAndShareExecutiveCSV(csvContent, fileName);
      } else if (mode === 'share') {
        setShowReportModal(true);
      } else {
        setTimeout(() => window.print(), 300);
      }
    } finally {
      isExportingInAppRef.current = false;
    }
  }, [selectedWalletId]);

  const handlePrint = useCallback((
    type: 'summary' | 'detailed',
    walletId?: string | null,
    currencyFilter?: string | null,
    startDate?: string | null,
    endDate?: string | null
  ) => runReportAction('print', type, walletId, currencyFilter, startDate, endDate), [runReportAction]);

  const handleShare = useCallback((
    type: 'summary' | 'detailed',
    walletId?: string | null,
    currencyFilter?: string | null,
    startDate?: string | null,
    endDate?: string | null
  ) => runReportAction('share', type, walletId, currencyFilter, startDate, endDate), [runReportAction]);

  const handleExportExcelReport = useCallback((
    type: 'summary' | 'detailed' = 'detailed',
    currencyFilter?: string | null,
    startDate?: string | null,
    endDate?: string | null
  ) => runReportAction('excel', type, selectedWalletId, currencyFilter, startDate, endDate), [runReportAction, selectedWalletId]);

  const handleEditTransaction = (tx: Transaction) => {
    setEditingTransaction(tx);
    setShowAddForm(true);
  };

  // Trigger modern confirmation modal for list/dashboard deletions
  const handleRequestDeleteTransaction = useCallback((idOrTx: string | Transaction) => {
    const target = typeof idOrTx === 'string'
      ? state.transactions.find(t => t.id === idOrTx)
      : idOrTx;
    if (!target) return;
    setTransactionToDelete(target);
  }, [state.transactions]);

  // Guaranteed Transaction Undo / Restoration Handler
  const handleRestoreTransaction = useCallback((id?: string, directTarget?: Transaction) => {
    const cachedTarget = directTarget || lastDeletedTransactionRef.current;
    const targetId = id || cachedTarget?.id;
    if (!targetId && !cachedTarget) return;

    setState(p => {
      const foundInTrash = (p.trashTransactions || []).find(t => t.id === targetId);
      const toRestore = cachedTarget || foundInTrash;
      if (!toRestore) return p;

      const restoredItem: Transaction = {
        ...toRestore,
        isDeleted: false,
        deletedAt: undefined,
        updatedAt: new Date().toISOString(),
      };

      const remainingTrash = (p.trashTransactions || []).filter(t => t.id !== toRestore.id);
      // Guaranteed clean restoration: strip any existing copy and prepend restoredItem with stable chronological sort
      const cleanTransactions = p.transactions.filter(t => t.id !== toRestore.id);
      const updatedTransactions = [restoredItem, ...cleanTransactions].sort((a, b) => {
        const dateDiff = new Date(b.date).getTime() - new Date(a.date).getTime();
        if (dateDiff !== 0) return dateDiff;
        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return timeB - timeA;
      });

      return {
        ...p,
        trashTransactions: remainingTrash,
        transactions: updatedTransactions,
      };
    });

    lastDeletedTransactionRef.current = null;
    NativeHaptics.notification('SUCCESS').catch(() => {});

    showToast(
      activeLanguage === 'en' ? 'Transaction restored successfully' : 'تمت استعادة المعاملة بنجاح',
      'success'
    );
  }, [activeLanguage, showToast]);

  // Shared Soft-Delete Transaction Routine
  const softDeleteTransaction = useCallback((target: Transaction) => {
    lastDeletedTransactionRef.current = target;
    const nowIso = new Date().toISOString();
    const deletedItem: Transaction = {
      ...target,
      isDeleted: true,
      deletedAt: nowIso,
      updatedAt: nowIso,
    };

    setState(p => ({
      ...p,
      transactions: p.transactions.filter(t => t.id !== target.id),
      trashTransactions: [deletedItem, ...(p.trashTransactions || []).filter(t => t.id !== target.id)],
    }));

    if (editingTransaction?.id === target.id) {
      setEditingTransaction(null);
      setShowAddForm(false);
    }

    NativeHaptics.notification('WARNING').catch(() => {});

    showToast(
      activeLanguage === 'en' ? 'Transaction moved to recycle bin' : 'تم نقل المعاملة إلى سلة المحذوفات',
      'info',
      {
        label: activeLanguage === 'en' ? 'Undo' : 'تراجع',
        onClick: () => handleRestoreTransaction(target.id, target)
      }
    );
  }, [editingTransaction, activeLanguage, handleRestoreTransaction, showToast]);

  // Execute deletion after user confirms in the modern modal
  const handleConfirmDeleteTransaction = useCallback(() => {
    if (!transactionToDelete) return;
    const target = transactionToDelete;
    setTransactionToDelete(null);
    softDeleteTransaction(target);
  }, [transactionToDelete, softDeleteTransaction]);

  // Soft Delete Handler (used directly or by form)
  const handleDeleteTransaction = useCallback((id: string) => {
    const target = stateRef.current.transactions.find(t => t.id === id);
    if (!target) return;
    softDeleteTransaction(target);
  }, [softDeleteTransaction]);

  const handlePermanentDelete = (id: string) => {
    const target = state.trashTransactions?.find(t => t.id === id);
    if (target?.receipt?.receiptPath) {
      deleteReceiptFile(target.receipt.receiptPath).catch(() => {});
    }
    setState(p => ({
      ...p,
      trashTransactions: (p.trashTransactions || []).filter(t => t.id !== id),
    }));
  };

  const handleEmptyTrash = () => {
    (state.trashTransactions || []).forEach(t => {
      if (t.receipt?.receiptPath) {
        deleteReceiptFile(t.receipt.receiptPath).catch(() => {});
      }
    });
    setState(p => ({
      ...p,
      trashTransactions: [],
    }));
  };

  // Recurring Rules Handlers
  const handleToggleRecurringActive = (id: string) => {
    setState(p => ({
      ...p,
      recurringRules: (p.recurringRules || []).map(r => r.id === id ? { ...r, isActive: !r.isActive } : r),
    }));
  };

  const handleDeleteRecurringRule = (id: string) => {
    setState(p => ({
      ...p,
      recurringRules: (p.recurringRules || []).filter(r => r.id !== id),
    }));
  };

  const handleAddRecurringRule = (ruleData: Omit<RecurringRule, 'id' | 'createdAt'>) => {
    const newRule: RecurringRule = {
      ...ruleData,
      id: `rec-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setState(p => ({
      ...p,
      recurringRules: [newRule, ...(p.recurringRules || [])],
    }));
  };

  const handleTriggerRecurringCatchup = () => {
    setState(prev => {
      if (!prev.recurringRules || prev.recurringRules.length === 0) return prev;
      const { newTransactions, updatedRules } = processDueRecurringRules(
        prev.recurringRules,
        prev.transactions
      );
      if (newTransactions.length === 0) return prev;
      return {
        ...prev,
        transactions: [...newTransactions, ...prev.transactions],
        recurringRules: updatedRules,
      };
    });
  };

  const handleRestoreState = useCallback((rawRestoredData: any) => {
    if (!rawRestoredData || typeof rawRestoredData !== 'object') return;
    const normalized = normalizeStoredState(rawRestoredData);
    const sanitizedState: AppState = {
      ...normalized,
      isLocked: !!rawRestoredData.pin,
    };
    setState(sanitizedState);
    saveSecureStateSync(STORAGE_KEY, sanitizedState);
    saveCustomLogoToCache(sanitizedState.customLogo || null);
  }, []);

  const handleSubmitTransaction = (txData: any) => {
    // Strictly forbid negative or zero values in transactions (except adjustments which can have negative/positive balance diffs)
    const isAdjustment = txData.type === 'adjustment';
    const rawAmount = Number(txData.amount);

    if (!isAdjustment && (isNaN(rawAmount) || rawAmount <= 0)) {
      showToast(activeLanguage === 'en' ? 'Transaction amount must be greater than zero' : 'ممنوع إدخال قيمة سالبة أو صفر في أي معاملة', 'error');
      return;
    }

    const cleanTx = {
      ...txData,
      amount: isAdjustment ? rawAmount : Math.abs(rawAmount),
      convertedAmountInWalletCurrency: txData.convertedAmountInWalletCurrency !== undefined ? Math.abs(Number(txData.convertedAmountInWalletCurrency) || 0) : undefined,
      destinationAmount: txData.destinationAmount !== undefined ? Math.abs(Number(txData.destinationAmount) || 0) : undefined,
      foreignAmount: txData.foreignAmount !== undefined ? Math.abs(Number(txData.foreignAmount) || 0) : undefined,
    };

    const targetId = editingTransaction?.id || cleanTx.id;
    if (targetId) {
        setState(p => {
          const updated = p.transactions.map(t => t.id === targetId ? { ...cleanTx, id: t.id, updatedAt: new Date().toISOString() } : t);
          updated.sort((a, b) => {
            const cmp = (b.date || '').localeCompare(a.date || '');
            if (cmp !== 0) return cmp;
            return (b.createdAt || '').localeCompare(a.createdAt || '');
          });
          return { ...p, transactions: updated };
        });
        showToast(activeLanguage === 'en' ? 'Transaction updated successfully' : 'تم تحديث المعاملة بنجاح', 'success');
    } else {
        setState(p => {
          const newTx = { ...cleanTx, id: 'tx-' + Date.now(), createdAt: new Date().toISOString() };
          const updated = [newTx, ...p.transactions].sort((a, b) => {
            const cmp = (b.date || '').localeCompare(a.date || '');
            if (cmp !== 0) return cmp;
            return (b.createdAt || '').localeCompare(a.createdAt || '');
          });
          return { ...p, transactions: updated };
        });
        showToast(activeLanguage === 'en' ? 'Transaction recorded successfully' : 'تم تسجيل المعاملة بنجاح', 'success');
    }
    setShowAddForm(false);
    setEditingTransaction(null);
    setFormDefaultType(undefined);
  };

  // Debt handlers
  const handleUpdateDebt = (id: string, updates: Partial<Debt>) => {
    setState(p => ({
      ...p,
      debts: p.debts.map(d => d.id === id ? { ...d, ...updates } : d)
    }));
  };

  const handlePayDebt = (
    id: string, 
    amount: number, 
    walletId?: string, 
    noteSuffix?: string, 
    customDebtUpdates?: Partial<Debt>,
    paymentDate?: string
  ) => {
    const debt = state.debts.find(d => d.id === id);
    if (!debt || amount <= 0) return;
    
    const targetWallet = walletId ? state.wallets.find(w => w.id === walletId) : undefined;
    const dateToUse = paymentDate || formatLocalDateOnly(new Date());
    const paymentId = 'pay-' + Date.now();
    const transactionId = 'tx-' + Date.now();

    let newTransaction: Transaction | null = null;
    if (walletId && amount > 0) {
        newTransaction = {
            id: transactionId,
            debtId: id,
            debtPaymentId: paymentId,
            isFinancing: true,
            amount: amount,
            type: debt.type === 'to_me' ? 'income' : 'expense',
            categoryId: debt.type === 'to_me' ? '11' : '4',
            walletId: walletId,
            note: debt.type === 'to_me' 
                ? `دفعة مستردة من دين: ${debt.personName}${noteSuffix ? ` (${noteSuffix})` : ''}` 
                : `دفعة مسددة من دين: ${debt.personName}${noteSuffix ? ` (${noteSuffix})` : ''}`,
            date: dateToUse,
            currency: debt.currency,
            frequency: 'once',
            createdAt: new Date().toISOString()
        };
    }

    const newPayment: DebtPayment = {
      id: paymentId,
      debtId: id,
      amount: amount,
      date: dateToUse,
      walletId: walletId,
      walletName: targetWallet?.name,
      note: noteSuffix || (amount >= (debt.amount - (debt.paidAmount || 0)) ? 'سداد كامل' : 'دفعة سداد'),
      createdAt: new Date().toISOString()
    };
    
    setState(p => {
        // Guard against duplicate posting by checking payment id & debtPaymentId
        if (newTransaction && p.transactions.some(t => t.debtPaymentId === paymentId)) {
          return p;
        }
        const updatedDebts = p.debts.map(d => {
            if (d.id === id) {
                const currentPayments = d.payments || [];
                // Prevent duplicate payment entry in debt history
                if (currentPayments.some(pay => pay.id === paymentId)) {
                  return d;
                }
                const updatedPayments = [newPayment, ...currentPayments];
                const newPaidAmount = (d.paidAmount || 0) + amount;
                const originalTotal = d.originalAmount || d.amount || 0;
                const isPaid = newPaidAmount >= (originalTotal * 0.999);
                
                return {
                    ...d,
                    paidAmount: newPaidAmount,
                    isPaid: isPaid,
                    status: isPaid ? ('settled' as const) : ('partial' as const),
                    payments: updatedPayments,
                    ...customDebtUpdates
                };
            }
            return d;
        });
        showToast(activeLanguage === 'en' ? 'Debt payment recorded' : 'تم تسجيل دفعة السداد بنجاح', 'success');
        return {
            ...p,
            transactions: newTransaction ? [newTransaction, ...p.transactions] : p.transactions,
            debts: updatedDebts
        };
    });
  };

  const handleAddDebt = (debtData: Omit<Debt, 'id'>, walletId?: string) => {
    const newDebtId = 'd-' + Date.now();
    const newTransactionId = 'tx-' + Date.now();
    const newDebt: Debt = { 
      ...debtData, 
      id: newDebtId,
      originalAmount: debtData.originalAmount || debtData.amount,
      paidAmount: debtData.paidAmount || 0,
      payments: debtData.payments || []
    };

    let newTransaction: Transaction | null = null;
    if (walletId) {
        newTransaction = {
            id: newTransactionId,
            debtId: newDebtId,
            isFinancing: true,
            amount: debtData.amount,
            foreignAmount: debtData.foreignAmount,
            foreignCurrency: debtData.foreignCurrency,
            exchangeRate: debtData.exchangeRate,
            conversionNote: debtData.conversionNote,
            type: debtData.type === 'to_me' ? 'expense' : 'income',
            categoryId: debtData.type === 'to_me' ? '12' : '11', 
            walletId: walletId,
            note: debtData.type === 'to_me' ? `إقراض مبلغ لـ: ${debtData.personName}` : `استلاف مبلغ من: ${debtData.personName}`,
            date: debtData.createdAt,
            currency: debtData.currency,
            frequency: 'once',
            createdAt: new Date().toISOString()
        };
    }
    showToast(activeLanguage === 'en' ? 'Debt record saved successfully' : 'تم حفظ بيانات الدين بنجاح', 'success');
    setState(p => {
        // Prevent duplicate addition
        if (p.debts.some(d => d.id === newDebtId)) {
          return p;
        }
        return {
          ...p,
          debts: [newDebt, ...p.debts],
          transactions: newTransaction ? [newTransaction, ...p.transactions] : p.transactions
        };
    });
  };

  const handleSettleDebt = (id: string, walletId?: string) => {
    const debt = state.debts.find(d => d.id === id);
    if (!debt) return;
    const original = debt.originalAmount || debt.amount || 0;
    const remaining = Math.max(0, original - (debt.paidAmount || 0));
    handlePayDebt(id, remaining, walletId, "سداد كامل");
  };

  // Subscription Handlers with Account / Wallet Integration
  const handleAddSubscription = (subData: Omit<Subscription, 'id'>, recordInitialPayment?: boolean) => {
    const newSubId = 'sub-' + Date.now();
    const todayStr = formatLocalDateOnly(new Date());
    const newSub: Subscription = {
      ...subData,
      id: newSubId,
      lastPaymentDate: recordInitialPayment ? todayStr : undefined
    };

    let newTx: Transaction | null = null;
    if (recordInitialPayment && subData.walletId && Number(subData.amount) > 0) {
      const wallet = state.wallets.find(w => w.id === subData.walletId);
      newTx = {
        id: 'tx-sub-' + Date.now(),
        amount: Number(subData.amount),
        type: 'expense',
        walletId: subData.walletId,
        categoryId: subData.categoryId || '4',
        date: todayStr,
        note: subData.name || 'قيد اشتراك جديد',
        description: activeLanguage === 'en' 
          ? `Subscription initial payment: ${subData.name}` 
          : `قيد اشتراك جديد: ${subData.name}`,
        currency: subData.currency || wallet?.currencyCode || state.currency.code,
        frequency: 'once',
        isDeleted: false,
        createdAt: new Date().toISOString()
      };
    }

    setState(p => ({
      ...p,
      subscriptions: [newSub, ...p.subscriptions],
      transactions: newTx ? [newTx, ...p.transactions] : p.transactions
    }));

    showToast(
      recordInitialPayment && subData.walletId
        ? (activeLanguage === 'en' ? 'Subscription added & charged to account' : 'تمت إضافة الاشتراك والخصم من المحفظة بنجاح')
        : (activeLanguage === 'en' ? 'Subscription added successfully' : 'تمت إضافة الاشتراك بنجاح'),
      'success'
    );
  };

  const handlePaySubscription = (sub: Subscription, walletId: string) => {
    const wallet = state.wallets.find(w => w.id === walletId);
    if (!wallet) return;

    const todayStr = formatLocalDateOnly(new Date());
    const amount = Number(sub.amount) || 0;
    if (amount <= 0) return;

    // Calculate next billing date
    let nextDate = '';
    const baseDate = sub.nextBillingDate && sub.nextBillingDate >= todayStr 
      ? new Date(sub.nextBillingDate) 
      : new Date();
    
    if (sub.period === 'yearly') {
      baseDate.setFullYear(baseDate.getFullYear() + 1);
    } else {
      baseDate.setMonth(baseDate.getMonth() + 1);
    }
    nextDate = formatLocalDateOnly(baseDate);

    const newTx: Transaction = {
      id: 'tx-sub-pay-' + Date.now(),
      amount: amount,
      type: 'expense',
      walletId: walletId,
      categoryId: sub.categoryId || '4',
      date: todayStr,
      note: sub.name || 'سداد اشتراك',
      description: activeLanguage === 'en'
        ? `Subscription Payment: ${sub.name} (${sub.period === 'monthly' ? 'Monthly' : 'Annual'})`
        : `سداد اشتراك: ${sub.name} (${sub.period === 'monthly' ? 'شهري' : 'سنوي'})`,
      currency: sub.currency || wallet.currencyCode || state.currency.code,
      frequency: 'once',
      isDeleted: false,
      createdAt: new Date().toISOString()
    };

    setState(p => ({
      ...p,
      transactions: [newTx, ...p.transactions],
      subscriptions: p.subscriptions.map(s => s.id === sub.id ? {
        ...s,
        walletId: walletId,
        lastPaymentDate: todayStr,
        nextBillingDate: nextDate
      } : s)
    }));

    showToast(
      activeLanguage === 'en'
        ? `Subscription paid & charged to ${wallet.name}`
        : `تم سداد الاشتراك والخصم من محفظة ${wallet.name}`,
      'success'
    );
  };

  const handleUpdateSubscription = (id: string, updates: Partial<Subscription>) => {
    setState(p => ({
      ...p,
      subscriptions: p.subscriptions.map(s => s.id === id ? { ...s, ...updates } : s)
    }));
    showToast(
      activeLanguage === 'en' ? 'Subscription updated' : 'تم تحديث بيانات الاشتراك',
      'success'
    );
  };

  // Savings Goals Handlers with Account / Wallet Integration
  const handleDepositGoal = (
    goalId: string, 
    amount: number, 
    walletId?: string, 
    deductFromWallet: boolean = true
  ) => {
    const goal = state.goals.find(g => g.id === goalId);
    if (!goal || amount <= 0) return;

    let newTx: Transaction | null = null;
    if (deductFromWallet && walletId) {
      const wallet = state.wallets.find(w => w.id === walletId);
      newTx = {
        id: 'tx-goal-dep-' + Date.now(),
        amount: amount,
        type: 'transfer_to_goal',
        walletId: walletId,
        categoryId: '11',
        date: formatLocalDateOnly(new Date()),
        note: goal.name || 'إيداع هدف ادخار',
        description: activeLanguage === 'en'
          ? `Goal Deposit: ${goal.name}`
          : `إيداع في هدف الادخار: ${goal.name}`,
        currency: wallet?.currencyCode || state.currency.code,
        frequency: 'once',
        isDeleted: false,
        createdAt: new Date().toISOString()
      };
    }

    setState(p => ({
      ...p,
      goals: p.goals.map(g => g.id === goalId ? {
        ...g,
        currentAmount: safeAdd(g.currentAmount || 0, amount),
        walletId: walletId || g.walletId
      } : g),
      transactions: newTx ? [newTx, ...p.transactions] : p.transactions
    }));

    showToast(
      deductFromWallet && walletId 
        ? (activeLanguage === 'en' ? 'Deposit saved and deducted from wallet' : 'تم تسجيل الإيداع والخصم من المحفظة بنجاح')
        : (activeLanguage === 'en' ? 'Goal progress updated' : 'تم تحديث رصيد الهدف بنجاح'),
      'success'
    );
  };

  const handleWithdrawGoal = (
    goalId: string, 
    amount: number, 
    walletId?: string, 
    creditToWallet: boolean = true
  ) => {
    const goal = state.goals.find(g => g.id === goalId);
    if (!goal || amount <= 0) return;

    const actualWithdrawal = Math.min(amount, goal.currentAmount || 0);
    if (actualWithdrawal <= 0) return;

    let newTx: Transaction | null = null;
    if (creditToWallet && walletId) {
      const wallet = state.wallets.find(w => w.id === walletId);
      newTx = {
        id: 'tx-goal-with-' + Date.now(),
        amount: actualWithdrawal,
        type: 'income',
        walletId: walletId,
        categoryId: '11',
        date: formatLocalDateOnly(new Date()),
        note: goal.name || 'استرداد هدف ادخار',
        description: activeLanguage === 'en'
          ? `Withdrawal from Goal: ${goal.name}`
          : `استرداد من هدف الادخار: ${goal.name}`,
        currency: wallet?.currencyCode || state.currency.code,
        frequency: 'once',
        isDeleted: false,
        createdAt: new Date().toISOString()
      };
    }

    setState(p => ({
      ...p,
      goals: p.goals.map(g => g.id === goalId ? {
        ...g,
        currentAmount: Math.max(0, safeSub(g.currentAmount || 0, actualWithdrawal))
      } : g),
      transactions: newTx ? [newTx, ...p.transactions] : p.transactions
    }));

    showToast(
      creditToWallet && walletId
        ? (activeLanguage === 'en' ? 'Withdrawn and credited to wallet' : 'تم استرداد المبلغ وإيداعه في المحفظة بنجاح')
        : (activeLanguage === 'en' ? 'Goal amount updated' : 'تم تحديث رصيد الهدف'),
      'success'
    );
  };

  // Zakat Payment Handler with Account / Wallet Integration
  const handleSaveZakatPayments = (payments: ZakatPaymentRecord[]) => {
    const existingIds = new Set((state.zakatPayments || []).map(p => p.id));
    const newPayments = payments.filter(p => !existingIds.has(p.id));

    const newTransactions: Transaction[] = [];
    newPayments.forEach(p => {
      if (p.walletId && Number(p.amount) > 0) {
        const wallet = state.wallets.find(w => w.id === p.walletId);
        const zakatCat = state.categories.find(c => 
          c.name.includes('زكاة') || c.name.includes('صدق') || c.name.includes('خير')
        )?.id || '4';
        
        newTransactions.push({
          id: 'tx-zakat-' + p.id,
          amount: Number(p.amount),
          type: 'expense',
          walletId: p.walletId,
          categoryId: zakatCat,
          date: p.date || formatLocalDateOnly(new Date()),
          note: p.note || p.recipient || 'سداد زكاة',
          description: activeLanguage === 'en'
            ? `Zakat Payment - ${p.recipient || 'Beneficiary'}`
            : `سداد زكاة - ${p.recipient || 'مستحق زكاة'}`,
          currency: wallet?.currencyCode || state.currency.code,
          frequency: 'once',
          isDeleted: false,
          createdAt: new Date().toISOString()
        });
      }
    });

    setState(prev => ({
      ...prev,
      zakatPayments: payments,
      transactions: newTransactions.length > 0 ? [...newTransactions, ...prev.transactions] : prev.transactions
    }));

    if (newTransactions.length > 0) {
      showToast(
        activeLanguage === 'en'
          ? 'Zakat payment recorded & deducted from account'
          : 'تم قيد سداد الزكاة وخصمها من المحفظة بنجاح',
        'success'
      );
    }
  };

  const fullScreenFallback = (
    <div className="fixed inset-0 bg-[#0A0D10] text-[#F4F1EA] z-[9999] flex items-center justify-center">
      <div className="text-center">
        <Logo size={58} />
        <div className="mt-4 text-xs text-slate-400">جاري إعداد تطبيق ثري…</div>
      </div>
    </div>
  );

  if (showPrivacyPolicy) {
    return (
      <React.Suspense fallback={fullScreenFallback}>
        <AboutAndPrivacy onBack={() => setShowPrivacyPolicy(false)} language={state.language || 'ar'} initialTab="privacy" />
      </React.Suspense>
    );
  }

  if (!isHydrated && !state.hasAcceptedTerms) {
    return fullScreenFallback;
  }

  if (!state.hasAcceptedTerms) {
    return (
      <React.Suspense fallback={fullScreenFallback}>
        <WelcomeScreen 
          onAccept={() => {
            setState(p => ({ ...p, hasAcceptedTerms: true, hasSeenWalkthrough: true }));
            setShowWalkthroughModal(true);
          }} 
          onShowPrivacy={() => setShowPrivacyPolicy(true)} 
        />
      </React.Suspense>
    );
  }

  if (state.isLocked && (!!state.pin || state.isBiometricEnabled === true)) {
    return (
      <React.Suspense fallback={fullScreenFallback}>
        <LockScreen 
          savedPin={state.pin || ''} 
          pinSalt={state.pinSalt}
          isBiometricEnabled={state.isBiometricEnabled === true} 
          onUnlock={() => {
            justUnlockedRef.current = Date.now() + 5000;
            try { sessionStorage.removeItem('thari_bg_ts'); } catch (e) {}
            setState(p => ({ ...p, isLocked: false }));
          }} 
          onRehashPin={(newPinHash, newSalt) => setState(p => ({ ...p, pin: newPinHash, pinSalt: newSalt }))}
        />
      </React.Suspense>
    );
  }

  return (
    <div 
      className="w-full flex flex-col relative print:block print:bg-white print:max-w-none print:h-auto overflow-hidden text-right bg-slate-950/30"
      style={{
        height: '100%',
        minHeight: '100%',
        paddingLeft: 'env(safe-area-inset-left, 0px)',
        paddingRight: 'env(safe-area-inset-right, 0px)'
      } as React.CSSProperties}
    >
      <div className="flex flex-row flex-1 print:hidden relative z-20 overflow-hidden min-h-full">
        {/* Architectural Desktop Sidebar (≥ 768px) */}
        <DesktopSidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onNewTransaction={() => {
            setEditingTransaction(null);
            setShowAddForm(true);
          }}
          language={activeLanguage}
          onToggleLanguage={() => {
            NativeHaptics.selection().catch(() => {});
            const nextLang = state.language === 'en' ? 'ar' : 'en';
            setState(p => ({ ...p, language: nextLang }));
            showToast(nextLang === 'en' ? 'Switched to English' : 'تم التحويل إلى اللغة العربية', 'success');
          }}
          selectedWalletId={selectedWalletId}
          wallets={state.wallets}
          onOpenWalletSelector={() => setShowWalletSelector(true)}
          currency={state.currency}
          onOpenCurrencySelector={() => setShowCurrencySelector(true)}
          onOpenToolsHub={() => setShowToolsHub(true)}
          onOpenReports={() => setShowReportModal(true)}
          onOpenAlerts={() => setShowSmartAlertsDrawer(true)}
          alertsCount={activeSmartAlerts.length}
          hasPendingAlerts={activeSmartAlerts.length > 0 || ((state.recurringRules?.length || 0) > 0 || (state.trashTransactions?.length || 0) > 0)}
          userName={state.userName}
        />

        <div className="flex flex-col flex-1 min-w-0 overflow-hidden relative">
          {/* Top Header - Displayed on Dashboard (الرئيسية) */}
          {activeTab === 'dashboard' && (
          <header 
            className="sticky top-0 shrink-0 px-2 sm:px-4 md:px-6 py-2 sm:py-2.5 border-b border-white/5 z-30 bg-[#0A0D10]/96 md:backdrop-blur-md" 
            style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 0.45rem)' }}
          >
            <div className="flex justify-between items-center max-w-6xl mx-auto w-full gap-1 sm:gap-3 min-w-0">
              {/* App Branding & Quick Add Long Press */}
              <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
                <div
                  className="cursor-pointer active:scale-95 transition-transform flex items-center gap-1.5"
                  title="اضغط مطولاً للإضافة السريعة"
                  onContextMenu={(e) => {
                    e.preventDefault();
                    NativeHaptics.impact('HEAVY').catch(() => {});
                    setShowAddForm(true);
                  }}
                  onTouchStart={(e) => {
                    const target = e.currentTarget;
                    const timer = setTimeout(() => {
                      NativeHaptics.impact('HEAVY').catch(() => {});
                      setShowAddForm(true);
                    }, 450);
                    const clear = () => {
                      clearTimeout(timer);
                      target.removeEventListener('touchend', clear);
                      target.removeEventListener('touchcancel', clear);
                      target.removeEventListener('touchmove', clear);
                    };
                    target.addEventListener('touchend', clear, { once: true });
                    target.addEventListener('touchcancel', clear, { once: true });
                    target.addEventListener('touchmove', clear, { once: true });
                  }}
                >
                  {/* Desktop Full Logo with Text */}
                  <div className="hidden sm:block">
                    <Logo size={22} showText />
                  </div>
                  {/* Mobile Compact Emblem + Crisp Typography */}
                  <div className="sm:hidden flex items-center gap-1.5 select-none">
                    <Logo size={24} showText={false} />
                    <span className="font-black text-sm tracking-tight text-[#F7F1E6]">
                      {state.language === 'en' ? 'Thari' : 'ثـري'}
                    </span>
                  </div>
                </div>

                {/* Offline-First Sovereignty Badge - 100% Local (Large Screens) */}
                <div
                  className="hidden lg:flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border transition-colors bg-[#D9B978]/15 border-[#D9B978]/40 text-[#D9B978]"
                  title="تطبيق ثري يعمل بالكامل محلياً دون الحاجة لأي إنترنت (0 نت)"
                >
                  <WifiOff size={11} />
                  <span>أوفلاين 100% (بدون نت)</span>
                </div>
              </div>

              {/* Header Actions & Quick Selectors - Optimized for Breathable Mobile View */}
              <div className="flex items-center gap-1 sm:gap-2 min-w-0">
                {/* Wallet Quick Selector Button (with embedded cancel X icon when active) */}
                <button
                  type="button"
                  onClick={() => setShowWalletSelector(true)}
                  aria-label="المحافظ والحسابات - انقر للاختيار أو دمج المحافظ"
                  className={`flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-xl transition-all text-xs shadow-xs active:scale-95 group cursor-pointer min-w-[44px] min-h-[44px] max-w-[105px] xs:max-w-[130px] sm:max-w-[170px] ${
                    selectedWalletId 
                      ? 'bg-[#8EB9A7]/20 border border-[#8EB9A7] text-white ring-1 ring-[#8EB9A7]/30'
                      : 'bg-[#141B24]/90 hover:bg-[#1C2633] border border-[#8EB9A7]/40 hover:border-[#8EB9A7] text-white ring-1 ring-[#8EB9A7]/20'
                  }`}
                  title="المحافظ والحسابات - انقر للاختيار أو دمج المحافظ"
                >
                  <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-lg bg-[#8EB9A7] text-slate-950 font-black text-[10px] sm:text-[10px] flex items-center justify-center shrink-0 shadow-xs">
                    <WalletIcon size={10} className="sm:w-[11px] sm:h-[11px]" />
                  </div>
                  <span className="hidden sm:inline md:hidden lg:inline font-bold text-white tracking-wide truncate text-[10.5px] sm:text-xs min-w-0">
                    {selectedWalletId ? state.wallets.find(w => w.id === selectedWalletId)?.name || 'Wallet' : t.allWallets}
                  </span>
                  {selectedWalletId ? (
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => {
                        e.stopPropagation();
                        NativeHaptics.selection().catch(() => {});
                        handleSelectWallet(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.stopPropagation();
                          handleSelectWallet(null);
                        }
                      }}
                      className="p-0.5 rounded-md hover:bg-white/20 text-[#8EB9A7] hover:text-white transition-colors cursor-pointer shrink-0"
                      title="إلغاء التحديد والعودة لكافة المحافظ"
                      aria-label="إلغاء التحديد"
                    >
                      <X size={10} className="sm:w-[12px] sm:h-[12px]" />
                    </span>
                  ) : (
                    <ChevronDown size={11} className="hidden sm:inline md:hidden lg:inline text-[#8EB9A7] group-hover:translate-y-0.5 transition-transform shrink-0" />
                  )}
                </button>

                {/* Currency Badge / Interactive Quick Selector */}
                {(() => {
                  const currentCurrLoc = getLocalizedCurrency(state.currency?.code || 'SAR', state.currency?.name, state.currency?.symbol, state.language || 'ar');
                  const compactCode = (state.currency.code || 'SAR')
                    .replace('YER_SANAA', 'YER')
                    .replace('YER_ADEN', 'YER');
                  return (
                    <button
                      type="button"
                      onClick={() => setShowCurrencySelector(true)}
                      aria-label={`العملة الأساسية: ${currentCurrLoc.name} (${state.currency.code})`}
                      className="flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-xl bg-[#141B24]/90 hover:bg-[#1C2633] border border-[#D9B978]/40 hover:border-[#D9B978] text-white transition-all text-xs shadow-xs active:scale-95 group ring-1 ring-[#D9B978]/20 shrink-0 cursor-pointer min-w-[44px] min-h-[44px]"
                      title={`العملة الأساسية: ${currentCurrLoc.name} (${state.currency.code})`}
                    >
                      <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-lg bg-[#D9B978] text-slate-950 font-black text-[10px] sm:text-[10px] flex items-center justify-center shrink-0 shadow-xs">
                        {currentCurrLoc.symbol}
                      </div>
                      <span className="hidden sm:inline md:hidden lg:inline font-bold text-white tracking-wide text-[10.5px] sm:text-xs">{compactCode}</span>
                      <ChevronDown size={11} className="hidden sm:inline md:hidden lg:inline text-[#D9B978] group-hover:translate-y-0.5 transition-transform shrink-0" />
                    </button>
                  );
                })()}

                {/* Smart Alerts Center Trigger */}
                <button
                  type="button"
                  onClick={() => {
                    NativeHaptics.selection().catch(() => {});
                    setShowSmartAlertsDrawer(true);
                  }}
                  aria-label="مركز التنبيهات الذكية الاستباقية"
                  className="relative p-2 rounded-xl border border-white/10 text-slate-300 bg-white/5 hover:bg-white/10 hover:text-[#D9B978] transition-all shrink-0 active:scale-95 cursor-pointer flex items-center justify-center min-w-[44px] min-h-[44px] md:hidden"
                  title="مركز التنبيهات الذكية الاستباقية"
                >
                  <Bell size={15} className="sm:w-4 sm:h-4 text-[#D9B978]" />
                  {activeSmartAlerts.length > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center ring-2 ring-[#0A0D10] tabular-nums">
                      {activeSmartAlerts.length}
                    </span>
                  )}
                </button>

                {/* 1-Tap Instant Language Switcher (AR ⇄ EN) */}
                <button
                  type="button"
                  onClick={() => {
                    NativeHaptics.selection().catch(() => {});
                    const nextLang = state.language === 'en' ? 'ar' : 'en';
                    setState(p => ({ ...p, language: nextLang }));
                    showToast(nextLang === 'en' ? 'Switched to English' : 'تم التحويل إلى اللغة العربية', 'success');
                  }}
                  aria-label={state.language === 'en' ? 'Switch to Arabic' : 'Switch to English'}
                  className="flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#141B24]/90 hover:bg-[#1C2633] border border-white/10 hover:border-[#D9B978] text-white transition-all text-xs shadow-xs active:scale-95 group shrink-0 cursor-pointer ring-1 ring-white/5 min-w-[44px] min-h-[44px] md:hidden"
                  title={state.language === 'en' ? 'التحويل إلى العربية' : 'Switch to English'}
                >
                  <Globe size={12} className="text-[#D9B978] hidden sm:inline" />
                  <span className="font-black text-[10px] sm:text-xs tracking-wide">
                    {state.language === 'en' ? 'عربي' : 'EN'}
                  </span>
                </button>

                {/*Tools Hub Button */}
                <button
                  type="button"
                  onClick={() => {
                    NativeHaptics.selection().catch(() => {});
                    setShowToolsHub(true);
                  }}
                  aria-label="مركز الأدوات والخيارات المهمة"
                  className="relative flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[#D9B978]/35 text-[#F4F1EA] bg-[#141B24]/90 hover:bg-[#1C2633] hover:border-[#D9B978] transition-all shrink-0 active:scale-95 cursor-pointer min-w-[44px] min-h-[44px] md:hidden"
                  title="مركز الأدوات والخيارات المهمة"
                >
                  <Sparkles size={15} className="sm:w-4 sm:h-4 text-[#D9B978]" />
                  <span className="hidden sm:inline font-black text-xs text-[#F4F1EA]">
                    {state.language === 'en' ? 'Tools' : 'الأدوات'}
                  </span>
                  {((state.recurringRules?.length || 0) > 0 || (state.trashTransactions?.length || 0) > 0) && (
                    <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-[#D9B978] rounded-full ring-2 ring-[#0A0D10]" />
                  )}
                </button>
              </div>
            </div>
          </header>
        )}

        <main 
          className="flex-1 overflow-y-auto no-scrollbar overflow-x-hidden px-3 sm:px-5 md:px-8 relative pb-[calc(7rem+env(safe-area-inset-bottom,16px))] md:pb-12 w-full overscroll-contain"
          style={{ paddingTop: activeTab === 'dashboard' ? '0px' : 'calc(env(safe-area-inset-top, 0px) + 0.85rem)', WebkitOverflowScrolling: 'touch' }}
        >
          <div className="py-4 sm:py-6 max-w-7xl mx-auto w-full">
            {isUpdateAvailable && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-amber-500/15 p-4 rounded-3xl border border-amber-500/30 flex items-center justify-between gap-4 shadow-xl backdrop-blur-md"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/30 animate-pulse">
                    <RefreshCw size={20} />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-black text-white flex items-center gap-2">
                      <span>يتوفر تحديث جديد للتطبيق (إصدار جديد)</span>
                      <span className="text-[10px] bg-amber-500 text-slate-950 px-2 py-0.5 rounded-full font-black">متاح الآن</span>
                    </h4>
                    <p className="text-[11px] text-slate-300 font-bold leading-relaxed mt-0.5">
                      تم إصدار تحديث جديد يتضمن تحسينات على الأداء والأمان وميزات إضافية. انقر للتحديث الفوري.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => {
                      if (swRegistration && swRegistration.waiting) {
                        swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
                        window.location.reload();
                      } else {
                        window.location.reload();
                      }
                    }}
                    className="px-4 py-2.5 bg-[#D9B978] hover:bg-[#c9a764] text-slate-950 font-black text-xs rounded-xl shadow-lg active:scale-95 transition-all cursor-pointer"
                  >
                    تحديث الآن
                  </button>
                  <button
                    onClick={() => setIsUpdateAvailable(false)}
                    className="p-2 text-slate-400 hover:text-white transition-colors"
                    title="إخفاء التنبيه"
                  >
                    <X size={16} />
                  </button>
                </div>
              </motion.div>
            )}
            <div className="w-full">
                <React.Suspense fallback={
                  <div className="min-h-[350px] flex flex-col items-center justify-center p-8 gap-3 text-slate-400 font-bold text-xs animate-pulse">
                    <div className="w-10 h-10 rounded-2xl bg-[#171D24] border border-white/10 flex items-center justify-center text-[#D9B978]">
                      <Sparkles size={18} className="animate-spin" />
                    </div>
                    <span>{state.language === 'en' ? 'Preparing view...' : 'جاري التحميل...'}</span>
                  </div>
                }>
                {activeTab === 'dashboard' && (
                  <ElegantDashboard
                    userName={state.userName}
                    netWorth={totals.netWorthInBase}
                    availableBalance={totals.availableLiquidityInBase}
                    debtsOwedToMe={debtTotals.debtsOwedToMe}
                    debtsIOwe={debtTotals.debtsIOwe}
                    monthlyIncome={monthlyMetrics.monthlyIncome}
                    monthlyExpense={monthlyMetrics.monthlyExpense}
                    monthlyNet={monthlyMetrics.monthlyNet}
                    currency={localizedCurrency}
                    currencies={localizedCurrencies}
                    wallets={state.wallets}
                    transactions={state.transactions}
                    categories={state.categories}
                    debts={state.debts}
                    exchangeRates={state.exchangeRates}
                    selectedWalletId={selectedWalletId}
                    onSelectWallet={handleSelectWallet}
                    onChangeCurrency={(curr) => setState(p => {
                      const exists = p.currencies.some(c => c.code === curr.code);
                      const nextCurrencies = exists ? p.currencies : [...p.currencies, curr];
                      return { ...p, currency: curr, currencies: nextCurrencies };
                    })}
                    onOpenCurrencySelector={() => setShowCurrencySelector(true)}
                    onOpenNewTransaction={(type) => {
                      setEditingTransaction(null);
                      setFormDefaultType(type);
                      setShowAddForm(true);
                    }}
                    onOpenDebts={(filter) => {
                      setDebtFilter(filter || 'all');
                      setActiveTab('debts');
                    }}
                    onOpenAllTransactions={() => setActiveTab('transactions')}
                    onEditTransaction={handleEditTransaction}
                    onDeleteTransaction={handleRequestDeleteTransaction}
                    language={activeLanguage}
                    isTravelMode={state.isTravelMode}
                    showSeparateCurrencies={state.showSeparateCurrencies}
                    onToggleSeparateCurrencies={(val) => setState(p => ({ ...p, showSeparateCurrencies: val }))}
                    onOpenSettings={() => setActiveTab('settings')}
                    onOpenReports={() => setShowReportModal(true)}
                    walletSummaries={totals.walletSummaries}
                    growthRate={totals.growthRate}
                    growthComparisonText={totals.growthComparisonText}
                    accountingViewMode={state.accountingViewMode || 'strict_accounting'}
                  />
                )}

                {(activeTab === 'forecast' || activeTab === 'reports') && (
                  <CashflowForecast
                    transactions={state.transactions}
                    wallets={state.wallets}
                    recurringRules={state.recurringRules}
                    debts={state.debts}
                    budgets={state.budgets}
                    baseCurrency={state.currency}
                    currencies={localizedCurrencies}
                    exchangeRates={state.exchangeRates}
                    language={activeLanguage}
                    onOpenRecurringManager={() => setShowRecurringModal(true)}
                    onOpenNewTransaction={(type) => {
                      setEditingTransaction(null);
                      setFormDefaultType(type);
                      setShowAddForm(true);
                    }}
                  />
                )}
                
                {activeTab === 'goals' && (
                  <GoalTracker 
                    goals={state.goals} 
                    wallets={state.wallets} 
                    transactions={state.transactions} 
                    selectedWalletId={selectedWalletId}
                    onAddGoal={(g) => setState(p => ({ ...p, goals: [...p.goals, { ...g, id: 'g-'+Date.now() }] }))} 
                    onUpdateGoalAmount={(id, amt) => handleDepositGoal(id, amt)} 
                    onDepositToGoal={handleDepositGoal}
                    onWithdrawFromGoal={handleWithdrawGoal}
                    onDeleteGoal={(id) => setState(p => ({ ...p, goals: p.goals.filter(g => g.id !== id) }))}
                    currencySymbol={localizedCurrency.symbol} 
                    language={activeLanguage} 
                  />
                )}
                {activeTab === 'budgets' && (
                  <BudgetManager 
                    budgets={state.budgets} 
                    categories={state.categories} 
                    transactions={state.transactions} 
                    wallets={state.wallets}
                    selectedWalletId={selectedWalletId}
                    onSetBudget={(catId, amount) => setState(p => ({ ...p, budgets: [...p.budgets.filter(b => b.categoryId !== catId), { categoryId: catId, amount }] }))} 
                    onDeleteBudget={(catId) => setState(p => ({ ...p, budgets: p.budgets.filter(b => b.categoryId !== catId) }))}
                    onShowToast={showToast}
                    currencySymbol={localizedCurrency.symbol} 
                    currencyCode={state.currency.code} 
                    exchangeRates={state.exchangeRates} 
                    language={activeLanguage} 
                    accountingViewMode={state.accountingViewMode || 'strict_accounting'}
                  />
                )}
                {activeTab === 'debts' && (
                  <DebtManager 
                    debts={state.debts} 
                    wallets={state.wallets} 
                    onAddDebt={handleAddDebt} 
                    onUpdateDebt={handleUpdateDebt} 
                    onSettleDebt={handleSettleDebt} 
                    onPayDebt={handlePayDebt} 
                    onDeleteDebt={(id) => setState(p => ({ ...p, debts: p.debts.filter(d => d.id !== id) }))} 
                    currencySymbol={localizedCurrency.symbol} 
                    currencyCode={state.currency.code} 
                    exchangeRates={state.exchangeRates}
                    language={activeLanguage} 
                    initialFilter={debtFilter}
                    onOpenUnifiedDebtForm={(mode, debtId, prefillPerson, debt) => {
                      setEditingTransaction(null);
                      setFormPrefillDebtId(debtId);
                      setFormPrefillPerson(prefillPerson);
                      setFormPrefillDebt(debt || null);
                      if (mode === 'to_me') setFormDefaultType('debt_to_me');
                      else if (mode === 'on_me') setFormDefaultType('debt_on_me');
                      else if (mode === 'repayment') setFormDefaultType('debt_repayment');
                      else if (mode === 'edit' && debt) {
                        setFormDefaultType(debt.type === 'to_me' ? 'debt_to_me' : 'debt_on_me');
                      }
                      setShowAddForm(true);
                    }}
                  />
                )}
                {activeTab === 'subscriptions' && (
                  <SubscriptionManager 
                    subscriptions={state.subscriptions} 
                    categories={state.categories} 
                    wallets={state.wallets}
                    selectedWalletId={selectedWalletId}
                    onAdd={handleAddSubscription} 
                    onRemove={(id) => setState(p => ({ ...p, subscriptions: p.subscriptions.filter(s => s.id !== id) }))} 
                    onPaySubscription={handlePaySubscription}
                    onUpdateSubscription={handleUpdateSubscription}
                    currencySymbol={localizedCurrency.symbol}
                    currencyCode={state.currency.code}
                    language={activeLanguage}
                    exchangeRates={state.exchangeRates}
                  />
                )}
                {activeTab === 'zakat' && (
                  <ZakatCalculator 
                    totalBalance={totals.netWorthInBase} 
                    currencySymbol={localizedCurrency.symbol} 
                    debts={state.debts}
                    wallets={state.wallets}
                    transactions={state.transactions}
                    currencies={localizedCurrencies}
                    currentCurrency={localizedCurrency}
                    exchangeRates={state.exchangeRates}
                    zakatProfiles={state.zakatProfiles}
                    zakatPayments={state.zakatPayments}
                    onSaveProfiles={(profiles) => setState(p => ({ ...p, zakatProfiles: profiles }))}
                    onSavePayments={handleSaveZakatPayments}
                    language={activeLanguage}
                  />
                )}
                
                {activeTab === 'transactions' && (
                    <div className="space-y-6">
                        {/* View Switcher: List vs Analytics + Report Download */}
                        <div className="flex flex-wrap items-center justify-between gap-2.5">
                          <div className="flex items-center p-1 bg-[#11161C] rounded-2xl border border-white/10 flex-1 max-w-md shadow-inner">
                            <button
                              type="button"
                              onClick={() => {
                                NativeHaptics.selection().catch(() => {});
                                setTransactionsSubView('list');
                              }}
                              className={`flex-1 py-2.5 px-3.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                                transactionsSubView === 'list'
                                  ? 'bg-[#D9B978] text-slate-950 shadow-md font-black'
                                  : 'text-slate-400 hover:text-white'
                              }`}
                            >
                              <History size={15} />
                              <span>{activeLanguage === 'en' ? 'Ledger & Search' : 'كشف العمليات'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                NativeHaptics.selection().catch(() => {});
                                setTransactionsSubView('analytics');
                              }}
                              className={`flex-1 py-2.5 px-3.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                                transactionsSubView === 'analytics'
                                  ? 'bg-[#D9B978] text-slate-950 shadow-md font-black'
                                  : 'text-slate-400 hover:text-white'
                              }`}
                            >
                              <BarChart3 size={15} />
                              <span>{activeLanguage === 'en' ? 'Analytics & Charts' : 'الرسوم والتحليلات'}</span>
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              NativeHaptics.selection().catch(() => {});
                              setShowReportModal(true);
                            }}
                            className="flex items-center gap-1.5 py-2.5 px-4 rounded-2xl bg-[#D9B978]/15 hover:bg-[#D9B978]/25 border border-[#D9B978]/40 text-[#D9B978] text-xs font-black transition-all active:scale-95 cursor-pointer shrink-0 md:hidden"
                            title={activeLanguage === 'en' ? 'Download Financial Report (PDF / Excel)' : 'تنزيل وتحميل التقارير المالية (PDF / Excel)'}
                          >
                            <FileDown size={16} strokeWidth={2.5} />
                            <span>{activeLanguage === 'en' ? 'Download Report' : 'تنزيل تقرير'}</span>
                          </button>
                        </div>

                        {transactionsSubView === 'list' ? (
                          <TransactionList 
                              transactions={filteredTransactions} 
                              categories={state.categories} 
                              wallets={state.wallets} 
                              onDelete={handleRequestDeleteTransaction} 
                              onEdit={handleEditTransaction} 
                              currencySymbol={localizedCurrency.symbol}
                              currentCurrencyCode={state.currency.code}
                              currencies={localizedCurrencies}
                              exchangeRates={state.exchangeRates}
                              showFilters 
                              language={activeLanguage}
                              initialWalletId={selectedWalletId}
                              onWalletFilterChange={handleSelectWallet}
                          />
                        ) : (
                          <Analytics 
                              transactions={state.transactions} 
                              categories={state.categories} 
                              wallets={state.wallets}
                              currencySymbol={localizedCurrency.symbol} 
                              onPrint={handlePrint} 
                              currentCurrencyCode={state.currency.code} 
                              exchangeRates={state.exchangeRates} 
                              initialWalletId={selectedWalletId} 
                              onFilterChange={handleSelectWallet} 
                              userName={state.userName}
                              currencies={localizedCurrencies}
                              accountingViewMode={state.accountingViewMode || 'strict_accounting'}
                              onChangeAccountingViewMode={(mode: AccountingViewMode) => setState(p => ({ ...p, accountingViewMode: mode }))}
                          />
                        )}
                    </div>
                )}
                
                {activeTab === 'settings' && (
                    <Settings 
                        {...state} 
                        currency={localizedCurrency}
                        currencies={localizedCurrencies}
                        walletBalances={totals.walletSummaries}
                        appState={state} 
                        onUpdateSettings={(updates) => setState(p => ({...p, ...updates}))} 
                        onAddCurrency={(c) => setState(p => ({...p, currencies: [...p.currencies, c]}))} 
                        onRemoveCurrency={(code) => setState(p => {
                            const nextCurrencies = p.currencies.filter(c => c.code !== code);
                            const nextRates = { ...(p.exchangeRates || {}) };
                            delete nextRates[code];
                            const nextWallets = p.wallets.map(w => w.currencyCode === code ? { ...w, currencyCode: 'SAR' } : w);
                            const nextCurrency = p.currency?.code === code ? (nextCurrencies[0] || { code: 'SAR', name: 'ريال سعودي', symbol: 'ر.س' }) : p.currency;
                            return {
                                ...p,
                                currencies: nextCurrencies,
                                exchangeRates: nextRates,
                                wallets: nextWallets,
                                currency: nextCurrency
                            };
                        })} 
                        onAddWallet={(w) => {
                          const initBal = Number(w.openingBalance ?? (w as any).targetBalance ?? w.currentBalance) || 0;
                          const newWallet: Wallet = {
                            ...w,
                            id: 'w-' + Date.now(),
                            openingBalance: initBal,
                            currentBalance: initBal,
                            balance: initBal,
                            createdAt: new Date().toISOString()
                          };
                          setState(p => ({ ...p, wallets: [...p.wallets, newWallet] }));
                        }} 
                        onUpdateWallet={(id, updates) => setState(p => {
                          const existingWallet = p.wallets.find(w => w.id === id);
                          if (!existingWallet) return p;

                          if (updates.targetBalance !== undefined) {
                            const targetBal = Number(updates.targetBalance) || 0;
                            const currentLive = totals.walletSummaries?.[id]?.currentBalance ?? (Number(existingWallet.currentBalance) || Number(existingWallet.openingBalance) || 0);
                            const diff = targetBal - currentLive;

                            const walletTxs = p.transactions.filter(t => (t.walletId === id || t.destinationWalletId === id) && !t.isDeleted);

                            let nextTransactions = p.transactions;
                            let nextOpening = existingWallet.openingBalance;

                            if (walletTxs.length === 0) {
                              nextOpening = targetBal;
                            } else if (Math.abs(diff) > 0.0001) {
                              const isIncrease = diff > 0;
                              const adjTx: Transaction = {
                                id: 'tx-adj-' + Date.now(),
                                type: 'adjustment',
                                amount: diff,
                                walletId: id,
                                categoryId: 'adjustment',
                                date: formatLocalDateOnly(new Date()),
                                createdAt: new Date().toISOString(),
                                currency: updates.currencyCode || existingWallet.currencyCode,
                                note: isIncrease ? 'تسوية وتصحيح رصيد بالزيادة (جرد فعلي)' : 'تسوية وتصحيح رصيد بالنقصان (جرد فعلي)',
                                description: isIncrease ? 'تسوية رصيد بالزيادة' : 'تسوية رصيد بالنقصان',
                                frequency: 'once',
                                isDeleted: false
                              };
                              nextTransactions = [adjTx, ...p.transactions];
                            }

                            return {
                              ...p,
                              wallets: p.wallets.map(w => w.id === id ? {
                                ...w,
                                ...updates,
                                openingBalance: nextOpening,
                                currentBalance: targetBal,
                                balance: targetBal
                              } : w),
                              transactions: nextTransactions
                            };
                          }

                          return {
                            ...p,
                            wallets: p.wallets.map(w => w.id === id ? { ...w, ...updates } : w)
                          };
                        })}
                        onRemoveWallet={(id) => {
                          if (state.wallets.length <= 1) {
                            showToast(activeLanguage === 'en' ? 'Cannot delete the only wallet' : 'لا يمكن حذف المحفظة الوحيدة المتبقية في التطبيق', 'error');
                            return;
                          }
                          const remaining = state.wallets.filter(w => w.id !== id);
                          const fallbackWallet = remaining[0];
                          setState(p => ({
                            ...p,
                            wallets: remaining,
                            transactions: p.transactions.map(t => {
                              let updated = { ...t };
                              if (updated.walletId === id) updated.walletId = fallbackWallet.id;
                              if (updated.destinationWalletId === id) updated.destinationWalletId = fallbackWallet.id;
                              return updated;
                            }),
                          }));
                          showToast(activeLanguage === 'en' ? 'Wallet removed safely' : 'تم حذف المحفظة وإعادة توجيه معاملاتها بنجاح', 'success');
                        }} 
                        onAddCategory={(c) => setState(p => ({ ...p, categories: [...p.categories, { ...c, id: 'c-' + Date.now() }] }))}
                        onUpdateCategory={(id, updates) => setState(p => ({ ...p, categories: p.categories.map(c => c.id === id ? { ...c, ...updates } : c) }))}
                        onRemoveCategory={(id) => setState(p => ({ ...p, categories: p.categories.filter(c => c.id !== id) }))}
                        onRestore={handleRestoreState} 
                        onClearData={() => setState(p => ({...p, transactions: [], trashTransactions: [], debts: [], budgets: [], subscriptions: [], goals: []}))} 
                        onShowPrivacyPolicy={() => setShowPrivacyPolicy(true)} 
                        onOpenWalkthrough={() => setShowWalkthroughModal(true)}
                        onOpenTrash={() => setShowTrashModal(true)}
                        onOpenReports={() => setShowReportModal(true)}
                        onOpenCurrencySelector={() => setShowCurrencySelector(true)}
                        onSelectCurrency={(curr) => setState(p => {
                          const exists = p.currencies.some(c => c.code === curr.code);
                          const nextCurrencies = exists ? p.currencies : [...p.currencies, curr];
                          return { ...p, currency: curr, currencies: nextCurrencies };
                        })}
                        trashCount={state.trashTransactions?.length || 0}
                        onPrint={handlePrint}
                        onShare={handleShare}
                        onExportExcel={handleExportExcelReport}
                        installPrompt={installPrompt}
                        isUpdateAvailable={isUpdateAvailable}
                        swRegistration={swRegistration}
                    />
                )}
                </React.Suspense>
            </div>
          </div>
        </main>

        {/* Floating Mobile Bottom Dock (< 768px - md:hidden) */}
        <div className={`fixed bottom-0 left-0 right-0 pt-16 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] px-2.5 xs:px-4 flex justify-center pointer-events-none z-50 bg-gradient-to-t from-[#0A0D10] via-[#0A0D10]/80 to-transparent transition-all duration-300 md:hidden ${
          isAnyModalActive || isKeyboardVisible
            ? 'opacity-0 translate-y-24 pointer-events-none invisible' 
            : 'opacity-100 translate-y-0'
        }`}>
            <nav className="pointer-events-auto w-full max-w-lg bg-[#11161C]/96 border border-white/10 flex items-center justify-between px-1.5 xs:px-2.5 py-1.5 rounded-[2rem] shadow-[0_14px_32px_rgba(0,0,0,0.55)] ring-1 ring-white/5">
                <NavButton icon={<LayoutDashboard />} label={t.dashboard} active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
                <NavButton icon={<History />} label={activeLanguage === 'en' ? 'History' : 'السجل'} active={activeTab === 'transactions'} onClick={() => setActiveTab('transactions')} />
                <NavButton icon={<HandCoins />} label={activeLanguage === 'en' ? 'Debts' : 'الديون'} active={activeTab === 'debts'} onClick={() => setActiveTab('debts')} />
                
                <motion.button 
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => { 
                    NativeHaptics.impact('MEDIUM').catch(() => {});
                    setEditingTransaction(null); 
                    setShowAddForm(true); 
                  }}
                  className="w-12 h-12 xs:w-13 xs:h-13 bg-gradient-to-tr from-[#C9A45C] to-[#E2C78C] hover:brightness-110 text-slate-950 rounded-[1.2rem] xs:rounded-[1.35rem] shadow-[0_10px_25px_rgba(217,185,120,0.4)] flex items-center justify-center z-50 border-[3px] xs:border-[3.5px] border-[#11161C] mx-0.5 shrink-0 active:scale-95 transition-transform"
                  title={activeLanguage === 'en' ? 'Add Transaction' : 'إضافة معاملة جديدة'}
                >
                  <Plus size={24} strokeWidth={3.5} />
                </motion.button>

                <NavButton icon={<TrendingUp />} label={activeLanguage === 'en' ? 'Planning' : 'التخطيط'} active={activeTab === 'forecast' || activeTab === 'reports'} onClick={() => setActiveTab('forecast')} />
                <NavButton icon={<SettingsIcon />} label={t.settings || (activeLanguage === 'en' ? 'Settings' : 'الإعدادات')} active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
            </nav>
        </div>

        <React.Suspense fallback={null}>
        <AnimatePresence>
          {showToolsHub && (
            <ToolsHubModal
              isOpen={showToolsHub}
              onClose={() => setShowToolsHub(false)}
              recurringRulesCount={state.recurringRules?.length || 0}
              trashCount={state.trashTransactions?.length || 0}
              onOpenReports={() => { setShowToolsHub(false); setShowReportModal(true); }}
              onOpenForecast={() => { setShowToolsHub(false); setActiveTab('forecast'); }}
              onOpenRecurring={() => setShowRecurringModal(true)}
              onOpenTrash={() => setShowTrashModal(true)}
              onOpenBudgets={() => { setShowToolsHub(false); setActiveTab('budgets'); }}
              onOpenGoals={() => { setShowToolsHub(false); setActiveTab('goals'); }}
              onOpenSubscriptions={() => { setShowToolsHub(false); setActiveTab('subscriptions'); }}
              language={state.language || 'ar'}
            />
          )}
          {showReportModal && (
            <ReportModal
              isOpen={showReportModal}
              onClose={() => setShowReportModal(false)}
              transactions={state.transactions}
              categories={state.categories}
              wallets={state.wallets}
              currencies={localizedCurrencies}
              currentCurrency={localizedCurrency}
              userName={state.userName}
              exchangeRates={state.exchangeRates}
              budgets={state.budgets}
              debts={state.debts}
              goals={state.goals}
              initialType="detailed"
              initialWalletId={selectedWalletId}
              accountingViewMode={state.accountingViewMode || 'strict_accounting'}
              onTriggerPrint={handlePrint}
            />
          )}
          {showTrashModal && (
            <TrashModal
              isOpen={showTrashModal}
              onClose={() => setShowTrashModal(false)}
              trashTransactions={state.trashTransactions || []}
              categories={state.categories}
              wallets={state.wallets}
              onRestore={handleRestoreTransaction}
              onPermanentDelete={handlePermanentDelete}
              onEmptyTrash={handleEmptyTrash}
              language={state.language || 'ar'}
            />
          )}
          {showRecurringModal && (
            <RecurringManagerModal
              isOpen={showRecurringModal}
              onClose={() => setShowRecurringModal(false)}
              rules={state.recurringRules || []}
              wallets={state.wallets}
              categories={state.categories}
              currencies={state.currencies}
              onToggleActive={handleToggleRecurringActive}
              onDeleteRule={handleDeleteRecurringRule}
              onAddRule={handleAddRecurringRule}
              onTriggerCatchup={handleTriggerRecurringCatchup}
              language={state.language || 'ar'}
            />
          )}
          {showAddForm && (
              <TransactionForm 
                categories={state.categories} 
                wallets={state.wallets} 
                walletBalances={totals.walletSummaries}
                transactions={state.transactions}
                debts={state.debts}
                onSubmit={handleSubmitTransaction} 
                onDelete={handleDeleteTransaction}
                onAddDebt={handleAddDebt}
                onUpdateDebt={handleUpdateDebt}
                onPayDebt={handlePayDebt}
                onClose={() => { 
                  setShowAddForm(false); 
                  setEditingTransaction(null); 
                  setFormDefaultType(undefined);
                  setFormPrefillPerson(undefined);
                  setFormPrefillDebtId(undefined);
                  setFormPrefillDebt(null);
                }} 
                initialData={editingTransaction} 
                initialDebt={formPrefillDebt}
                initialPersonName={formPrefillPerson}
                initialDebtId={formPrefillDebtId}
                defaultType={formDefaultType} 
                exchangeRates={state.exchangeRates} 
                isTravelMode={state.isTravelMode || state.showSeparateCurrencies}
                baseCurrency={state.currency}
                language={state.language || 'ar'}
                t={t}
              />
          )}
          {showCurrencySelector && (
            <CurrencySelectorModal
              isOpen={showCurrencySelector}
              onClose={() => setShowCurrencySelector(false)}
              currencies={state.currencies}
              selectedCurrency={state.currency}
              onSelectCurrency={(curr) => setState(p => {
                const exists = p.currencies.some(c => c.code === curr.code);
                const nextCurrencies = exists ? p.currencies : [...p.currencies, curr];
                return { ...p, currency: curr, currencies: nextCurrencies };
              })}
              exchangeRates={state.exchangeRates}
              onOpenSettings={() => setActiveTab('settings')}
              onOpenPortfolioSetup={() => setShowCurrencyOnboarding(true)}
              language={state.language || 'ar'}
              t={t}
            />
          )}
          {showCurrencyOnboarding && (
            <CurrencyOnboardingModal
              isOpen={showCurrencyOnboarding}
              onClose={() => {
                try { localStorage.setItem('thari_currency_portfolio_configured', 'true'); } catch {}
                setShowCurrencyOnboarding(false);
              }}
              currentBaseCurrency={state.currency}
              currentActiveCurrencies={state.currencies}
              onSavePortfolio={(baseCurrency, activeCurrencies) => {
                try { localStorage.setItem('thari_currency_portfolio_configured', 'true'); } catch {}
                setState(p => ({
                  ...p,
                  currency: baseCurrency,
                  currencies: activeCurrencies
                }));
                showToast(
                  state.language === 'en'
                    ? `Base currency set to ${baseCurrency.code} with ${activeCurrencies.length} active currencies`
                    : `تم تحديد ${baseCurrency.name} كعملة أساسية وتفعيل ${activeCurrencies.length} عملات في محفظتك`,
                  'success'
                );
              }}
              language={state.language || 'ar'}
            />
          )}
          {showWalletSelector && (
            <WalletSelectorModal
              isOpen={showWalletSelector}
              onClose={() => setShowWalletSelector(false)}
              wallets={state.wallets}
              selectedWalletId={selectedWalletId}
              onSelectWallet={handleSelectWallet}
              onOpenSettingsWallets={() => setActiveTab('settings')}
              walletBalances={totals.walletSummaries}
              totalLiquidity={allWalletsLiquidityInBase}
              baseCurrencySymbol={localizedCurrency.symbol}
              language={state.language || 'ar'}
              t={t}
            />
          )}

          {showSmartAlertsDrawer && (
            <SmartAlertsDrawer
              isOpen={showSmartAlertsDrawer}
              onClose={() => setShowSmartAlertsDrawer(false)}
              budgets={state.budgets}
              transactions={state.transactions}
              debts={state.debts}
              wallets={state.wallets}
              walletBalances={totals.walletSummaries}
              categories={state.categories}
              currentCurrency={state.currency}
              exchangeRates={state.exchangeRates}
              dismissedAlertIds={dismissedAlertIds}
              precomputedAlerts={activeSmartAlerts}
              onDismissAlert={handleDismissAlert}
              onOpenPayDebt={(debt) => {
                setShowSmartAlertsDrawer(false);
                setEditingTransaction(null);
                setFormPrefillDebtId(debt.id);
                setFormPrefillPerson(debt.personName);
                setFormPrefillDebt(debt);
                setFormDefaultType('debt_repayment');
                setShowAddForm(true);
              }}
              onOpenAdjustBudget={() => {
                setShowSmartAlertsDrawer(false);
                setActiveTab('budgets');
              }}
              onNavigateToTab={(tab) => {
                setShowSmartAlertsDrawer(false);
                if (tab === 'debts' || tab === 'budgets' || tab === 'dashboard' || tab === 'forecast' || tab === 'reports') {
                  setActiveTab(tab as TabType);
                }
              }}
            />
          )}

          {showWalkthroughModal && (
            <OnboardingGuideModal
              isOpen={showWalkthroughModal}
              onClose={() => {
                setShowWalkthroughModal(false);
                setState(p => ({ ...p, hasSeenWalkthrough: true }));
                try { localStorage.setItem('thari_walkthrough_seen_v1', 'true'); } catch (e) {}
              }}
              onFinish={() => {
                setShowWalkthroughModal(false);
                setState(p => ({ ...p, hasSeenWalkthrough: true }));
                try { localStorage.setItem('thari_walkthrough_seen_v1', 'true'); } catch (e) {}
                showToast(state.language === 'en' ? 'Welcome to Thari! Start by adding your first wallet or transaction.' : 'مرحباً بك في ثَـري! ابدأ الآن بإضافة محفظتك أو تسجيل أول عملية.', 'success');
              }}
            />
          )}

          {Boolean(transactionToDelete) && (
            <ConfirmDeleteModal
              isOpen={Boolean(transactionToDelete)}
              transaction={transactionToDelete}
              onClose={() => setTransactionToDelete(null)}
              onConfirm={handleConfirmDeleteTransaction}
              walletName={state.wallets.find(w => w.id === transactionToDelete?.walletId)?.name}
              destWalletName={state.wallets.find(w => w.id === transactionToDelete?.destinationWalletId)?.name}
              categoryName={state.categories.find(c => c.id === transactionToDelete?.categoryId)?.name}
              language={activeLanguage}
            />
          )}
        </AnimatePresence>
        </React.Suspense>

        <GlobalToast />
        </div>
      </div>
    </div>
  );
};

const NavButton = React.memo(({ icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) => (
  <button 
    type="button"
    onClick={() => {
      NativeHaptics.selection().catch(() => {});
      onClick();
    }} 
    aria-label={label}
    className={`flex flex-col items-center justify-center gap-1 transition-transform duration-100 active:scale-90 flex-1 min-w-[44px] xs:min-w-[50px] py-1 group cursor-pointer select-none ${active ? 'text-[#D9B978]' : 'text-slate-300'}`}
  >
    <div className={`p-2 rounded-2xl transition-colors duration-150 relative ${active ? 'bg-gradient-to-b from-[#D9B978]/25 to-[#D9B978]/10 text-[#D9B978] shadow-[0_0_15px_rgba(217,185,120,0.3)] border border-[#D9B978]/40' : 'bg-white/[0.03] group-hover:bg-white/10 border border-transparent'}`}>
        {React.cloneElement(icon, { size: 20, strokeWidth: active ? 2.5 : 2 })}
        {active && (
          <div 
            className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-4 h-1 bg-[#D9B978] rounded-full shadow-[0_0_10px_#D9B978]" 
          />
        )}
    </div>
    <span className={`text-[10px] xs:text-[11px] font-black tracking-tight transition-colors duration-150 truncate max-w-[84px] text-center ${active ? 'text-[#D9B978]' : 'text-slate-300'}`}>{label}</span>
  </button>
));

export default App;
