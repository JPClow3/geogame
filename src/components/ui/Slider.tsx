import React from 'react';
import { cn } from '../../utils/cn';

export interface SliderProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  valueDisplay?: string | number;
  description?: string;
  icon?: React.ComponentType<{ className?: string }>;
  accentColor?: 'blue' | 'emerald' | 'amber' | 'rose' | 'purple';
}

export const Slider: React.FC<SliderProps> = ({
  label,
  valueDisplay,
  description,
  icon: Icon,
  accentColor = 'blue',
  className,
  value,
  min = 0,
  max = 100,
  ...props
}) => {
  const numVal = typeof value === 'number' ? value : parseFloat(value as string) || 0;
  const numMin = typeof min === 'number' ? min : parseFloat(min as string) || 0;
  const numMax = typeof max === 'number' ? max : parseFloat(max as string) || 100;
  const percentage = Math.min(100, Math.max(0, ((numVal - numMin) / (numMax - numMin)) * 100));

  const fillColors = {
    blue: '#3b82f6',
    emerald: '#10b981',
    amber: '#f59e0b',
    rose: '#f43f5e',
    purple: '#a855f7',
  };

  return (
    <div className={cn('space-y-1.5 select-none', className)}>
      <div className="flex items-center justify-between text-xs gap-2">
        <span className="text-slate-300 font-medium flex items-center gap-1.5 truncate">
          {Icon && <Icon className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
          <span className="truncate">{label}</span>
        </span>
        {valueDisplay !== undefined && (
          <span className="font-mono font-bold text-white shrink-0 bg-[#0d131f] px-2 py-0.5 rounded-md border border-[#232f42]">
            {valueDisplay}
          </span>
        )}
      </div>

      <div className="relative flex items-center py-1">
        <input
          type="range"
          value={value}
          min={min}
          max={max}
          className="w-full h-1.5 bg-[#182233] rounded-lg appearance-none cursor-pointer z-10"
          style={{
            background: `linear-gradient(to right, ${fillColors[accentColor]} 0%, ${fillColors[accentColor]} ${percentage}%, #182233 ${percentage}%, #182233 100%)`
          }}
          {...props}
        />
      </div>

      {description && (
        <p className="text-[10px] text-slate-400 leading-tight">{description}</p>
      )}
    </div>
  );
};

