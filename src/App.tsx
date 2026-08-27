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
  const { state } = useGame();
  const [activeTab, setActiveTab] = useState<ActiveTab>('map');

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
      <div className="flex-1 flex overflow-hidden">
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

        <main className="flex-1 overflow-hidden relative bg-[#060a14]">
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
