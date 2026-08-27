import React from 'react';
import { cn } from '../../utils/cn';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'secondary' | 'success' | 'warning' | 'destructive' | 'outline' | 'p5' | 'glow' | 'cyber';
  size?: 'xs' | 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = 'default',
  size = 'sm',
  children,
  ...props
}) => {
  const variants = {
    default: 'bg-[#1e283d] text-slate-200 border border-[#334466]',
    secondary: 'bg-[#0f1523] text-slate-300 border border-[#232f42]',
    success: 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 shadow-sm shadow-emerald-950/40',
    warning: 'bg-amber-950/80 text-amber-300 border border-amber-500/40 shadow-sm shadow-amber-950/40',
    destructive: 'bg-rose-950/80 text-rose-300 border border-rose-500/40 shadow-sm shadow-rose-950/40',
    outline: 'bg-transparent text-slate-300 border border-slate-600',
    p5: 'bg-amber-950/90 text-amber-300 border border-amber-400/60 font-mono font-bold shadow-[0_0_12px_rgba(245,158,11,0.25)]',
    glow: 'bg-blue-950/80 text-blue-300 border border-blue-400/50 shadow-[0_0_12px_rgba(59,130,246,0.3)] font-mono',
    cyber: 'bg-cyan-950/80 text-cyan-300 border border-cyan-400/50 shadow-[0_0_12px_rgba(6,182,212,0.3)] font-mono',
  };

  const sizes = {
    xs: 'text-[9px] px-1.5 py-0.2 rounded font-mono',
    sm: 'text-[10px] px-2 py-0.5 rounded-md font-mono font-semibold',
    md: 'text-xs px-2.5 py-1 rounded-lg font-mono font-bold',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 leading-none select-none tracking-wide',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};
