import React from 'react';
import { Compass, Crosshair } from 'lucide-react';
import { soundManager } from '../../utils/audio';

export interface MapViewportTransform {
  k: number;
  x: number;
  y: number;
}

interface RegionBookmarksProps {
  onSelectRegion: (transform: MapViewportTransform) => void;
  onCenterPlayer?: () => void;
  playerName?: string;
}

export const REGION_PRESETS: { id: string; label: string; transform: MapViewportTransform }[] = [
  { id: 'global', label: 'Global', transform: { k: 1, x: 0, y: 0 } },
  { id: 'americas', label: 'Américas', transform: { k: 1.9, x: 180, y: -20 } },
  { id: 'europe', label: 'Europa', transform: { k: 3.2, x: -170, y: 150 } },
  { id: 'mideast', label: 'Oriente Médio', transform: { k: 3.6, x: -280, y: 20 } },
  { id: 'asia', label: 'Ásia & Pacífico', transform: { k: 2.3, x: -440, y: -10 } },
  { id: 'africa', label: 'África', transform: { k: 2.1, x: -80, y: -80 } },
];

export const RegionBookmarks: React.FC<RegionBookmarksProps> = ({ 
  onSelectRegion,
  onCenterPlayer,
  playerName
}) => {
  const handleSelect = (preset: typeof REGION_PRESETS[0]) => {
    soundManager.playClick();
    onSelectRegion(preset.transform);
  };

  return (
    <div className="map-region-controls absolute top-[4.25rem] left-3 right-3 sm:top-16 sm:left-4 sm:right-auto z-20 bg-[#161b22]/95 backdrop-blur-md p-1.5 rounded-2xl border border-[#30363d] shadow-xl flex items-center gap-1 overflow-x-auto">
      {onCenterPlayer && (
        <>
          <button
            onClick={onCenterPlayer}
            className="shrink-0 px-2.5 py-1 rounded-xl text-[11px] font-bold text-cyan-300 hover:text-white bg-cyan-950/70 hover:bg-cyan-900 border border-cyan-500/40 transition active:scale-95 whitespace-nowrap flex items-center gap-1.5 shadow-sm"
            title={`Centralizar câmera sobre o seu país (${playerName || 'Meu País'})`}
          >
            <Crosshair className="w-3.5 h-3.5 text-cyan-400" />
            <span>Meu País</span>
          </button>
          <div className="w-[1px] h-4 bg-[#30363d] mx-0.5 shrink-0" />
        </>
      )}

      <div className="flex items-center gap-1 px-2 text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider">
        <Compass className="w-3 h-3 text-blue-400" />
        <span className="hidden sm:inline">Teatro:</span>
      </div>

      {REGION_PRESETS.map(preset => (
        <button
          key={preset.id}
          onClick={() => handleSelect(preset)}
          className="shrink-0 px-2.5 py-1 rounded-xl text-[11px] font-semibold text-slate-300 hover:text-white bg-[#0d1117] hover:bg-[#21262d] border border-[#30363d] transition active:scale-95 whitespace-nowrap"
        >
          {preset.label}
        </button>
      ))}
    </div>
  );
};
