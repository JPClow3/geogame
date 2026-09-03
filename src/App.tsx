import React, { Suspense, lazy } from 'react';
import { GameProvider, useGame } from './context/GameContext';
import { Header } from './components/layout/Header';
import { NewsTicker } from './components/layout/NewsTicker';
import { Sidebar, ActiveTab } from './components/layout/Sidebar';
import { WorldMap } from './components/map/WorldMap';
import { CountrySelectView } from './components/views/CountrySelectView';
import { CrisisEventModal } from './components/modals/CrisisEventModal';
import { TurnSummaryModal } from './components/modals/TurnSummaryModal';
import { WarResolutionModal } from './components/modals/WarResolutionModal';
import { EndGameModal } from './components/modals/EndGameModal';

// Code-split das dashboards pesadas (recharts/d3) para manter o bundle inicial enxuto.
// O mapa é a aba inicial e permanece no chunk principal.
const OverviewDashboard = lazy(() => import('./components/views/OverviewDashboard').then(m => ({ default: m.OverviewDashboard })));
const EconomyDashboard = lazy(() => import('./components/views/EconomyDashboard').then(m => ({ default: m.EconomyDashboard })));
const TradeDashboard = lazy(() => import('./components/views/TradeDashboard').then(m => ({ default: m.TradeDashboard })));
const DiplomacyDashboard = lazy(() => import('./components/views/DiplomacyDashboard').then(m => ({ default: m.DiplomacyDashboard })));
const MilitaryDashboard = lazy(() => import('./components/views/MilitaryDashboard').then(m => ({ default: m.MilitaryDashboard })));
const PoliticsDashboard = lazy(() => import('./components/views/PoliticsDashboard').then(m => ({ default: m.PoliticsDashboard })));
const IntelDashboard = lazy(() => import('./components/views/IntelDashboard').then(m => ({ default: m.IntelDashboard })));

const DashboardFallback: React.FC = () => (
  <div className="h-full w-full overflow-hidden bg-[#060a14] p-4 sm:p-5" aria-hidden="true">
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
      {[0, 1, 2, 3].map(i => (
        <div key={i} className="h-24 rounded-2xl bg-[#121824] border border-[#232f42] animate-pulse" />
      ))}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
      <div className="h-64 rounded-2xl bg-[#121824] border border-[#232f42] animate-pulse lg:col-span-2" />
      <div className="h-64 rounded-2xl bg-[#121824] border border-[#232f42] animate-pulse" />
    </div>
    <span className="sr-only" role="status">Carregando painel…</span>
  </div>
);

const GameInterface: React.FC = () => {
  const { 
    state, 
    nextTurn, 
    quickSave, 
    quickLoad, 
    isAlertDrawerOpen, 
    setIsAlertDrawerOpen,
    isGuideModalOpen,
    setIsGuideModalOpen,
    activeTab, 
    setActiveTab
  } = useGame();

  // Listener global de atalhos de teclado
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignorar se o usuário estiver digitando em um input, textarea ou select
      const target = e.target as HTMLElement;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) {
        return;
      }

      // Quicksave: Ctrl+S ou F5
      if ((e.ctrlKey && e.key.toLowerCase() === 's') || e.key === 'F5') {
        e.preventDefault();
        quickSave();
        return;
      }

      // Quickload: F9
      if (e.key === 'F9') {
        e.preventDefault();
        quickLoad();
        return;
      }

      // Abrir/Fechar Central de Alertas: Tecla A
      if (e.key.toLowerCase() === 'a' && !e.ctrlKey && !e.altKey && !e.metaKey) {
        e.preventDefault();
        setIsAlertDrawerOpen(!isAlertDrawerOpen);
        return;
      }

      // Abrir/Fechar Manual de Comando Estratégico: Tecla H ou ?
      if ((e.key.toLowerCase() === 'h' || e.key === '?') && !e.ctrlKey && !e.altKey && !e.metaKey) {
        e.preventDefault();
        setIsGuideModalOpen(!isGuideModalOpen);
        return;
      }

      // Simulação contínua: Shift+Espaço (alternado pelo Header via evento global)
      // Avançar Turno: Barra de Espaço — bloqueado enquanto houver modal decisório aberto
      if (e.code === 'Space' && !e.ctrlKey && !e.altKey && !e.metaKey) {
        e.preventDefault();
        if (e.shiftKey) {
          window.dispatchEvent(new CustomEvent('pax-nulla:toggle-autoplay'));
          return;
        }
        if (state.currentEvent || state.turnDebrief || state.activeBattleReport || state.gameOver) {
          return;
        }
        nextTurn();
        return;
      }

      // Atalhos de Navegação por Dígitos 1 a 8
      if (['1', '2', '3', '4', '5', '6', '7', '8'].includes(e.key) && !e.ctrlKey && !e.altKey) {
        const tabMap: Record<string, ActiveTab> = {
          '1': 'map',
          '2': 'overview',
          '3': 'economy',
          '4': 'trade',
          '5': 'diplomacy',
          '6': 'military',
          '7': 'politics',
          '8': 'intel',
        };
        const next = tabMap[e.key];
        if (next) {
          setActiveTab(next);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nextTurn, quickSave, quickLoad, isAlertDrawerOpen, setIsAlertDrawerOpen, isGuideModalOpen, setIsGuideModalOpen, setActiveTab, state.currentEvent, state.turnDebrief, state.activeBattleReport, state.gameOver]);

  if (!state.isStarted) {
    return <CountrySelectView />;
  }

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#070b14] text-slate-100 font-sans">
      <a href="#main-content" className="skip-link">Pular para o conteúdo principal</a>
      {/* 1. Header do Comando Nacional */}
      <Header />

      {/* 2. News Ticker Wire ao Vivo */}
      <NewsTicker />

      {/* 3. Área Principal: Sidebar + Visualizador de Conteúdo */}
      <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

        <main id="main-content" aria-label="Painel de comando principal" tabIndex={-1} className="order-1 md:order-2 flex-1 min-h-0 min-w-0 overflow-hidden relative bg-[#060a14] outline-none">
          {activeTab === 'map' && <WorldMap />}
          {activeTab !== 'map' && (
            <Suspense fallback={<DashboardFallback />}>
              {activeTab === 'overview' && <OverviewDashboard />}
              {activeTab === 'economy' && <EconomyDashboard />}
              {activeTab === 'trade' && <TradeDashboard />}
              {activeTab === 'diplomacy' && <DiplomacyDashboard />}
              {activeTab === 'military' && <MilitaryDashboard />}
              {activeTab === 'politics' && <PoliticsDashboard />}
              {activeTab === 'intel' && <IntelDashboard />}
            </Suspense>
          )}
        </main>
      </div>

      {/* 4. Modais Globais do Jogo */}
      <CrisisEventModal />
      <TurnSummaryModal />
      <WarResolutionModal />
      <EndGameModal />
    </div>
  );
};



export function App() {
  return (
    <GameProvider>
      <GameInterface />
    </GameProvider>
  );
}

export default App;
