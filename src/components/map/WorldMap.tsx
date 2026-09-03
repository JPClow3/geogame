import React, { useEffect, useState, useRef, useMemo } from 'react';
import { geoNaturalEarth1, geoPath, geoGraticule } from 'd3-geo';
import { useGame } from '../../context/GameContext';
import { Country } from '../../types/country';
import { MapControls } from './MapControls';
import { RegionBookmarks, MapViewportTransform } from './RegionBookmarks';
import { CountryModal } from './CountryModal';
import { QuickCountryDrawer } from './QuickCountryDrawer';
import { MAJOR_CAPITALS } from '../../data/capitals';
import { 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  Info,
  Building,
  Layers
} from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import { Flag } from '../common/Flag';
import { soundManager } from '../../utils/audio';

interface FeatureProperty {
  ISO_A3?: string;
  ADM0_A3?: string;
  ISO_A3_EH?: string;
  SOV_A3?: string;
  NAME?: string;
  ADMIN?: string;
  POP_EST?: number;
  GDP_MD?: number;
  CONTINENT?: string;
}

interface GeoFeature {
  type: string;
  properties: FeatureProperty;
  geometry: any;
}

interface GeoJSONData {
  type: string;
  features: GeoFeature[];
}

export const WorldMap: React.FC = () => {
  const { state, selectedTargetCountry, setSelectedTargetCountry } = useGame();
  const [geoData, setGeoData] = useState<GeoJSONData | null>(null);
  const [hoveredCountry, setHoveredCountry] = useState<Country | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [showFullModal, setShowFullModal] = useState<boolean>(false);
  const [showCapitals, setShowCapitals] = useState<boolean>(true);
  const [showCountryLabels, setShowCountryLabels] = useState<boolean>(true);
  const [mapError, setMapError] = useState<string | null>(null);
  const [showLegend, setShowLegend] = useState<boolean>(false);

  const [transform, setTransform] = useState<MapViewportTransform>({ k: 1, x: 0, y: 0 });
  const isDragging = useRef(false);
  const startPan = useRef({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const player = state.countries[state.playerCountryId];

  useEffect(() => {
    let cancelled = false;
    fetch('/world-110m.json')
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: GeoJSONData) => { if (!cancelled) setGeoData(data); })
      .catch(err => {
        console.error('Erro ao carregar mapa:', err);
        if (!cancelled) setMapError('Não foi possível carregar o mapa geopolítico.');
      });
    return () => { cancelled = true; };
  }, []);

  // Esc limpa o país selecionado / tooltip — atalho de saída previsível
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedTargetCountry) {
        setSelectedTargetCountry(null);
        setShowFullModal(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedTargetCountry, setSelectedTargetCountry]);

  const width = 1000;
  const height = 520;

  const projection = useMemo(() => {
    return geoNaturalEarth1()
      .scale(165)
      .translate([width / 2, height / 2]);
  }, [width, height]);

  const pathGenerator = useMemo(() => geoPath().projection(projection), [projection]);
  const graticuleLines = useMemo(() => geoGraticule()(), []);

  const getFeatureIso = (feature: GeoFeature): string => {
    const p = feature.properties;
    if (p.ISO_A3 && p.ISO_A3 !== '-99') return p.ISO_A3;
    return p.ADM0_A3 || p.ISO_A3_EH || p.SOV_A3 || p.NAME || 'UNK';
  };

  const getCountryFill = (iso: string): string => {
    const country = state.countries[iso];
    const isPlayer = iso === player?.id;

    if (isPlayer) {
      return '#2563eb'; // Azul Real para o jogador
    }

    if (!country) {
      return '#161b22';
    }

    if (player?.atWarWith?.includes(iso)) {
      return '#b91c1c'; // Vermelho vivo para guerra
    }

    switch (state.selectedMapLayer) {
      case 'diplomacy': {
        const rel = state.relations[player?.id || '']?.[iso] ?? 0;
        if (rel >= 60) return '#059669'; // Verde aliado
        if (rel >= 20) return '#0d9488'; // Teal amigável
        if (rel >= -20) return '#21262d'; // Neutro ardósia
        if (rel >= -60) return '#d97706'; // Âmbar tenso
        return '#dc2626'; // Vermelho hostil
      }

      case 'alliances': {
        if (country.alliances?.includes('NATO')) return '#1d4ed8'; // OTAN Azul
        if (country.alliances?.includes('BRICS')) return '#d97706'; // BRICS Dourado
        if (country.alliances?.includes('EU')) return '#6366f1'; // UE Índigo
        if (country.alliances?.includes('CSTO')) return '#b91c1c'; // OTSC Vermelho
        if (country.alliances?.includes('QUAD')) return '#0284c7'; // QUAD
        if (country.alliances?.includes('OPEC')) return '#047857'; // OPEP Verde
        if (country.alliances?.includes('MERCOSUR')) return '#0f766e'; // Mercosul
        return '#21262d';
      }

      case 'economy': {
        const gdp = country.gdp || 0;
        if (gdp > 10000) return '#eab308'; // Superpotência econômica
        if (gdp > 3000) return '#ca8a04';
        if (gdp > 1000) return '#854d0e';
        if (gdp > 300) return '#334155';
        return '#1c2128';
      }

      case 'military': {
        if (country.armedForces?.nuclearWarheads > 0) return '#ea580c'; // Potência Nuclear (Laranja)
        const power = (country.armedForces?.armyDivisions || 0) * 10 + (country.armedForces?.airWings || 0) * 15;
        if (power > 500) return '#dc2626';
        if (power > 200) return '#b91c1c';
        if (power > 80) return '#475569';
        return '#1c2128';
      }

      case 'trade': {
        if (iso === player?.id) return '#2563eb'; // Jogador (Azul Royal)
        const tb = country.tradeBalanceMonthly || 0;
        if (tb > 3) return '#10b981'; // Superávit Forte (Verde)
        if (tb > 0) return '#059669'; // Superávit Moderado
        if (tb < -6) return '#dc2626'; // Déficit Severo (Vermelho)
        if (tb < 0) return '#ea580c'; // Déficit Moderado (Laranja)
        return '#334155';
      }

      case 'stability': {
        const stab = country.stability ?? 50;
        if (stab >= 80) return '#10b981';
        if (stab >= 60) return '#059669';
        if (stab >= 40) return '#d97706';
        if (stab >= 20) return '#ea580c';
        return '#dc2626';
      }

      default:
        return '#21262d';
    }
  };

  const handleZoom = (delta: number) => {
    soundManager.playClick();
    setTransform(prev => {
      const newK = Math.min(6, Math.max(1, +(prev.k + delta).toFixed(2)));
      return { ...prev, k: newK };
    });
  };

  const handleResetZoom = () => {
    soundManager.playClick();
    setTransform({ k: 1, x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    startPan.current = { x: e.clientX - transform.x, y: e.clientY - transform.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging.current) {
      setTransform(prev => ({
        ...prev,
        x: e.clientX - startPan.current.x,
        y: e.clientY - startPan.current.y,
      }));
    }

    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setTooltipPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    }
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  const handleCenterPlayer = () => {
    soundManager.playClick();
    const capital = MAJOR_CAPITALS.find(c => c.countryId === player?.id);
    if (capital) {
      const coords = projection([capital.lng, capital.lat]);
      if (coords) {
        const k = 2.4;
        const x = (width / 2) - (coords[0] * k);
        const y = (height / 2) - (coords[1] * k);
        setTransform({ k, x, y });
        return;
      }
    }
    setTransform({ k: 1.8, x: 0, y: 0 });
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.2 : -0.2;
    setTransform(prev => {
      const newK = Math.min(6, Math.max(1, +(prev.k + delta).toFixed(2)));
      return { ...prev, k: newK };
    });
  };

  const openCountry = (country: Country | undefined | null) => {
    if (country) {
      soundManager.playClick();
      setSelectedTargetCountry(country);
    }
  };

  return (
    <div
      ref={containerRef}
      role="application"
      aria-label="Mapa global interativo. Use Tab para navegar entre países e Enter para abrir o dossiê. Pressione Escape para fechar."
      className="relative w-full h-full min-h-0 bg-[#090d14] overflow-hidden select-none cursor-grab active:cursor-grabbing flex items-center justify-center bg-grid-pattern"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={() => {
        isDragging.current = false;
        setHoveredCountry(null);
      }}
      onWheel={handleWheel}
    >
      {/* Controles de Camada & Teatros */}
      <MapControls />
      <RegionBookmarks 
        onSelectRegion={setTransform} 
        onCenterPlayer={handleCenterPlayer}
        playerName={player?.name}
      />

      {/* Controles Flutuantes de Visualização e Zoom */}
      <div className="absolute bottom-20 right-3 sm:bottom-6 sm:right-6 z-20 flex flex-col gap-1.5 bg-[#161b22]/95 backdrop-blur-md p-1.5 rounded-2xl border border-[#30363d] shadow-xl">
        <button
          onClick={() => handleZoom(0.3)}
          className="p-2.5 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-300 hover:text-white hover:bg-[#21262d] transition active:scale-95"
          title="Aumentar Zoom"
          aria-label="Aumentar zoom do mapa"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={() => handleZoom(-0.3)}
          className="p-2.5 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-300 hover:text-white hover:bg-[#21262d] transition active:scale-95"
          title="Diminuir Zoom"
          aria-label="Diminuir zoom do mapa"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <div className="w-full h-[1px] bg-[#30363d] my-0.5" />
        
        {/* Toggle Capitais */}
        <button
          onClick={() => setShowCapitals(!showCapitals)}
          aria-pressed={showCapitals}
          className={`p-2.5 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl transition active:scale-95 ${
            showCapitals ? 'bg-blue-600/30 text-blue-400 border border-blue-500/40' : 'text-slate-400 hover:text-white hover:bg-[#21262d]'
          }`}
          title="Alternar Cidades Capitais Estratégicas"
          aria-label="Alternar capitais estratégicas"
        >
          <Building className="w-4 h-4" />
        </button>

        {/* Toggle Rótulos dos Países */}
        <button
          onClick={() => setShowCountryLabels(!showCountryLabels)}
          aria-pressed={showCountryLabels}
          className={`p-2.5 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl transition active:scale-95 ${
            showCountryLabels ? 'bg-blue-600/30 text-blue-400 border border-blue-500/40' : 'text-slate-400 hover:text-white hover:bg-[#21262d]'
          }`}
          title="Alternar Rótulos de Países no Mapa"
          aria-label="Alternar rótulos de países"
        >
          <Layers className="w-4 h-4" />
        </button>

        <div className="w-full h-[1px] bg-[#30363d] my-0.5" />
        <button
          onClick={handleResetZoom}
          className="p-2.5 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-[#21262d] transition active:scale-95"
          title="Resetar Posição Global"
          aria-label="Resetar posição do mapa"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Legenda da Camada — expansível no mobile, fixa no desktop */}
      <div className="absolute bottom-6 left-6 z-20 md:hidden">
        <button
          onClick={() => setShowLegend(v => !v)}
          aria-expanded={showLegend}
          className="flex items-center gap-1.5 bg-[#161b22]/95 backdrop-blur-md px-3.5 py-2.5 rounded-2xl border border-[#30363d] text-xs text-slate-200 shadow-xl font-mono uppercase min-h-[44px]"
        >
          <Info className="w-3.5 h-3.5 text-blue-400" />
          <span>{state.selectedMapLayer}</span>
        </button>
        {showLegend && (
          <div className="mt-2 bg-[#161b22]/95 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-[#30363d] text-xs text-slate-300 shadow-xl flex flex-col gap-2 text-[11px] max-w-[70vw]">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#2563eb]" /> Seu País
            </span>
            {state.selectedMapLayer === 'diplomacy' && (
              <>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#059669]" /> Aliados (+60)</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#21262d] border border-[#30363d]" /> Neutro</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#dc2626]" /> Hostil / Guerra</span>
              </>
            )}
            {state.selectedMapLayer === 'alliances' && (
              <>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#1d4ed8]" /> OTAN</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#d97706]" /> BRICS+</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#6366f1]" /> UE</span>
              </>
            )}
            {state.selectedMapLayer === 'trade' && (
              <>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#10b981]" /> Superávit Comercial</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#ea580c]" /> Déficit Comercial</span>
              </>
            )}
            {state.selectedMapLayer === 'military' && (
              <>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#ea580c]" /> Potência Nuclear</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#dc2626]" /> Superpotência Bélica</span>
              </>
            )}
          </div>
        )}
      </div>
      {/* Legenda Informativa da Camada (desktop) */}
      <div className="absolute bottom-6 left-6 z-20 bg-[#161b22]/95 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-[#30363d] text-xs text-slate-300 shadow-xl hidden md:flex items-center gap-4">
        <div className="flex items-center gap-1.5 text-blue-400 font-bold">
          <Info className="w-3.5 h-3.5" />
          <span className="uppercase font-mono">{state.selectedMapLayer}</span>
        </div>
        <div className="flex items-center gap-3 text-[11px]">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#2563eb]" /> Seu País
          </span>
          {state.selectedMapLayer === 'diplomacy' && (
            <>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#059669]" /> Aliados (+60)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#21262d] border border-[#30363d]" /> Neutro
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#dc2626]" /> Hostil / Guerra
              </span>
            </>
          )}
          {state.selectedMapLayer === 'alliances' && (
            <>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#1d4ed8]" /> OTAN
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#d97706]" /> BRICS+
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#6366f1]" /> UE
              </span>
            </>
          )}
          {state.selectedMapLayer === 'trade' && (
            <>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#10b981]" /> Superávit Comercial
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ea580c]" /> Déficit Comercial
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#38bdf8]" /> Rotas & Estreitos
              </span>
            </>
          )}
          {state.selectedMapLayer === 'military' && (
            <>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ea580c]" /> Potência Nuclear
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#dc2626]" /> Superpotência Bélica
              </span>
            </>
          )}
        </div>
      </div>

      {/* SVG Canvas do Mapa Mundi */}
      {mapError ? (
        <div className="flex flex-col items-center gap-3 text-center px-6" role="alert">
          <div className="p-3 rounded-2xl bg-rose-950/60 border border-rose-500/40 text-rose-300">
            <Info className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-slate-200">{mapError}</p>
          <p className="text-xs text-slate-400">Verifique sua conexão e tente novamente.</p>
          <button
            onClick={() => {
              setMapError(null);
              fetch('/world-110m.json')
                .then(res => {
                  if (!res.ok) throw new Error(`HTTP ${res.status}`);
                  return res.json();
                })
                .then((data: GeoJSONData) => setGeoData(data))
                .catch(() => setMapError('Não foi possível carregar o mapa geopolítico.'));
            }}
            className="px-4 py-2.5 min-h-[44px] rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition active:scale-95"
          >
            Tentar novamente
          </button>
        </div>
      ) : geoData ? (
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-full max-w-full max-h-full transition-transform duration-75 touch-none"
          role="group"
          aria-label="Países do mundo"
          style={{
            transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.k})`,
            transformOrigin: 'center center',
          }}
        >
          <defs>
            <radialGradient id="oceanGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#101726" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#080c14" stopOpacity="1" />
            </radialGradient>
            <filter id="glow-filter" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
            <linearGradient id="tradeLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.7" />
              <stop offset="50%" stopColor="#818cf8" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.7" />
            </linearGradient>
          </defs>

          {/* Fundo do Oceano */}
          <rect width={width} height={height} fill="url(#oceanGlow)" />

          {/* Linhas de Grade Cartográfica (Graticules) */}
          <path
            d={pathGenerator(graticuleLines) || ''}
            fill="none"
            stroke="rgba(255, 255, 255, 0.035)"
            strokeWidth="0.5"
          />

          {/* Polígonos de Países */}
          <g>
            {geoData.features.map((feature, i) => {
              const iso = getFeatureIso(feature);
              const country = state.countries[iso];
              const isHovered = hoveredCountry?.id === iso;
              const isPlayer = iso === player?.id;
              const isSelected = selectedTargetCountry?.id === iso;
              const isAtWar = player?.atWarWith?.includes(iso);
              const pathD = pathGenerator(feature as any);

              if (!pathD) return null;

              return (
                <path
                  key={`${iso}-${i}`}
                  d={pathD}
                  fill={getCountryFill(iso)}
                  stroke={
                    isPlayer
                      ? '#60a5fa'
                      : isAtWar
                      ? '#ef4444'
                      : isSelected
                      ? '#f59e0b'
                      : isHovered
                      ? '#f8fafc'
                      : '#2d333b'
                  }
                  strokeWidth={isPlayer || isSelected ? 1.8 : isHovered ? 1.5 : 0.5}
                  className="transition-colors duration-150 cursor-pointer outline-none focus-visible:stroke-white focus-visible:[stroke-width:2]"
                  tabIndex={country ? 0 : -1}
                  role={country ? 'button' : undefined}
                  aria-label={country ? `${country.name} — pressione Enter para abrir o dossiê` : undefined}
                  aria-current={isPlayer || undefined}
                  onMouseEnter={() => {
                    if (country) {
                      setHoveredCountry(country);
                    }
                  }}
                  onMouseLeave={() => {
                    if (hoveredCountry?.id === iso) {
                      setHoveredCountry(null);
                    }
                  }}
                  onFocus={() => {
                    if (country) setHoveredCountry(country);
                  }}
                  onBlur={() => {
                    if (hoveredCountry?.id === iso) setHoveredCountry(null);
                  }}
                  onClick={() => openCountry(country)}
                  onKeyDown={(e) => {
                    if ((e.key === 'Enter' || e.key === ' ') && country) {
                      e.preventDefault();
                      openCountry(country);
                    }
                  }}
                />
              );
            })}
          </g>

          {/* Rotas de Comércio Marítimo Global (Renderizadas na Camada de Comércio) */}
          {state.selectedMapLayer === 'trade' && (
            <g pointerEvents="none">
              {/* Rota 1: Ásia - Europa via Malaca e Suez */}
              <path
                d="M 810 300 Q 745 380 600 370 T 520 300 T 470 240 T 480 180"
                fill="none"
                stroke="url(#tradeLineGrad)"
                strokeWidth="1.8"
                strokeDasharray="4 3"
                opacity="0.85"
              />
              {/* Rota 2: Golfo Pérsico - Extremo Oriente (Petróleo) */}
              <path
                d="M 560 310 Q 640 370 745 380 T 800 310 T 840 250"
                fill="none"
                stroke="#f59e0b"
                strokeWidth="1.8"
                strokeDasharray="5 3"
                opacity="0.8"
              />
              {/* Rota 3: Transpacífico (Ásia - EUA Costa Oeste) */}
              <path
                d="M 830 270 Q 940 220 990 230"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="1.5"
                strokeDasharray="3 3"
                opacity="0.7"
              />
              <path
                d="M 10 230 Q 120 220 210 240"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="1.5"
                strokeDasharray="3 3"
                opacity="0.7"
              />
              {/* Rota 4: Transatlântico (EUA Costa Leste - Europa) */}
              <path
                d="M 280 235 Q 380 190 480 185"
                fill="none"
                stroke="#818cf8"
                strokeWidth="1.6"
                strokeDasharray="4 2"
                opacity="0.75"
              />
              {/* Rota 5: América do Sul - Ásia (Grãos e Minérios) */}
              <path
                d="M 330 380 Q 420 430 520 440 T 700 420 T 745 380"
                fill="none"
                stroke="#10b981"
                strokeWidth="1.6"
                strokeDasharray="4 3"
                opacity="0.75"
              />
              {/* Rota 6: Canal do Panamá (Interoceânica) */}
              <path
                d="M 290 290 Q 275 345 250 380"
                fill="none"
                stroke="#ec4899"
                strokeWidth="1.5"
                strokeDasharray="3 3"
                opacity="0.7"
              />
            </g>
          )}

          {/* Marcadores Interativos de Estreitos Marítimos (Chokepoints) */}
          {state.tradeState?.chokepoints && (
            <g>
              {Object.values(state.tradeState.chokepoints).map(cp => {
                const isBlockaded = cp.status === 'blockaded';
                const isHighRisk = cp.status === 'high_risk';
                const coords = projection([cp.coordinates.lng, cp.coordinates.lat]) || [cp.coordinates.x, cp.coordinates.y];

                return (
                  <g
                    key={cp.id}
                    transform={`translate(${coords[0]}, ${coords[1]})`}
                    className="cursor-pointer transition-transform hover:scale-125"
                    onClick={(e) => {
                      e.stopPropagation();
                      soundManager.playClick();
                      // Alterna status do estreito ou destaca o estreito
                    }}
                  >
                    {/* Anel Pulsante */}
                    <circle
                      r={isBlockaded ? 9 : 7}
                      fill="none"
                      stroke={isBlockaded ? '#ef4444' : isHighRisk ? '#f59e0b' : '#38bdf8'}
                      strokeWidth="1.5"
                      className="animate-ping"
                      opacity="0.5"
                    />
                    {/* Ponto Central */}
                    <circle
                      r={isBlockaded ? 5 : 4}
                      fill={isBlockaded ? '#dc2626' : isHighRisk ? '#d97706' : '#0284c7'}
                      stroke="#ffffff"
                      strokeWidth="1"
                    />
                    {/* Rótulo do Estreito */}
                    {(state.selectedMapLayer === 'trade' || transform.k >= 1.6) && (
                      <text
                        x={0}
                        y={-7}
                        textAnchor="middle"
                        fill={isBlockaded ? '#fca5a5' : '#e0f2fe'}
                        fontSize={Math.max(6, Math.min(8.5, 7.5 / Math.sqrt(transform.k)))}
                        fontWeight="bold"
                        style={{
                          textShadow: '0 1px 2px #000000, 0 0 3px #000000',
                          pointerEvents: 'none',
                        }}
                      >
                        ⚓ {cp.name.split(' ')[0]} {cp.name.split(' ')[1] || ''}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          )}

          {/* Rótulos de Países no Mapa */}
          {showCountryLabels && (
            <g pointerEvents="none">
              {geoData.features.map((feature, i) => {
                const iso = getFeatureIso(feature);
                const country = state.countries[iso];
                if (!country) return null;

                const centroid = pathGenerator.centroid(feature as any);
                if (!centroid || isNaN(centroid[0]) || isNaN(centroid[1])) return null;

                // Mostra rótulos conforme o nível de zoom ou tamanho
                const isPlayer = iso === player?.id;
                const isSelected = selectedTargetCountry?.id === iso;
                const showFullName = transform.k >= 2.0;

                return (
                  <text
                    key={`lbl-${iso}-${i}`}
                    x={centroid[0]}
                    y={centroid[1]}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill={isPlayer ? '#93c5fd' : isSelected ? '#fde047' : '#cbd5e1'}
                    fontSize={Math.max(6, Math.min(10, 8 / Math.sqrt(transform.k)))}
                    fontWeight={isPlayer || isSelected ? 'bold' : 'normal'}
                    style={{
                      fontFamily: 'system-ui, sans-serif',
                      textShadow: '0 1px 2px #000000, 0 0 3px #000000',
                      opacity: transform.k > 1.2 || isPlayer || isSelected ? 0.9 : 0.6,
                    }}
                  >
                    {showFullName ? country.name : iso}
                  </text>
                );
              })}
            </g>
          )}

          {/* Capitais Estratégicas */}
          {showCapitals && (
            <g pointerEvents="none">
              {MAJOR_CAPITALS.map(cap => {
                const coords = projection([cap.lng, cap.lat]);
                if (!coords) return null;
                const isPlayerCapital = cap.countryId === player?.id;

                return (
                  <g key={`cap-${cap.countryId}`} transform={`translate(${coords[0]}, ${coords[1]})`}>
                    <circle
                      r={isPlayerCapital ? 3.5 : 2.2}
                      fill={isPlayerCapital ? '#60a5fa' : '#f8fafc'}
                      stroke="#0d1117"
                      strokeWidth="0.8"
                    />
                    {transform.k >= 1.8 && (
                      <text
                        x={4}
                        y={-3}
                        fill="#f8fafc"
                        fontSize={Math.max(6, Math.min(9, 7.5 / Math.sqrt(transform.k)))}
                        fontWeight="600"
                        style={{
                          textShadow: '0 1px 2px #000000, 0 0 2px #000000',
                        }}
                      >
                        ★ {cap.name}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          )}

          {/* Marcadores de Conflito Ativo no Front */}
          {player?.atWarWith && player.atWarWith.length > 0 && (
            <g pointerEvents="none">
              {player.atWarWith.map(enemyId => {
                const enemyFeature = geoData.features.find(f => getFeatureIso(f) === enemyId);
                if (!enemyFeature) return null;
                const centroid = pathGenerator.centroid(enemyFeature as any);
                if (!centroid || isNaN(centroid[0])) return null;

                return (
                  <g key={`war-${enemyId}`} transform={`translate(${centroid[0]}, ${centroid[1]})`}>
                    <circle r="12" fill="none" stroke="#ef4444" strokeWidth="1.5" className="animate-ping" opacity="0.6" />
                    <circle r="6" fill="#dc2626" stroke="#ffffff" strokeWidth="1" />
                  </g>
                );
              })}
            </g>
          )}
        </svg>
      ) : (
        <div className="flex flex-col items-center gap-3 px-6" role="status" aria-label="Carregando mapa">
          <div className="w-full max-w-3xl space-y-2" aria-hidden="true">
            <div className="h-40 rounded-2xl bg-[#121824] border border-[#232f42] animate-pulse" />
            <div className="grid grid-cols-4 gap-2">
              {[0, 1, 2, 3].map(i => (
                <div key={i} className="h-10 rounded-xl bg-[#121824] border border-[#232f42] animate-pulse" />
              ))}
            </div>
          </div>
          <span className="text-blue-300 font-mono text-xs tracking-widest">CARREGANDO MAPA GEOPOLÍTICO GLOBAL…</span>
        </div>
      )}

      {/* Tooltip Tático Flutuante (ancorado ao container, sem bloquear o clique) */}
      {hoveredCountry && !selectedTargetCountry && (
        <div
          role="status"
          className="pointer-events-none absolute z-40 bg-[#161b22]/95 backdrop-blur-md border border-[#30363d] p-3.5 rounded-2xl shadow-2xl text-xs max-w-[16rem] animate-in fade-in zoom-in-95 duration-100 hidden sm:block"
          style={{
            left: `clamp(8px, ${Math.min(tooltipPos.x + 16, 480)}px, calc(100% - 17rem))`,
            top: `clamp(8px, ${tooltipPos.y + 16}px, calc(100% - 13rem))`,
          }}
        >
          <div className="flex items-center gap-2.5 border-b border-[#30363d] pb-2 mb-2">
            <Flag countryId={hoveredCountry.id} countryName={hoveredCountry.name} size="md" />
            <div>
              <div className="font-bold text-white leading-tight">{hoveredCountry.name}</div>
              <div className="text-[10px] text-slate-400">{hoveredCountry.capital} • {hoveredCountry.id}</div>
            </div>
          </div>

          <div className="space-y-1 text-[11px] text-slate-300">
            <div className="flex justify-between">
              <span className="text-slate-400">PIB Nominal:</span>
              <span className="font-mono font-semibold text-emerald-400">{formatCurrency(hoveredCountry.gdp)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Relação Bilateral:</span>
              <span className="font-mono font-semibold text-blue-300">
                {hoveredCountry.id === player?.id
                  ? 'SEU GOVERNO'
                  : `${state.relations[player?.id || '']?.[hoveredCountry.id] ?? 0} pts`}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Forças Ativas:</span>
              <span className="font-mono text-slate-200">
                {hoveredCountry.armedForces?.activePersonnel?.toLocaleString()}
              </span>
            </div>
            {hoveredCountry.armedForces?.nuclearWarheads > 0 && (
              <div className="flex justify-between text-amber-400 font-semibold">
                <span>Arsenal Nuclear:</span>
                <span>{hoveredCountry.armedForces.nuclearWarheads} ogivas</span>
              </div>
            )}
          </div>

          <div className="mt-2 text-[10px] text-slate-400 font-mono text-center bg-[#0d1117] py-1 rounded-lg border border-[#30363d]">
            Clique no país para abrir o painel tático
          </div>
        </div>
      )}

      {/* Drawer Tático Rápido (Side-by-Side) */}
      {selectedTargetCountry && !showFullModal && (
        <QuickCountryDrawer
          country={selectedTargetCountry}
          onClose={() => setSelectedTargetCountry(null)}
          onOpenFullModal={() => setShowFullModal(true)}
        />
      )}

      {/* Dossiê Completo (Modal) */}
      {selectedTargetCountry && showFullModal && (
        <CountryModal
          country={selectedTargetCountry}
          onClose={() => {
            setShowFullModal(false);
            setSelectedTargetCountry(null);
          }}
        />
      )}
    </div>
  );
};
