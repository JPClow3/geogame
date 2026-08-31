import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useGame } from '../../context/GameContext';
import { 
  Shield, 
  TrendingUp, 
  DollarSign, 
  Percent, 
  Users, 
  Flame, 
  Play, 
  Pause, 
  FastForward, 
  ChevronDown, 
  Settings,
  Bell,
  Sparkles,
  Gauge
} from 'lucide-react';

import { formatCurrency, getMonthName, getDefconColor } from '../../utils/formatters';
import { Flag } from '../common/Flag';
import { soundManager } from '../../utils/audio';
import { GameAlert } from '../../types/game';
import { SettingsModal } from '../modals/SettingsModal';
import { FastForwardModal } from '../modals/FastForwardModal';
import { AlertCenterDrawer } from './AlertCenterDrawer';

const SPEED_INTERVALS: Record<string, number> = {
  '1x': 3500,
  '2x': 2000,
  '4x': 1000,
  '8x': 500,
};

export const Header: React.FC = () => {
  const { 
    state, 
    nextTurn, 
    setDefcon,
    activeAlerts,
    isAlertDrawerOpen,
    setIsAlertDrawerOpen,
    isFastForwardModalOpen,
    setIsFastForwardModalOpen,
    simulationSpeed,
    setSimulationSpeed,
    pauseOnCrisis,
    setActiveTab,
  } = useGame();
  
  const player = state.countries[state.playerCountryId];
  const [showDefconMenu, setShowDefconMenu] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);

  const defconRef = useRef<HTMLDivElement>(null);
  const speedRef = useRef<HTMLDivElement>(null);

  // Close menus on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (defconRef.current && !defconRef.current.contains(e.target as Node)) {
        setShowDefconMenu(false);
      }
      if (speedRef.current && !speedRef.current.contains(e.target as Node)) {
        setShowSpeedMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const hasCriticalAlert = useMemo(() => {
    return (activeAlerts || []).some((a: GameAlert) => a.severity === 'critical');
  }, [activeAlerts]);

  // Auto-play ticker com velocidade configurável e salvaguardas
  useEffect(() => {
    if (!isAutoPlaying || state.gameOver) {
      return;
    }

    if (pauseOnCrisis && (state.currentEvent || state.turnDebrief)) {
      setIsAutoPlaying(false);
      return;
    }

    const intervalMs = SPEED_INTERVALS[simulationSpeed] || 3500;
    const timer = setInterval(() => {
      nextTurn();
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isAutoPlaying, state.currentEvent, state.turnDebrief, state.gameOver, simulationSpeed, pauseOnCrisis, nextTurn]);

  if (!player) return null;

  const defconStyle = getDefconColor(player.defcon);

  const toggleAutoPlay = () => {
    soundManager.playClick();
    setIsAutoPlaying(!isAutoPlaying);
  };

  return (
    <header className="command-header bg-[#121824] border-b border-[#232f42] px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 select-none relative z-30 shadow-md">
      {/* 1. Identificação do País e Líder */}
      <div className="header-identity flex items-center gap-2.5 sm:gap-3 shrink-0">
        <Flag countryId={player.id} countryName={player.name} size="lg" className="shadow-md shrink-0" />
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <h1 className="text-xs sm:text-sm md:text-base font-bold text-white tracking-tight uppercase font-sans truncate max-w-[140px] sm:max-w-[200px]">
              {player.name}
            </h1>
            <span className="text-[9px] sm:text-[10px] px-1.5 py-0.2 rounded-md bg-[#0d131f] text-slate-300 border border-[#232f42] font-mono shrink-0">
              {player.regimeType}
            </span>
          </div>
          <p className="header-leader text-[11px] sm:text-xs text-slate-400 font-medium leading-none mt-0.5 truncate max-w-[150px] sm:max-w-[220px]">
            {player.leaderName}
          </p>
        </div>
      </div>

      {/* 2. Data do Jogo & Turno */}
      <div className="header-date flex items-center gap-2.5 bg-[#0d131f] px-3 py-1.5 rounded-xl border border-[#232f42] shrink-0">
        <div className="text-center">
          <div className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold leading-none">DATA</div>
          <div className="text-xs font-mono font-bold text-slate-100 mt-0.5 tabular-nums">
            <span className="date-long">{getMonthName(state.gameDate.month)} {state.gameDate.year}</span>
            <span className="date-short hidden">{getMonthName(state.gameDate.month).slice(0, 3)} {state.gameDate.year}</span>
          </div>
        </div>
        <div className="w-[1px] h-6 bg-[#232f42]" />
        <div className="text-center">
          <div className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold leading-none">TURNO</div>
          <div className="text-xs font-mono font-bold text-blue-400 mt-0.5 tabular-nums">
            #{state.turnCount}
          </div>
        </div>
      </div>

      {/* 3. Indicador DEFCON Interativo */}
      <div className="header-defcon relative shrink-0" ref={defconRef}>
        <button
          onClick={() => {
            soundManager.playClick();
            setShowDefconMenu(!showDefconMenu);
          }}
          className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl border font-mono font-bold text-xs transition-all shadow-sm active:scale-95 cursor-pointer ${defconStyle.bg} ${defconStyle.text} ${defconStyle.border}`}
          title="Nível de Prontidão e Defesa Nacional (Clique para alterar)"
        >
          <Shield className="w-3.5 h-3.5 shrink-0" />
          <span>DEFCON {player.defcon}</span>
          <ChevronDown className={`w-3 h-3 opacity-70 transition-transform ${showDefconMenu ? 'rotate-180' : ''}`} />
        </button>

        {showDefconMenu && (
          <div className="header-defcon-menu absolute top-full mt-1.5 left-0 w-64 bg-[#121824] border border-[#232f42] rounded-xl p-2 shadow-2xl z-50 animate-in fade-in zoom-in-95">
            <div className="text-[10px] font-bold text-slate-400 px-2 py-1 uppercase tracking-wider border-b border-[#232f42] mb-1">
              Doutrina de Prontidão (DEFCON)
            </div>
            {([5, 4, 3, 2, 1] as const).map(lvl => {
              const info = getDefconColor(lvl);
              return (
                <button
                  key={lvl}
                  onClick={() => {
                    soundManager.playClick();
                    setDefcon(lvl);
                    setShowDefconMenu(false);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between mb-0.5 transition cursor-pointer ${
                    player.defcon === lvl ? 'bg-[#1e283d] text-white font-bold' : 'text-slate-300 hover:bg-[#1e283d]/60'
                  }`}
                >
                  <span className="font-mono font-bold">DEFCON {lvl}</span>
                  <span className={`text-[10px] font-semibold ${info.text}`}>
                    {lvl === 5 ? 'Paz' : lvl === 4 ? 'Inteligência' : lvl === 3 ? 'Alerta Aéreo' : lvl === 2 ? 'Força Total' : 'Guerra Nuclear'}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Indicadores Macroeconômicos em Tempo Real (Desktop Completo) */}
      <div className="hidden xl:flex items-center gap-3.5 bg-[#0d131f] px-3.5 py-1.5 rounded-xl border border-[#232f42] shrink-0">
        {/* PIB */}
        <div className="text-center" title="Produto Interno Bruto Nominal">
          <div className="text-[9px] text-slate-400 flex items-center justify-center gap-1 font-semibold leading-none">
            <TrendingUp className="w-3 h-3 text-emerald-400" />
            <span>PIB</span>
          </div>
          <div className="text-xs font-mono font-bold text-white mt-0.5 tabular-nums">
            {formatCurrency(player.gdp)} <span className="text-[10px] text-emerald-400 font-semibold">({player.gdpGrowth > 0 ? `+${player.gdpGrowth}%` : `${player.gdpGrowth}%`})</span>
          </div>
        </div>

        <div className="w-[1px] h-5 bg-[#232f42]" />

        {/* Tesouro */}
        <div className="text-center" title="Reservas Líquidas no Tesouro Nacional">
          <div className="text-[9px] text-slate-400 flex items-center justify-center gap-1 font-semibold leading-none">
            <DollarSign className="w-3 h-3 text-blue-400" />
            <span>TESOURO</span>
          </div>
          <div className={`text-xs font-mono font-bold mt-0.5 tabular-nums ${player.treasury > 50 ? 'text-emerald-400' : player.treasury > 10 ? 'text-amber-400' : 'text-rose-400'}`}>
            ${player.treasury.toFixed(1)}B
          </div>
        </div>

        <div className="w-[1px] h-5 bg-[#232f42]" />

        {/* Dívida Pública */}
        <div className="text-center" title="Dívida Pública Bruta / % do PIB">
          <div className="text-[9px] text-slate-400 flex items-center justify-center gap-1 font-semibold leading-none">
            <Percent className="w-3 h-3 text-amber-400" />
            <span>DÍVIDA</span>
          </div>
          <div className="text-xs font-mono font-bold text-slate-200 mt-0.5 tabular-nums">
            {player.debtToGdp}% <span className="text-[10px] text-slate-400 font-semibold">({player.creditRating})</span>
          </div>
        </div>

        <div className="w-[1px] h-5 bg-[#232f42]" />

        {/* Inflação */}
        <div className="text-center" title="Inflação Anual">
          <div className="text-[9px] text-slate-400 flex items-center justify-center gap-1 font-semibold leading-none">
            <Flame className="w-3 h-3 text-rose-400" />
            <span>INFLAÇÃO</span>
          </div>
          <div className={`text-xs font-mono font-bold mt-0.5 tabular-nums ${player.inflation < 5 ? 'text-emerald-400' : player.inflation < 12 ? 'text-amber-400' : 'text-rose-400'}`}>
            {player.inflation.toFixed(1)}%
          </div>
        </div>

        <div className="w-[1px] h-5 bg-[#232f42]" />

        {/* Aprovação Popular */}
        <div className="text-center" title="Aprovação Popular Média das Facções">
          <div className="text-[9px] text-slate-400 flex items-center justify-center gap-1 font-semibold leading-none">
            <Users className="w-3 h-3 text-indigo-400" />
            <span>APROVAÇÃO</span>
          </div>
          <div className={`text-xs font-mono font-bold mt-0.5 tabular-nums ${player.approvalRating > 55 ? 'text-emerald-400' : player.approvalRating > 35 ? 'text-amber-400' : 'text-rose-400'}`}>
            {player.approvalRating}%
          </div>
        </div>

        <div className="w-[1px] h-5 bg-[#232f42]" />

        {/* Estabilidade Nacional */}
        <div className="text-center" title="Índice de Estabilidade e Ordem Constitucional">
          <div className="text-[9px] text-slate-400 flex items-center justify-center gap-1 font-semibold leading-none">
            <Shield className="w-3 h-3 text-blue-400" />
            <span>ESTABILIDADE</span>
          </div>
          <div className={`text-xs font-mono font-bold mt-0.5 tabular-nums ${player.stability > 60 ? 'text-emerald-400' : player.stability > 30 ? 'text-amber-400' : 'text-rose-500'}`}>
            {player.stability}%
          </div>
        </div>
      </div>

      {/* 4b. Versão Compacta dos Indicadores em Telas Médias (md e lg) */}
      <div className="hidden md:flex xl:hidden items-center gap-2 bg-[#0d131f] px-2.5 py-1 rounded-xl border border-[#232f42] text-xs font-mono font-bold">
        <span className="text-emerald-400">{formatCurrency(player.gdp)}</span>
        <span className="text-slate-600">•</span>
        <span className={player.treasury > 20 ? 'text-emerald-400' : 'text-amber-400'}>${player.treasury.toFixed(0)}B</span>
        <span className="text-slate-600">•</span>
        <span className="text-indigo-300">{player.approvalRating}% Aprov</span>
        <span className="text-slate-600">•</span>
        <span className={player.stability > 50 ? 'text-emerald-400' : 'text-rose-400'}>{player.stability}% Estab</span>
      </div>

      {/* 5. Ações Globais, Alertas & Controles de Simulação */}
      <div className="header-actions flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* Sino de Notificações / Central de Alertas */}
        <button
          onClick={() => {
            soundManager.playClick();
            setIsAlertDrawerOpen(!isAlertDrawerOpen);
          }}
          className={`p-2 rounded-xl transition relative active:scale-95 border cursor-pointer ${
            hasCriticalAlert
              ? 'bg-rose-950/80 hover:bg-rose-900 text-rose-300 border-rose-500/50 shadow-sm shadow-rose-950 animate-pulse'
              : activeAlerts.length > 0
                ? 'bg-amber-950/60 hover:bg-amber-900 text-amber-300 border-amber-500/40'
                : 'bg-[#182233] hover:bg-[#223047] text-slate-300 border-[#232f42]'
          }`}
          title="Central de Alertas e Prazos (Tecla A)"
        >
          <Bell className="w-4 h-4" />
          {activeAlerts.length > 0 && (
            <span className={`absolute -top-1 -right-1 px-1.5 py-0.2 rounded-full text-[9px] font-mono font-bold leading-tight ${
              hasCriticalAlert ? 'bg-rose-600 text-white' : 'bg-blue-600 text-white'
            }`}>
              {activeAlerts.length}
            </span>
          )}
        </button>

        {/* Botão de Avanço Rápido (Multi-Turnos) */}
        <button
          onClick={() => {
            soundManager.playClick();
            setIsFastForwardModalOpen(true);
          }}
          className="hidden sm:flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-purple-950/60 hover:bg-purple-900 text-purple-300 border border-purple-500/40 transition active:scale-95 text-xs font-bold font-mono cursor-pointer"
          title="Avanço Rápido: Pular 3, 6 ou 12 meses com proteção contra crises"
        >
          <Sparkles className="w-3.5 h-3.5 text-purple-400 shrink-0" />
          <span>PULAR MESES</span>
        </button>

        {/* Seletor de Velocidade do Auto-Play */}
        <div className="relative" ref={speedRef}>
          <button
            onClick={() => {
              soundManager.playClick();
              setShowSpeedMenu(!showSpeedMenu);
            }}
            className="flex items-center gap-1 px-2.5 py-2 rounded-xl bg-[#182233] hover:bg-[#223047] text-slate-300 border border-[#232f42] text-xs font-mono font-bold transition cursor-pointer"
            title="Velocidade da Simulação Contínua"
          >
            <Gauge className="w-3.5 h-3.5 text-blue-400 shrink-0" />
            <span>{simulationSpeed}</span>
          </button>

          {showSpeedMenu && (
            <div className="absolute top-full mt-1.5 right-0 w-36 bg-[#121824] border border-[#232f42] rounded-xl p-1.5 shadow-2xl z-50 animate-in fade-in zoom-in-95">
              <div className="text-[9px] font-bold text-slate-400 px-2 py-1 uppercase tracking-wider border-b border-[#232f42] mb-1">
                Velocidade Auto
              </div>
              {(['1x', '2x', '4x', '8x'] as const).map(spd => (
                <button
                  key={spd}
                  onClick={() => {
                    soundManager.playClick();
                    setSimulationSpeed(spd);
                    setShowSpeedMenu(false);
                  }}
                  className={`w-full text-left px-2 py-1 rounded-lg text-xs font-mono flex items-center justify-between mb-0.5 transition cursor-pointer ${
                    simulationSpeed === spd
                      ? 'bg-blue-600 text-white font-bold'
                      : 'text-slate-300 hover:bg-[#1e283d]'
                  }`}
                >
                  <span>{spd}</span>
                  <span className="text-[10px] text-slate-400">
                    {spd === '1x' ? '3.5s' : spd === '2x' ? '2.0s' : spd === '4x' ? '1.0s' : '0.5s'}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Auto-Play / Simulação Contínua */}
        <button
          onClick={toggleAutoPlay}
          className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-xs font-bold font-mono transition border active:scale-95 cursor-pointer ${
            isAutoPlaying
              ? 'bg-amber-950/80 text-amber-300 border-amber-500/50 animate-pulse'
              : 'bg-[#182233] hover:bg-[#223047] text-slate-300 border-[#232f42]'
          }`}
          title={isAutoPlaying ? 'Pausar Simulação (Shift+Espaço)' : 'Executar Simulação Contínua (Shift+Espaço)'}
        >
          {isAutoPlaying ? <Pause className="w-3.5 h-3.5" /> : <FastForward className="w-3.5 h-3.5 text-blue-400" />}
          <span className="header-action-label">{isAutoPlaying ? 'PAUSAR' : 'AUTO'}</span>
        </button>

        {/* Botão de Configurações & Saves */}
        <button
          onClick={() => {
            soundManager.playClick();
            setShowSettingsModal(true);
          }}
          className="header-settings p-2 rounded-xl bg-[#182233] hover:bg-[#223047] text-slate-300 hover:text-white border border-[#232f42] transition active:scale-95 cursor-pointer"
          title="Configurações e Saves (Tecla S)"
        >
          <Settings className="w-4 h-4 text-blue-400" />
        </button>

        {/* BOTÃO PRINCIPAL DE AVANÇAR TURNO MANUAL */}
        <button
          onClick={() => {
            soundManager.playTurnAdvance();
            nextTurn();
          }}
          className="header-advance flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wide shadow-md shadow-blue-900/30 border border-blue-400/40 transition active:scale-95 ml-0.5 sm:ml-1 cursor-pointer shrink-0"
          title="Avançar 1 Mês (Barra de Espaço)"
        >
          <Play className="w-3.5 h-3.5 fill-current shrink-0" />
          <span className="whitespace-nowrap hidden sm:inline">AVANÇAR MÊS</span>
          <span className="whitespace-nowrap sm:hidden">AVANÇAR</span>
        </button>
      </div>

      {/* Modal de Configurações */}
      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
      />

      {/* Modal de Avanço Rápido */}
      <FastForwardModal
        isOpen={isFastForwardModalOpen}
        onClose={() => setIsFastForwardModalOpen(false)}
      />

      {/* Gaveta de Alertas */}
      <AlertCenterDrawer
        isOpen={isAlertDrawerOpen}
        onClose={() => setIsAlertDrawerOpen(false)}
        onNavigateTab={(tab) => {
          setActiveTab(tab);
          setIsAlertDrawerOpen(false);
        }}
      />
    </header>
  );
};


