import React from 'react';
import { cn } from '../../utils/cn';
import { soundManager } from '../../utils/audio';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'glow' | 'tactical' | 'success';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'icon';
  soundEffect?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'md', soundEffect = true, onClick, children, disabled, ...props }, ref) => {
    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (!disabled && soundEffect) {
        soundManager.playClick();
      }
      onClick?.(e);
    };

    const variants = {
      default: 'bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-900/30 border border-blue-400/30 active:scale-95',
      secondary: 'bg-[#1e283d] hover:bg-[#2a3752] text-slate-200 hover:text-white border border-[#334466] active:scale-95',
      outline: 'bg-transparent hover:bg-white/5 text-slate-300 hover:text-white border border-[#303c50] hover:border-slate-400 active:scale-95',
      ghost: 'bg-transparent hover:bg-[#1e283d]/60 text-slate-300 hover:text-white border border-transparent active:scale-95',
      destructive: 'bg-rose-950/80 hover:bg-rose-900 text-rose-200 border border-rose-500/50 shadow-sm shadow-rose-950/40 active:scale-95',
      glow: 'bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_20px_rgba(59,130,246,0.5)] border border-blue-300/50 active:scale-95',
      tactical: 'bg-[#0f172a] hover:bg-[#1e293b] text-cyan-300 border border-cyan-500/40 font-mono tracking-wider shadow-sm uppercase active:scale-95',
      success: 'bg-emerald-700 hover:bg-emerald-600 text-white shadow-md shadow-emerald-950/30 border border-emerald-400/30 active:scale-95',
    };

    const sizes = {
      xs: 'px-2 py-0.5 text-[10px] rounded-md gap-1',
      sm: 'px-2.5 py-1 text-xs rounded-lg gap-1.5',
      md: 'px-3.5 py-2 text-xs font-semibold rounded-xl gap-2',
      lg: 'px-5 py-2.5 text-sm font-bold rounded-xl gap-2.5',
      icon: 'p-2 rounded-xl justify-center items-center',
    };

    return (
      <button
        ref={ref}
        disabled={disabled}
        onClick={handleClick}
        className={cn(
          'inline-flex items-center justify-center font-sans tracking-wide transition-all duration-150 select-none outline-none focus-visible:ring-2 focus-visible:ring-blue-400/50 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);
Button.displayName = 'Button';
