import React from 'react';
import { useGame } from '../../context/GameContext';
import { 
  ShieldAlert, 
  Swords, 
  Users, 
  Plane, 
  Anchor,
  MapPin, 
  ArrowRight,
  Shield,
  Compass
} from 'lucide-react';
import { Flag } from '../common/Flag';

export const WarResolutionModal: React.FC = () => {
  const { state, dismissBattleReport } = useGame();
  const battle = state.activeBattleReport;

  if (!battle) return null;

  const attacker = state.countries[battle.attackerId];
  const defender = state.countries[battle.defenderId];
  const isPlayerAttacker = battle.attackerId === state.playerCountryId;
  const isPlayerWinner = (isPlayerAttacker && battle.attackerWon) || (!isPlayerAttacker && !battle.attackerWon);

  const theater = battle.theaterOutcomes;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
      <div className={`bg-[#161b22] border rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl flex flex-col ${
        isPlayerWinner ? 'border-amber-500/50' : 'border-rose-600/70'
      }`}>
        {/* Header do Confronto Militar */}
        <div className={`p-5 border-b border-[#30363d] flex items-center justify-between ${
          isPlayerWinner ? 'bg-amber-950/30' : 'bg-rose-950/40'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl border ${isPlayerWinner ? 'bg-amber-900/40 border-amber-500/50 text-amber-400' : 'bg-rose-900/40 border-rose-500/50 text-rose-400'}`}>
              <Swords className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                RELATÓRIO TÁTICO DE COMBATE MULTI-TEATRO • {battle.dateLabel}
              </span>
              <h2 className="text-lg font-bold text-white font-sans flex items-center gap-2">
                {isPlayerWinner ? 'VITÓRIA TÁTICA DAS SUAS FORÇAS' : 'RECUO E PRESSÃO NO FRONT'}
              </h2>
            </div>
          </div>
        </div>

        {/* Corpo com Beligerantes, Teatros e Baixas */}
        <div className="p-5 space-y-4 text-xs overflow-y-auto max-h-[75vh] custom-scrollbar">
          {/* Status dos Teatros de Operações */}
          {theater && (
            <div className="grid grid-cols-3 gap-2 bg-[#0d1117] p-3 rounded-xl border border-[#30363d] text-center">
              <div>
                <span className="text-[9px] uppercase text-slate-400 font-bold block">Superioridade Aérea</span>
                <span className={`text-[11px] font-mono font-bold ${
                  theater.airSuperiority === 'attacker' ? 'text-amber-400' : theater.airSuperiority === 'defender' ? 'text-blue-400' : 'text-slate-400'
                }`}>
                  {theater.airSuperiority === 'attacker' ? `${attacker?.name || 'Atacante'}` : theater.airSuperiority === 'defender' ? `${defender?.name || 'Defensor'}` : 'Contestada'}
                </span>
              </div>

              <div>
                <span className="text-[9px] uppercase text-slate-400 font-bold block">Domínio Naval</span>
                <span className={`text-[11px] font-mono font-bold ${
                  theater.navalSuperiority === 'attacker' ? 'text-amber-400' : theater.navalSuperiority === 'defender' ? 'text-blue-400' : 'text-slate-400'
                }`}>
                  {theater.navalSuperiority === 'attacker' ? `${attacker?.name || 'Atacante'}` : theater.navalSuperiority === 'defender' ? `${defender?.name || 'Defensor'}` : theater.navalSuperiority === 'inapplicable' ? 'Sem Litoral' : 'Equilibrado'}
                </span>
              </div>

              <div>
                <span className="text-[9px] uppercase text-slate-400 font-bold block">Front Terrestre</span>
                <span className={`text-[11px] font-mono font-bold ${
                  theater.landOutcome === 'attacker_advance' ? 'text-amber-400' : theater.landOutcome === 'defender_repelled' ? 'text-emerald-400' : 'text-slate-300'
                }`}>
                  {theater.landOutcome === 'attacker_advance' ? 'Rompimento' : theater.landOutcome === 'defender_repelled' ? 'Defesa Repeliu' : 'Impasse'}
                </span>
              </div>
            </div>
          )}

          {/* Card dos Beligerantes */}
          <div className="grid grid-cols-2 gap-3 bg-[#0d1117] p-4 rounded-xl border border-[#30363d]">
            {/* Forças Atacantes */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Flag countryId={attacker?.id || ''} countryName={attacker?.name || ''} size="md" />
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block">Força Atacante</span>
                  <span className="font-bold text-white text-xs">{attacker?.name || battle.attackerId}</span>
                </div>
              </div>
              <div className="space-y-1 text-[11px] font-mono bg-[#161b22] p-2.5 rounded-lg border border-[#21262d]">
                <div className="flex justify-between text-slate-300">
                  <span className="flex items-center gap-1 text-slate-400"><Users className="w-3 h-3 text-rose-400" /> Baixas:</span>
                  <span className="text-rose-400 font-bold">-{battle.attackerLosses.personnel.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span className="flex items-center gap-1 text-slate-400"><Shield className="w-3 h-3 text-amber-400" /> Blindados:</span>
                  <span className="text-amber-300">-{battle.attackerLosses.divisions} div</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span className="flex items-center gap-1 text-slate-400"><Plane className="w-3 h-3 text-blue-400" /> Aviação:</span>
                  <span className="text-blue-300">-{battle.attackerLosses.airWings} esq</span>
                </div>
                {((battle.attackerLosses.navalFleets ?? 0) > 0 || (battle.attackerLosses.submarines ?? 0) > 0 || (battle.attackerLosses.aircraftCarriers ?? 0) > 0) && (
                  <div className="flex justify-between text-slate-300">
                    <span className="flex items-center gap-1 text-slate-400"><Anchor className="w-3 h-3 text-cyan-400" /> Marinha:</span>
                    <span className="text-cyan-300">
                      -{battle.attackerLosses.navalFleets ?? 0} nav {(battle.attackerLosses.submarines ?? 0) > 0 ? `• -${battle.attackerLosses.submarines ?? 0} sub` : ''} {(battle.attackerLosses.aircraftCarriers ?? 0) > 0 ? `• -${battle.attackerLosses.aircraftCarriers ?? 0} PA` : ''}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Forças Defensoras */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Flag countryId={defender?.id || ''} countryName={defender?.name || ''} size="md" />
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block">Força Defensora</span>
                  <span className="font-bold text-white text-xs">{defender?.name || battle.defenderId}</span>
                </div>
              </div>
              <div className="space-y-1 text-[11px] font-mono bg-[#161b22] p-2.5 rounded-lg border border-[#21262d]">
                <div className="flex justify-between text-slate-300">
                  <span className="flex items-center gap-1 text-slate-400"><Users className="w-3 h-3 text-rose-400" /> Baixas:</span>
                  <span className="text-rose-400 font-bold">-{battle.defenderLosses.personnel.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span className="flex items-center gap-1 text-slate-400"><Shield className="w-3 h-3 text-amber-400" /> Blindados:</span>
                  <span className="text-amber-300">-{battle.defenderLosses.divisions} div</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span className="flex items-center gap-1 text-slate-400"><Plane className="w-3 h-3 text-blue-400" /> Aviação:</span>
                  <span className="text-blue-300">-{battle.defenderLosses.airWings} esq</span>
                </div>
                {((battle.defenderLosses.navalFleets ?? 0) > 0 || (battle.defenderLosses.submarines ?? 0) > 0 || (battle.defenderLosses.aircraftCarriers ?? 0) > 0) && (
                  <div className="flex justify-between text-slate-300">
                    <span className="flex items-center gap-1 text-slate-400"><Anchor className="w-3 h-3 text-cyan-400" /> Marinha:</span>
                    <span className="text-cyan-300">
                      -{battle.defenderLosses.navalFleets ?? 0} nav {(battle.defenderLosses.submarines ?? 0) > 0 ? `• -${battle.defenderLosses.submarines ?? 0} sub` : ''} {(battle.defenderLosses.aircraftCarriers ?? 0) > 0 ? `• -${battle.defenderLosses.aircraftCarriers ?? 0} PA` : ''}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Dinâmica Territorial e Deslocamento da Linha de Frente */}
          <div className="bg-[#0d1117] p-3.5 rounded-xl border border-[#30363d] space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
              <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-blue-400" /> Deslocamento da Linha de Frente</span>
              <span className="font-mono text-amber-400">{battle.territoryShiftPercent > 0 ? `+${battle.territoryShiftPercent}% de avanço` : `${battle.territoryShiftPercent}% de recuo`}</span>
            </div>
            <div className="w-full h-2 bg-[#21262d] rounded-full overflow-hidden flex">
              <div 
                className="h-full bg-blue-500 transition-all"
                style={{ width: `${Math.max(10, Math.min(90, 50 + battle.territoryShiftPercent * 3))}%` }}
              />
              <div 
                className="h-full bg-rose-500 transition-all flex-1"
              />
            </div>
          </div>

          {/* Dossiê de Inteligência do Estado-Maior */}
          <div className="bg-[#0d1117] p-3.5 rounded-xl border border-[#30363d] space-y-1.5">
            <div className="text-[10px] text-slate-400 uppercase font-semibold flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" /> Avaliação do Estado-Maior Conjunto
            </div>
            <p className="text-slate-300 text-xs leading-relaxed">
              {battle.report}
            </p>
          </div>
        </div>

        {/* Botão de Fechar / Reconhecer */}
        <div className="p-4 bg-[#0d1117] border-t border-[#30363d]">
          <button
            onClick={dismissBattleReport}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition active:scale-95 shadow-md"
          >
            <span>CONFIRMAR DESPACHO OPERACIONAL</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

