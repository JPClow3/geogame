import React from 'react';
import { useGame } from '../../context/GameContext';
import { Shield, Globe, DollarSign, Swords, HeartHandshake, Coins } from 'lucide-react';

export const MapControls: React.FC = () => {
  const { state, setMapLayer } = useGame();

  const layers = [
    { id: 'diplomacy', label: 'Relações Diplomáticas', icon: HeartHandshake, color: 'text-emerald-400' },
    { id: 'alliances', label: 'Blocos & Alianças (OTAN/BRICS)', icon: Globe, color: 'text-blue-400' },
    { id: 'trade', label: 'Rotas de Comércio & Estreitos', icon: Coins, color: 'text-amber-400' },
    { id: 'economy', label: 'Poder Econômico (PIB)', icon: DollarSign, color: 'text-emerald-400' },
    { id: 'military', label: 'Poder Militar & Nuclear', icon: Swords, color: 'text-rose-400' },
    { id: 'stability', label: 'Estabilidade & Ordem', icon: Shield, color: 'text-indigo-400' },
  ] as const;

  return (
    <div className="absolute top-4 left-4 z-20 bg-[#161b22]/95 backdrop-blur-md p-1.5 rounded-2xl border border-[#30363d] shadow-xl flex flex-wrap gap-1">
      {layers.map(layer => {
        const Icon = layer.icon;
        const isActive = state.selectedMapLayer === layer.id;

        return (
          <button
            key={layer.id}
            onClick={() => setMapLayer(layer.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
              isActive
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-[#21262d] border border-transparent'
            }`}
          >
            <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : layer.color}`} />
            <span>{layer.label}</span>
          </button>
        );
      })}
    </div>
  );
};
