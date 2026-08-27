import React from 'react';
import { 
  CheckCircle2, 
  AlertTriangle, 
  Info, 
  X, 
  Sparkles, 
  Swords, 
  Ban, 
  HeartHandshake 
} from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  title: string;
  message: string;
  iconType?: 'treaty' | 'war' | 'sanction' | 'policy' | 'default';
}

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      {toasts.map(toast => {
        const isSuccess = toast.type === 'success';
        const isWarning = toast.type === 'warning';
        const isError = toast.type === 'error';

        const style = isSuccess
          ? 'bg-[#0f231c] border-emerald-500/50 text-emerald-100 shadow-emerald-950/50'
          : isWarning
          ? 'bg-[#261c0e] border-amber-500/50 text-amber-100 shadow-amber-950/50'
          : isError
          ? 'bg-[#281318] border-rose-500/50 text-rose-100 shadow-rose-950/50'
          : 'bg-[#121c2e] border-blue-500/50 text-blue-100 shadow-blue-950/50';

        const Icon = 
          toast.iconType === 'treaty' ? HeartHandshake :
          toast.iconType === 'war' ? Swords :
          toast.iconType === 'sanction' ? Ban :
          toast.iconType === 'policy' ? Sparkles :
          isSuccess ? CheckCircle2 :
          isWarning ? AlertTriangle :
          isError ? AlertTriangle : Info;


        const iconColor = 
          isSuccess ? 'text-emerald-400' :
          isWarning ? 'text-amber-400' :
          isError ? 'text-rose-400' : 'text-blue-400';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto p-3.5 rounded-xl border backdrop-blur-md shadow-2xl flex items-start gap-3 transition-all duration-300 animate-in slide-in-from-bottom-5 ${style}`}
          >
            <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconColor}`} />
            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-bold text-white leading-tight">{toast.title}</h4>
              <p className="text-[11px] opacity-90 mt-0.5 leading-snug break-words">{toast.message}</p>
            </div>
            <button
              onClick={() => onDismiss(toast.id)}
              className="p-1 rounded-md opacity-60 hover:opacity-100 text-white transition shrink-0"
              title="Fechar notificação"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
