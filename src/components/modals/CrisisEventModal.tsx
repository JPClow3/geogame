import React, { useEffect, useRef } from 'react';
import { useGame } from '../../context/GameContext';
import { AlertTriangle } from 'lucide-react';
import { Flag } from '../common/Flag';


export const CrisisEventModal: React.FC = () => {
  const { state, handleEventChoice } = useGame();
  const event = state.currentEvent;
  const player = state.countries[state.playerCountryId];
  const firstChoiceRef = useRef<HTMLButtonElement>(null);

  // Foco inicial na primeira decisão + atalhos numéricos 1-9
  useEffect(() => {
    if (!event) return;
    firstChoiceRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= Math.min(9, event.choices.length)) {
        e.preventDefault();
        handleEventChoice(event.choices[n - 1]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [event, handleEventChoice]);

  if (!event || !player) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="crisis-title"
        aria-describedby="crisis-description"
        className="bg-[#161b22] border border-amber-500/50 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
      >
        {/* Header do Alerta de Crise */}
        <div className="bg-[#0d1117] p-5 border-b border-[#30363d] flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-amber-950/80 text-amber-400 border border-amber-500/40" aria-hidden="true">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-950 text-amber-300 font-mono font-bold uppercase tracking-wider border border-amber-500/40">
                  {event.urgency} • {event.category}
                </span>
              </div>
              <h2 id="crisis-title" className="text-base md:text-lg font-bold text-white mt-1 font-sans">
                {event.title}
              </h2>
            </div>
          </div>
        </div>

        {/* Corpo do Evento */}
        <div className="p-5 space-y-4 overflow-y-auto flex-1 custom-scrollbar">
          {/* Países envolvidos se houver */}
          {event.involvedCountryIds && event.involvedCountryIds.length > 0 && (
            <div className="flex items-center gap-2 text-xs text-slate-400 bg-[#0d1117] p-2.5 rounded-xl border border-[#30363d] flex-wrap">
              <span className="font-semibold text-slate-300">Nações Envolvidas:</span>
              <div className="flex items-center gap-2 flex-wrap">
                {event.involvedCountryIds.map(cId => {
                  const country = state.countries[cId];
                  return (
                    <span key={cId} className="flex items-center gap-1 bg-[#21262d] px-2 py-0.5 rounded text-[11px] text-slate-200">
                      <Flag countryId={cId} countryName={country?.name} size="xs" />
                      <span>{country?.name || cId}</span>
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          <div id="crisis-description" className="bg-[#0d1117] p-4 rounded-xl border border-[#30363d] text-xs text-slate-300 leading-relaxed">
            <p className="font-semibold text-slate-200 mb-2">{event.description}</p>
            <p className="text-slate-400 italic">"{event.lore}"</p>
          </div>

          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Diretrizes & Decisões Presidenciais Disponíveis:
            <span className="normal-case font-medium text-slate-500"> — pressione 1–{Math.min(9, event.choices.length)} para decidir</span>
          </div>

          <div className="space-y-3">
            {event.choices.map((choice, idx) => {
              const eff = choice.effects;
              return (
                <button
                  key={choice.id || idx}
                  ref={idx === 0 ? firstChoiceRef : undefined}
                  onClick={() => handleEventChoice(choice)}
                  aria-label={`Opção ${idx + 1}: ${choice.text}`}
                  title={`Atalho: tecla ${idx + 1}`}
                  className="w-full text-left p-4 min-h-[64px] rounded-xl bg-[#0d1117] hover:bg-[#21262d] border border-[#30363d] hover:border-blue-500/50 focus-visible:border-blue-400 focus-visible:ring-2 focus-visible:ring-blue-500/40 transition-all shadow-sm group flex flex-col justify-between"
                >
                  <div>
                    <div className="font-bold text-xs text-white group-hover:text-blue-300 transition flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#21262d] text-blue-400 border border-[#30363d] flex items-center justify-center font-mono text-[10px]" aria-hidden="true">
                        {idx + 1}
                      </span>
                      <span>{choice.text}</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1 pl-7">
                      {choice.description}
                    </p>
                  </div>

                  {/* Prévia dos Efeitos da Escolha */}
                  <div className="mt-3 pt-2 border-t border-[#21262d] flex flex-wrap gap-2.5 pl-7 text-[11px] font-mono">
                    {eff.treasuryDelta && (
                      <span className={eff.treasuryDelta > 0 ? 'text-emerald-400' : 'text-rose-400'}>
                        Tesouro: {eff.treasuryDelta > 0 ? `+$${eff.treasuryDelta}B` : `-$${Math.abs(eff.treasuryDelta)}B`}
                      </span>
                    )}
                    {eff.stabilityDelta && (
                      <span className={eff.stabilityDelta > 0 ? 'text-blue-300' : 'text-rose-400'}>
                        Estabilidade: {eff.stabilityDelta > 0 ? `+${eff.stabilityDelta}` : eff.stabilityDelta} pts
                      </span>
                    )}
                    {eff.approvalDelta && (
                      <span className={eff.approvalDelta > 0 ? 'text-indigo-300' : 'text-rose-400'}>
                        Aprovação: {eff.approvalDelta > 0 ? `+${eff.approvalDelta}%` : `${eff.approvalDelta}%`}
                      </span>
                    )}
                    {eff.inflationDelta && (
                      <span className={eff.inflationDelta > 0 ? 'text-rose-400' : 'text-emerald-400'}>
                        Inflação: {eff.inflationDelta > 0 ? `+${eff.inflationDelta}%` : `${eff.inflationDelta}%`}
                      </span>
                    )}
                    {eff.gdpGrowthDelta && (
                      <span className={eff.gdpGrowthDelta > 0 ? 'text-emerald-400' : 'text-rose-400'}>
                        PIB: {eff.gdpGrowthDelta > 0 ? `+${eff.gdpGrowthDelta}%` : `${eff.gdpGrowthDelta}%`}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
