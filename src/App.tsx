import React, { useState } from 'react';
import { GameProvider, useGame } from './context/GameContext';
import { Header } from './components/layout/Header';
import { NewsTicker } from './components/layout/NewsTicker';
import { Sidebar, ActiveTab } from './components/layout/Sidebar';
import { WorldMap } from './components/map/WorldMap';
import { OverviewDashboard } from './components/views/OverviewDashboard';
import { EconomyDashboard } from './components/views/EconomyDashboard';
import { TradeDashboard } from './components/views/TradeDashboard';
import { DiplomacyDashboard } from './components/views/DiplomacyDashboard';
import { MilitaryDashboard } from './components/views/MilitaryDashboard';
import { PoliticsDashboard } from './components/views/PoliticsDashboard';
import { IntelDashboard } from './components/views/IntelDashboard';
import { CountrySelectView } from './components/views/CountrySelectView';
import { CrisisEventModal } from './components/modals/CrisisEventModal';
import { TurnSummaryModal } from './components/modals/TurnSummaryModal';
import { WarResolutionModal } from './components/modals/WarResolutionModal';
import { EndGameModal } from './components/modals/EndGameModal';

const GameInterface: React.FC = () => {
  const { 
    state, 
    nextTurn, 
    quickSave, 
    quickLoad, 
    isAlertDrawerOpen, 
    setIsAlertDrawerOpen,
    activeTab, 
    setActiveTab,
    setDefcon 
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

      // Avançar Turno: Barra de Espaço
      if (e.code === 'Space' && !e.shiftKey && !e.ctrlKey) {
        e.preventDefault();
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
  }, [nextTurn, quickSave, quickLoad, isAlertDrawerOpen, setIsAlertDrawerOpen, setActiveTab]);

  if (!state.isStarted) {
    return <CountrySelectView />;
  }

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#070b14] text-slate-100 font-sans">
      {/* 1. Header do Comando Nacional */}
      <Header />

      {/* 2. News Ticker Wire ao Vivo */}
      <NewsTicker />

      {/* 3. Área Principal: Sidebar + Visualizador de Conteúdo */}
      <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

        <main className="order-1 md:order-2 flex-1 min-h-0 min-w-0 overflow-hidden relative bg-[#060a14]">
          {activeTab === 'map' && <WorldMap />}
          {activeTab === 'overview' && <OverviewDashboard />}
          {activeTab === 'economy' && <EconomyDashboard />}
          {activeTab === 'trade' && <TradeDashboard />}
          {activeTab === 'diplomacy' && <DiplomacyDashboard />}
          {activeTab === 'military' && <MilitaryDashboard />}
          {activeTab === 'politics' && <PoliticsDashboard />}
          {activeTab === 'intel' && <IntelDashboard />}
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
