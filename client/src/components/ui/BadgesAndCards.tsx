import React from 'react';
import { AlertTriangle, Info, Loader2 } from 'lucide-react';

export const StatCard: React.FC<{
  label: string;
  value: string | number;
  sublabel?: string;
  icon?: React.ReactNode;
  accent?: 'indigo' | 'cyan' | 'emerald' | 'amber';
}> = ({ label, value, sublabel, icon, accent = 'indigo' }) => {
  const accentMap = {
    indigo: 'text-[#6366F1] bg-[#6366F1]/10',
    cyan: 'text-[#06B6D4] bg-[#06B6D4]/10',
    emerald: 'text-[#10B981] bg-[#10B981]/10',
    amber: 'text-[#F59E0B] bg-[#F59E0B]/10',
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 shadow-card transition-all hover:border-slate-300 dark:hover:border-slate-700">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-2 font-display text-2xl font-bold text-[#111827] dark:text-white">{value}</p>
          {sublabel && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{sublabel}</p>}
        </div>
        {icon && <div className={`rounded-lg p-2.5 ${accentMap[accent]}`}>{icon}</div>}
      </div>
    </div>
  );
};

export const DemoModeBanner: React.FC<{ message?: string }> = ({ message }) => (
  <div className="flex items-start gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
    <div>
      <span className="font-semibold">Demo Mode Active:</span>{' '}
      {message ||
        'Using deterministic sample AI/benchmark responses because no live LLM API key is configured in the server .env.'}
    </div>
  </div>
);

export const ProvenanceBadge: React.FC<{ type: 'verified' | 'historical' | 'estimated' }> = ({ type }) => {
  const styles = {
    verified: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    historical: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
    estimated: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize ${styles[type]}`}>
      <Info className="h-3 w-3" />
      {type}
    </span>
  );
};

export const LoadingSpinner: React.FC<{ label?: string }> = ({ label = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center py-12 text-slate-500 dark:text-slate-400">
    <Loader2 className="h-7 w-7 animate-spin text-[#6366F1]" />
    <p className="mt-3 text-sm">{label}</p>
  </div>
);

export const EmptyState: React.FC<{ title: string; description: string; action?: React.ReactNode }> = ({
  title,
  description,
  action,
}) => (
  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-[#111827]/50 p-10 text-center">
    <h3 className="font-display text-base font-semibold text-[#111827] dark:text-white">{title}</h3>
    <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);
