import React from 'react';
import { cn } from '../../utils/cn';

export interface SeparatorProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: 'horizontal' | 'vertical';
  label?: string;
}

export const Separator: React.FC<SeparatorProps> = ({
  orientation = 'horizontal',
  label,
  className,
  ...props
}) => {
  if (orientation === 'vertical') {
    return (
      <div
        className={cn('w-[1px] bg-[#232f42] self-stretch mx-2 shrink-0', className)}
        {...props}
      />
    );
  }

  if (label) {
    return (
      <div className={cn('flex items-center gap-3 my-3 select-none', className)} {...props}>
        <div className="flex-1 h-[1px] bg-[#232f42]" />
        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500">
          {label}
        </span>
        <div className="flex-1 h-[1px] bg-[#232f42]" />
      </div>
    );
  }

  return (
    <div
      className={cn('h-[1px] bg-[#232f42] w-full my-3', className)}
      {...props}
    />
  );
};

