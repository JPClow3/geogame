import React, { useState } from 'react';
import { 
  Bell, 
  X, 
  AlertTriangle, 
  AlertOctagon, 
  Info, 
  Clock, 
  ArrowRight, 
  TrendingDown, 
  ShieldAlert, 
  Coins, 
  ScrollText, 
  Globe2, 
  CheckCircle2 
} from 'lucide-react';
import { useGame } from '../../context/GameContext';
import { GameAlert, AlertSeverity } from '../../types/game';
import { soundManager } from '../../utils/audio';
import { ActiveTab } from './Sidebar';

interface AlertCenterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateTab: (tab: ActiveTab) => void;
}

export const AlertCenterDrawer: React.FC<AlertCenterDrawerProps> = ({ isOpen, onClose, onNavigateTab }) => {
  const { state } = useGame();
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [filterSeverity, setFilterSeverity] = useState<AlertSeverity | 'all'>('all');

  if (!isOpen) return null;

  const rawAlerts: GameAlert[] = state.activeAlerts || [];
  const activeAlerts = rawAlerts.filter((a: GameAlert) => !dismissedIds.includes(a.id));
  const dismissAlert = (id: string) => setDismissedIds(prev => [...prev, id]);

  const filteredAlerts = activeAlerts.filter((a: GameAlert) => {
    if (filterSeverity === 'all') return true;
    return a.severity === filterSeverity;
  });

  const criticalCount = activeAlerts.filter((a: GameAlert) => a.severity === 'critical').length;
  const warningCount = activeAlerts.filter((a: GameAlert) => a.severity === 'warning').length;
  const infoCount = activeAlerts.filter((a: GameAlert) => a.severity === 'info').length;

  const getCategoryIcon = (category: GameAlert['category']) => {
    switch (category) {
      case 'election':
        return <ScrollText className="w-4 h-4 text-purple-400" />;
      case 'economy':
        return <TrendingDown className="w-4 h-4 text-amber-400" />;
      case 'resource':
        return <Coins className="w-4 h-4 text-emerald-400" />;
      case 'military':
      case 'stability':
        return <ShieldAlert className="w-4 h-4 text-rose-400" />;
      case 'diplomacy':
        return <Globe2 className="w-4 h-4 text-blue-400" />;
      default:
        return <Bell className="w-4 h-4 text-slate-400" />;
    }
  };

  const getSeverityBadge = (severity: AlertSeverity) => {
    switch (severity) {
      case 'critical':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-950/80 text-rose-300 border border-rose-500/40 flex items-center gap-1 animate-pulse">
            <AlertOctagon className="w-3 h-3 text-rose-400" />
            CRÍTICO
          </span>
        );
      case 'warning':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-950/80 text-amber-300 border border-amber-500/40 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 text-amber-400" />
            ATENÇÃO
          </span>
        );
      case 'info':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-blue-950/80 text-blue-300 border border-blue-500/40 flex items-center gap-1">
            <Info className="w-3 h-3 text-blue-400" />
            INFORMAÇÃO
          </span>
        );
    }
  };

  const handleActionClick = (targetTab?: GameAlert['targetTab']) => {
    soundManager.playClick();
    if (targetTab) {
      onNavigateTab(targetTab as ActiveTab);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-[#161b22] border-l border-[#30363d] h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-300">
        {/* Header do Drawer */}
        <div className="p-4 bg-[#0d1117] border-b border-[#30363d] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-400">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider font-sans flex items-center gap-2">
                <span>Central de Alertas & Prazos</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-900/60 text-blue-300 font-mono border border-blue-500/30">
                  {activeAlerts.length}
                </span>
              </h2>
              <p className="text-[10px] text-slate-400 font-mono">
                Monitoramento Estratégico de Riscos e Vencimentos
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              soundManager.playClick();
              onClose();
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#21262d] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Barra de Filtros */}
        <div className="px-4 py-2.5 bg-[#0d1117]/80 border-b border-[#30363d] flex items-center gap-1.5 overflow-x-auto text-xs">
          <button
            onClick={() => {
              soundManager.playClick();
              setFilterSeverity('all');
            }}
            className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-semibold transition ${
              filterSeverity === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-[#21262d] text-slate-300 hover:bg-[#30363d]'
            }`}
          >
            Todos ({activeAlerts.length})
          </button>

          <button
            onClick={() => {
              soundManager.playClick();
              setFilterSeverity('critical');
            }}
            className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-semibold transition ${
              filterSeverity === 'critical'
                ? 'bg-rose-600 text-white'
                : 'bg-rose-950/40 text-rose-300 hover:bg-rose-900/50 border border-rose-500/20'
            }`}
          >
            Críticos ({criticalCount})
          </button>

          <button
            onClick={() => {
              soundManager.playClick();
              setFilterSeverity('warning');
            }}
            className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-semibold transition ${
              filterSeverity === 'warning'
                ? 'bg-amber-600 text-white'
                : 'bg-amber-950/40 text-amber-300 hover:bg-amber-900/50 border border-amber-500/20'
            }`}
          >
            Avisos ({warningCount})
          </button>

          <button
            onClick={() => {
              soundManager.playClick();
              setFilterSeverity('info');
            }}
            className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-semibold transition ${
              filterSeverity === 'info'
                ? 'bg-blue-600 text-white'
                : 'bg-blue-950/40 text-blue-300 hover:bg-blue-900/50 border border-blue-500/20'
            }`}
          >
            Info ({infoCount})
          </button>
        </div>

        {/* Lista de Alertas */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
          {filteredAlerts.length === 0 ? (
            <div className="text-center py-12 px-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-3 opacity-60" />
              <h3 className="text-sm font-bold text-slate-200">Nenhum Alerta Ativo</h3>
              <p className="text-xs text-slate-400 mt-1">
                Todas as métricas governamentais, prazos eleitorais e reservas estratégicas estão sob controle.
              </p>
            </div>
          ) : (
            filteredAlerts.map((alert: GameAlert) => {
              const isCrit = alert.severity === 'critical';
              const isWarn = alert.severity === 'warning';

              return (
                <div
                  key={alert.id}
                  className={`p-3.5 rounded-xl border transition-all ${
                    isCrit
                      ? 'bg-rose-950/20 border-rose-500/40 hover:border-rose-500/70 shadow-sm'
                      : isWarn
                        ? 'bg-amber-950/20 border-amber-500/40 hover:border-amber-500/70 shadow-sm'
                        : 'bg-[#0d1117] border-[#30363d] hover:border-[#484f58]'
                  }`}
                >
                  {/* Topo do Card */}
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-1.5">
                      {getCategoryIcon(alert.category)}
                      <span className="text-[10px] font-mono font-bold uppercase text-slate-400">
                        {alert.category}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {getSeverityBadge(alert.severity)}
                      <button
                        onClick={() => dismissAlert(alert.id)}
                        className="text-slate-400 hover:text-slate-200 p-0.5 rounded transition"
                        title="Dispensar alerta"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Título & Mensagem */}
                  <h4 className="text-xs font-bold text-white mb-1">{alert.title}</h4>
                  <p className="text-[11px] text-slate-300 leading-relaxed mb-2.5">
                    {alert.message}
                  </p>

                  {/* Detalhes de Prazo / Métrica */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#30363d]/60 text-[10px]">
                    {typeof alert.deadlineInMonths === 'number' ? (
                      <div className="flex items-center gap-1 font-mono text-purple-300 font-semibold bg-purple-950/50 px-2 py-0.5 rounded border border-purple-500/30">
                        <Clock className="w-3 h-3" />
                        <span>Prazo: {alert.deadlineInMonths} {alert.deadlineInMonths === 1 ? 'mês' : 'meses'}</span>
                      </div>
                    ) : alert.metricValue !== undefined ? (
                      <div className="font-mono text-slate-400">
                        Nível Atual: <strong className="text-white">{alert.metricValue.toFixed(1)}</strong>
                        {alert.metricTarget !== undefined && (
                          <span> (Meta: {alert.metricTarget})</span>
                        )}
                      </div>
                    ) : <div />}

                    {/* Botão de Ação Rápida */}
                    {alert.targetTab && (
                      <button
                        onClick={() => handleActionClick(alert.targetTab)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600/30 hover:bg-blue-600 text-blue-300 hover:text-white font-semibold transition border border-blue-500/30 active:scale-95"
                      >
                        <span>Gerenciar</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Rodapé informativo */}
        <div className="p-3 bg-[#0d1117] border-t border-[#30363d] text-[10px] text-slate-400 text-center font-mono">
          Os alertas são recalculados automaticamente a cada virada de turno.
        </div>
      </div>
    </div>
  );
};
