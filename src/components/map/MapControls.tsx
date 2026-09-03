import React, { useRef } from 'react';
import { useGame } from '../../context/GameContext';
import { Shield, Globe, DollarSign, Swords, HeartHandshake, Coins } from 'lucide-react';

export const MapControls: React.FC = () => {
  const { state, setMapLayer } = useGame();
  const listRef = useRef<HTMLDivElement>(null);

  const layers = [
    { id: 'diplomacy', label: 'Relações Diplomáticas', mobileLabel: 'Relações', icon: HeartHandshake, color: 'text-emerald-400' },
    { id: 'alliances', label: 'Blocos & Alianças (OTAN/BRICS)', mobileLabel: 'Blocos', icon: Globe, color: 'text-blue-400' },
    { id: 'trade', label: 'Rotas de Comércio & Estreitos', mobileLabel: 'Comércio', icon: Coins, color: 'text-amber-400' },
    { id: 'economy', label: 'Poder Econômico (PIB)', mobileLabel: 'PIB', icon: DollarSign, color: 'text-emerald-400' },
    { id: 'military', label: 'Poder Militar & Nuclear', mobileLabel: 'Militar', icon: Swords, color: 'text-rose-400' },
    { id: 'stability', label: 'Estabilidade & Ordem', mobileLabel: 'Estabilidade', icon: Shield, color: 'text-indigo-400' },
  ] as const;

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const dir = e.key === 'ArrowRight' ? 1 : -1;
    const next = (index + dir + layers.length) % layers.length;
    setMapLayer(layers[next].id);
    const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]');
    buttons?.[next]?.focus();
  };

  return (
    <div
      ref={listRef}
      role="radiogroup"
      aria-label="Camadas do mapa"
      className="map-layer-controls absolute top-3 left-3 right-3 sm:top-4 sm:left-4 sm:right-auto z-20 bg-[#161b22]/95 backdrop-blur-md p-1.5 rounded-2xl border border-[#30363d] shadow-xl flex flex-nowrap gap-1 overflow-x-auto"
    >
      {layers.map((layer, index) => {
        const Icon = layer.icon;
        const isActive = state.selectedMapLayer === layer.id;

        return (
          <button
            key={layer.id}
            role="radio"
            aria-checked={isActive}
            onClick={() => setMapLayer(layer.id)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            title={`${layer.label} — camada do mapa`}
            className={[
              'shrink-0 flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-blue-400',
              isActive
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-[#21262d] border border-transparent',
            ].join(' ')}
          >
            <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : layer.color}`} aria-hidden="true" />
            <span className="hidden sm:inline">{layer.label}</span>
            <span className="sm:hidden">{layer.mobileLabel}</span>
          </button>
        );
      })}
    </div>
  );
};
