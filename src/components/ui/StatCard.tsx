import React from 'react';
import { cn } from '../../utils/cn';

export interface StatCardProps {
  title: string;
  value: React.ReactNode;
  subtitle?: string;
  icon?: React.ComponentType<{ className?: string }>;
  delta?: {
    value: string;
    isPositive?: boolean;
    isNeutral?: boolean;
  };
  variant?: 'default' | 'blue' | 'emerald' | 'amber' | 'rose' | 'purple';
  className?: string;
  tooltip?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  delta,
  variant = 'default',
  className,
  tooltip,
}) => {
  const iconColors = {
    default: 'text-blue-400 bg-blue-950/60 border-blue-500/30',
    blue: 'text-blue-400 bg-blue-950/60 border-blue-500/30',
    emerald: 'text-emerald-400 bg-emerald-950/60 border-emerald-500/30',
    amber: 'text-amber-400 bg-amber-950/60 border-amber-500/30',
    rose: 'text-rose-400 bg-rose-950/60 border-rose-500/30',
    purple: 'text-purple-400 bg-purple-950/60 border-purple-500/30',
  };

  return (
    <div
      title={tooltip}
      className={cn(
        'bg-[#121824] hover:bg-[#161f2e] border border-[#232f42] hover:border-[#334466] p-3.5 sm:p-4 rounded-2xl shadow-sm transition-all duration-150 flex flex-col justify-between select-none group',
        className
      )}
    >
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider truncate">
          {title}
        </span>
        {Icon && (
          <div className={cn('p-1.5 rounded-lg border shrink-0 transition-transform group-hover:scale-110', iconColors[variant])}>
            <Icon className="w-3.5 h-3.5" />
          </div>
        )}
      </div>


      <div>
        <div className="text-base sm:text-lg lg:text-xl font-mono font-bold text-white tracking-tight leading-none">
          {value}
        </div>

        <div className="flex items-center justify-between gap-2 mt-2 pt-1.5 border-t border-[#1e293b]/60 text-[10px]">
          {subtitle && <span className="text-slate-400 truncate">{subtitle}</span>}
          {delta && (
            <span
              className={cn(
                'font-mono font-bold shrink-0 ml-auto px-1.5 py-0.2 rounded text-[10px]',
                delta.isNeutral
                  ? 'text-slate-400 bg-[#1e283d]'
                  : delta.isPositive
                  ? 'text-emerald-400 bg-emerald-950/80'
                  : 'text-rose-400 bg-rose-950/80'
              )}
            >
              {delta.value}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
