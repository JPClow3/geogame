import React from 'react';
import { cn } from '../../utils/cn';
import { soundManager } from '../../utils/audio';

export interface TabOption<T extends string = string> {
  id: T;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  badge?: React.ReactNode;
}

export interface TabsProps<T extends string = string> {
  options: TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
  variant?: 'segmented' | 'underline';
}

export function Tabs<T extends string = string>({
  options,
  value,
  onChange,
  className,
  variant = 'segmented',
}: TabsProps<T>) {
  const handleSelect = (id: T) => {
    soundManager.playClick();
    onChange(id);
  };

  if (variant === 'segmented') {
    return (
      <div className={cn('inline-flex items-center gap-1 bg-[#0d131f] p-1 rounded-xl border border-[#232f42] select-none overflow-x-auto max-w-full custom-scrollbar', className)}>
        {options.map(opt => {
          const Icon = opt.icon;
          const isActive = value === opt.id;

          return (
            <button
              key={opt.id}
              onClick={() => handleSelect(opt.id)}
              className={cn(
                'flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all duration-150 cursor-pointer outline-none whitespace-nowrap',
                isActive
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-950/50 font-bold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#161f2e]'
              )}
            >
              {Icon && <Icon className={cn('w-3.5 h-3.5', isActive ? 'text-white' : 'text-slate-400')} />}
              <span>{opt.label}</span>
              {opt.badge && (
                <span className={cn('text-[9px] px-1.5 py-0.2 rounded font-mono', isActive ? 'bg-blue-800 text-blue-100' : 'bg-[#1e283d] text-slate-300')}>
                  {opt.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className={cn('flex items-center gap-2 border-b border-[#232f42] pb-2 select-none overflow-x-auto custom-scrollbar', className)}>
      {options.map(opt => {
        const Icon = opt.icon;
        const isActive = value === opt.id;

        return (
          <button
            key={opt.id}
            onClick={() => handleSelect(opt.id)}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-150 cursor-pointer whitespace-nowrap',
              isActive
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-[#121824]'
            )}
          >
            {Icon && <Icon className="w-4 h-4" />}
            <span>{opt.label}</span>
            {opt.badge && (
              <span className={cn('text-[10px] px-1.5 py-0.2 rounded font-mono', isActive ? 'bg-blue-800 text-white' : 'bg-[#1e283d] text-slate-300')}>
                {opt.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}