import React from 'react';
import { TrendingUp, AlertTriangle, PieChart, Sparkles, ShieldCheck, Info, LucideIcon } from 'lucide-react';
import { FinancialInsight, InsightSeverity } from '../utils/insights';

interface FinancialInsightsProps {
  insights: FinancialInsight[];
  language?: 'ar' | 'en';
}

const SEVERITY_STYLES: Record<InsightSeverity, { border: string; bg: string; icon: string }> = {
  positive: {
    border: 'border-[#8EB9A7]/30',
    bg: 'bg-[#8EB9A7]/[0.07]',
    icon: 'text-[#8EB9A7]',
  },
  warning: {
    border: 'border-[#D4836A]/30',
    bg: 'bg-[#D4836A]/[0.07]',
    icon: 'text-[#D4836A]',
  },
  neutral: {
    border: 'border-[#D9B978]/25',
    bg: 'bg-[#D9B978]/[0.06]',
    icon: 'text-[#D9B978]',
  },
};

const ICONS: Record<FinancialInsight['icon'], LucideIcon> = {
  TrendingUp,
  AlertTriangle,
  PieChart,
  Sparkles,
  ShieldCheck,
  Info,
};

/**
 * Quiet, data-driven insight chips for the dashboard.
 * Renders nothing when there are no insights (e.g. a brand-new account).
 */
export const FinancialInsights: React.FC<FinancialInsightsProps> = ({ insights, language = 'ar' }) => {
  if (!insights || insights.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      {insights.map(insight => {
        const style = SEVERITY_STYLES[insight.severity];
        const Icon = ICONS[insight.icon] || Info;
        const text = language === 'en' ? insight.textEn : insight.textAr;
        return (
          <div
            key={insight.id}
            className={`flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl border ${style.border} ${style.bg}`}
          >
            <Icon size={15} className={`${style.icon} shrink-0 mt-0.5`} />
            <p className="text-[11.5px] sm:text-xs font-bold text-slate-300 leading-relaxed min-w-0">
              {text}
            </p>
          </div>
        );
      })}
    </div>
  );
};
