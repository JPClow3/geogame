import React, { useState } from 'react';
import { useGame } from '../../context/GameContext';
import { 
  ShieldAlert, 
  Swords, 
  Plane, 
  Anchor, 
  Zap, 
  ShieldCheck, 
  ShoppingBag, 
  Activity,
  Flame,
  Radiation,
  Eye,
  Radio,
  Crosshair,
  Cpu
} from 'lucide-react';
import { calculateMilitaryPowerScore } from '../../engine/militaryEngine';
import { getDefconColor } from '../../utils/formatters';
import { Flag } from '../common/Flag';
import { soundManager } from '../../utils/audio';
import { DiplomaticActionType } from '../../types/diplomacy';

export const MilitaryDashboard: React.FC = () => {
  const { state, buyMilitaryUnit, setMobilization, setSelectedTargetCountry, triggerDiplomaticAction } = useGame();
  const player = state.countries[state.playerCountryId];

  // Estado de Doutrina Nuclear
  const [nuclearDoctrine, setNuclearDoctrine] = useState<'NFU' | 'MAD' | 'PREEMPTIVE'>('MAD');
  const [targetCovertCountryId, setTargetCovertCountryId] = useState<string>('RUS');

  if (!player) return null;

  const { armedForces } = player;
  const powerScore = calculateMilitaryPowerScore(player);
  const defconStyle = getDefconColor(player.defcon);
  const otherCountries = Object.values(state.countries).filter(c => c.id !== player.id);

  const handleProcure = (unitType: 'division' | 'airWing' | 'navalFleet' | 'submarine' | 'carrier' | 'airDefense' | 'cyber') => {
    soundManager.playClick();
    buyMilitaryUnit(unitType);
  };

  const handleExecuteCovertOp = (opType: DiplomaticActionType) => {
    soundManager.playClick();
    triggerDiplomaticAction(opType, targetCovertCountryId);
  };

  const procurementItems = [
    { id: 'division' as const, name: 'Divisão Mecanizada / Blindada', costTreasury: 2.0, costBudget: 0.5, icon: Swords, desc: '+12.000 soldados de infantaria mecanizada e tanques de combate' },
    { id: 'airWing' as const, name: 'Esquadrão de Caças Multimissão', costTreasury: 3.5, costBudget: 0.8, icon: Plane, desc: '+24 caças de 5ª geração com armas de precisão e drones leais' },
    { id: 'navalFleet' as const, name: 'Grupo de Escolta Naval (Fragatas/Destróieres)', costTreasury: 4.0, costBudget: 1.0, icon: Anchor, desc: '+4 navios de guerra de superfície com mísseis antinavio' },
    { id: 'submarine' as const, name: 'Submarino de Ataque Furtivo', costTreasury: 2.8, costBudget: 0.6, icon: Anchor, desc: '+1 submarino moderno para interdição de rotas marítimas' },
    { id: 'carrier' as const, name: 'Grupo de Batalha com Porta-Aviões', costTreasury: 14.0, costBudget: 2.5, icon: Anchor, desc: '+1 navio capitânia para projeção global de poder aéreo' },
    { id: 'airDefense' as const, name: 'Modernização de Defesa Antiaérea', costTreasury: 6.0, costBudget: 1.2, icon: ShieldCheck, desc: '+1 nível no escudo nacional de interceptação de mísseis' },
    { id: 'cyber' as const, name: 'Expansão do Comando Cibernético', costTreasury: 3.0, costBudget: 0.6, icon: Zap, desc: '+5 pontos em capacidade de ciberguerra ofensiva e defensiva' },
  ];

  return (
    <div className="p-5 space-y-6 overflow-y-auto max-h-[calc(100vh-80px)] custom-scrollbar">
      {/* 1. Header da Sala de Guerra / Comando das Forças Armadas */}
      <div className="bg-[#161b22] p-5 rounded-2xl border border-[#30363d] shadow-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs text-rose-400 uppercase font-semibold flex items-center gap-1.5 font-mono tracking-wider">
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            COMANDO SUPREMO DAS FORÇAS ARMADAS • SALA DE SITUAÇÃO
          </div>
          <h2 className="text-xl font-bold text-white mt-1 font-sans">
            Ministério da Defesa & Estado-Maior Conjunto
          </h2>
          <p className="text-xs text-slate-400">
            Doutrina militar: <strong className="text-blue-300">{armedForces.doctrine}</strong> • Prontidão de combate: <strong className="text-emerald-300">{armedForces.readiness}%</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-[#0d1117] px-4 py-2 rounded-xl border border-[#30363d] text-right">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Poder Militar Global</div>
            <div className="text-base font-mono font-bold text-rose-400">{powerScore} pts</div>
          </div>
          <div className={`px-4 py-2 rounded-xl border font-mono font-bold text-xs flex items-center gap-2 ${defconStyle.bg} ${defconStyle.text} ${defconStyle.border}`}>
            <span>DEFCON {player.defcon}</span>
          </div>
        </div>
      </div>

      {/* 2. Seletor de Mobilização e Conflitos Ativos */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-[#161b22] p-5 rounded-2xl border border-[#30363d] shadow-sm space-y-3">
          <div className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
            <span className="flex items-center gap-1.5"><Activity className="w-4 h-4 text-blue-400" /> Nível de Mobilização Militar</span>
            <span className="text-[11px] font-mono text-blue-400 font-bold">{player.mobilization}</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(['Paz', 'Prontidão', 'Parcial', 'Geral'] as const).map(mob => (
              <button
                key={mob}
                onClick={() => setMobilization(mob)}
                className={`py-2 px-3 rounded-xl text-xs font-bold font-mono transition border ${
                  player.mobilization === mob
                    ? 'bg-rose-950 text-rose-200 border-rose-500/50 shadow-sm'
                    : 'bg-[#0d1117] text-slate-400 border-[#30363d] hover:bg-[#21262d]'
                }`}
              >
                {mob}
              </button>
            ))}
          </div>

          <p className="text-[11px] text-slate-400 leading-tight">
            A Mobilização Geral confere bônus tático ofensivo às divisões terrestres durante guerras ativas, aumentando os custos de prontidão.
          </p>
        </div>

        {/* Status de Guerras Ativas */}
        <div className="lg:col-span-6 bg-[#161b22] p-5 rounded-2xl border border-[#30363d] shadow-sm space-y-3">
          <div className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
            <span className="flex items-center gap-1.5"><Flame className="w-4 h-4 text-rose-400" /> Conflitos Armados Ativos</span>
            <span className="text-[11px] text-slate-400 font-mono">Cansaço de Guerra: <strong className="text-rose-400">{player.warExhaustion}%</strong></span>
          </div>

          {player.atWarWith && player.atWarWith.length > 0 ? (
            <div className="space-y-2">
              {player.atWarWith.map(enemyId => {
                const enemy = state.countries[enemyId];
                return (
                  <div key={enemyId} className="bg-rose-950/30 border border-rose-500/40 p-3 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Flag countryId={enemyId} countryName={enemy?.name} size="md" />
                      <div>
                        <div className="font-bold text-xs text-rose-200">ESTADO DE GUERRA: {enemy?.name || enemyId}</div>
                        <div className="text-[10px] text-slate-400">Combates no front a cada virada de mês</div>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        soundManager.playClick();
                        if (enemy) setSelectedTargetCountry(enemy);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-rose-900 text-white text-xs font-bold hover:bg-rose-800 transition"
                    >
                      Dossiê
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-[#0d1117] p-4 rounded-xl border border-[#30363d] text-center">
              <span className="text-xs text-emerald-400 font-semibold">Nenhum conflito armado ativo. A nação encontra-se em paz.</span>
            </div>
          )}
        </div>
      </div>

      {/* 3. Composição e Inventário das Forças Armadas */}
      <div className="bg-[#161b22] p-5 rounded-2xl border border-[#30363d] shadow-sm">
        <div className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-4 flex items-center gap-2">
          <Swords className="w-4 h-4 text-rose-400" />
          Inventário Estratégico & Forças Ativas
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          <div className="bg-[#0d1117] p-3 rounded-xl border border-[#30363d] text-center">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Exército</div>
            <div className="text-lg font-mono font-bold text-white mt-1">{armedForces.armyDivisions}</div>
            <div className="text-[10px] text-slate-400">Divisões</div>
          </div>

          <div className="bg-[#0d1117] p-3 rounded-xl border border-[#30363d] text-center">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Força Aérea</div>
            <div className="text-lg font-mono font-bold text-white mt-1">{armedForces.airWings}</div>
            <div className="text-[10px] text-slate-400">Esquadrões</div>
          </div>

          <div className="bg-[#0d1117] p-3 rounded-xl border border-[#30363d] text-center">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Marinha</div>
            <div className="text-lg font-mono font-bold text-white mt-1">{armedForces.navalFleets}</div>
            <div className="text-[10px] text-slate-400">Fragatas / Escoltas</div>
          </div>

          <div className="bg-[#0d1117] p-3 rounded-xl border border-[#30363d] text-center">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Submarinos</div>
            <div className="text-lg font-mono font-bold text-white mt-1">{armedForces.submarines}</div>
            <div className="text-[10px] text-slate-400">Em Operação</div>
          </div>

          <div className="bg-[#0d1117] p-3 rounded-xl border border-[#30363d] text-center">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Porta-Aviões</div>
            <div className="text-lg font-mono font-bold text-white mt-1">{armedForces.aircraftCarriers}</div>
            <div className="text-[10px] text-slate-400">Grupos de Batalha</div>
          </div>

          <div className="bg-[#0d1117] p-3 rounded-xl border border-[#30363d] text-center">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Defesa Antiaérea</div>
            <div className="text-lg font-mono font-bold text-blue-300 mt-1">Nv. {armedForces.airDefenseLevel} / 5</div>
            <div className="text-[10px] text-slate-400">Cúpula de Mísseis</div>
          </div>

          <div className="bg-[#0d1117] p-3 rounded-xl border border-[#30363d] text-center">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Cibercomando</div>
            <div className="text-lg font-mono font-bold text-purple-300 mt-1">{armedForces.cyberPower} / 100</div>
            <div className="text-[10px] text-slate-400">Poder Hacker</div>
          </div>

          <div className="bg-[#0d1117] p-3 rounded-xl border border-[#30363d] text-center">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Ogivas Nucleares</div>
            <div className="text-lg font-mono font-bold text-amber-400 mt-1">{armedForces.nuclearWarheads}</div>
            <div className="text-[10px] text-slate-400">Dissuasão Total</div>
          </div>
        </div>
      </div>

      {/* 4. DOUTRINA DE DISSUASÃO NUCLEAR & TRÍADE ESTRATÉGICA */}
      <div className="bg-[#161b22] p-5 rounded-2xl border border-amber-500/40 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-[#30363d] pb-3">
          <div className="flex items-center gap-2">
            <Radiation className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-sans">
                Doutrina de Dissuasão Nuclear & Tríade Estratégica
              </h3>
              <span className="text-[11px] text-slate-400">Controle de lançamento, alerta antecipado e vetores balísticos</span>
            </div>
          </div>

          <span className={`text-xs px-3 py-1 rounded-full font-mono font-bold border ${
            armedForces.nuclearWarheads > 0
              ? 'bg-amber-950 text-amber-300 border-amber-500/50'
              : 'bg-[#0d1117] text-slate-400 border-[#30363d]'
          }`}>
            {armedForces.nuclearWarheads > 0 ? `${armedForces.nuclearWarheads} OGIVAS ATIVAS` : 'ESTADO NÃO-NUCLEAR'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            { id: 'NFU' as const, name: 'Não Primeiro Uso (NFU)', desc: 'Ogivas só podem ser lançadas em retaliação a um ataque nuclear inimigo confirmado. Reduz tensões diplomáticas globais.' },
            { id: 'MAD' as const, name: 'Destruição Mútua Assegurada (MAD)', desc: 'Retaliação massiva automática e imediata contra qualquer agressão existencial de grande escala.' },
            { id: 'PREEMPTIVE' as const, name: 'Ataque Preventivo (Primeiro Ataque)', desc: 'Autoriza ataques táticos atômicos diante de ameaça iminente. Eleva poder dissuasório mas atrai sanções.' },
          ].map(doc => (
            <button
              key={doc.id}
              onClick={() => {
                soundManager.playClick();
                setNuclearDoctrine(doc.id);
              }}
              className={`p-3.5 rounded-xl border text-left flex flex-col justify-between transition ${
                nuclearDoctrine === doc.id
                  ? 'bg-amber-950/40 border-amber-500 text-white shadow-md'
                  : 'bg-[#0d1117] border-[#30363d] text-slate-400 hover:bg-[#21262d]'
              }`}
            >
              <div>
                <span className="font-bold text-xs text-amber-300 block mb-1">{doc.name}</span>
                <p className="text-[11px] text-slate-300 leading-tight">{doc.desc}</p>
              </div>
              <span className="text-[10px] font-mono text-amber-400 mt-2 font-bold">
                {nuclearDoctrine === doc.id ? '● Doutrina Ativa' : '○ Selecionar'}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 5. AGÊNCIA DE OPERAÇÕES SECRETAS & GUERRA HÍBRIDA */}
      <div className="bg-[#161b22] p-5 rounded-2xl border border-[#30363d] shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#30363d] pb-3">
          <div className="flex items-center gap-2">
            <Eye className="w-5 h-5 text-purple-400" />
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-sans">
                Agência de Inteligência & Guerra Secreta
              </h3>
              <span className="text-[11px] text-slate-400">Operações clandestinas, espionagem industrial e ações encobertas</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-300 font-medium">País Alvo:</span>
            <select
              value={targetCovertCountryId}
              onChange={e => setTargetCovertCountryId(e.target.value)}
              className="bg-[#0d1117] border border-[#30363d] rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-semibold"
            >
              {otherCountries.map(c => (
                <option key={c.id} value={c.id}>{c.name} ({c.id})</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { id: 'COVERT_TECH_THEFT' as const, name: 'Espionagem Tecnológica', cost: 1.5, icon: Cpu, desc: 'Infiltra centros de pesquisa do alvo para roubar blueprints de chips e defesa.' },
            { id: 'COVERT_DESTABILIZE' as const, name: 'Desestabilização Política', cost: 2.0, icon: Radio, desc: 'Financia dissidentes e campanhas de desinformação para derrubar estabilidade do rival.' },
            { id: 'COVERT_SABOTAGE' as const, name: 'Sabotagem Industrial', cost: 2.5, icon: Crosshair, desc: 'Comandos clandestinos detonam depósitos e reduzem estoques de commodities do alvo.' },
            { id: 'COVERT_CYBER' as const, name: 'Ataque Cibernético Ofensivo', cost: 0.8, icon: Zap, desc: 'Lança malware destruidor contra a rede elétrica e sistemas bancários do rival.' },
          ].map(op => {
            const Icon = op.icon;
            const canAfford = player.treasury >= op.cost;

            return (
              <div
                key={op.id}
                className="bg-[#0d1117] p-4 rounded-xl border border-[#30363d] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1.5 text-purple-400">
                    <Icon className="w-4 h-4" />
                    <span className="font-bold text-xs text-white">{op.name}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-tight mb-3">{op.desc}</p>
                </div>

                <div className="pt-2 border-t border-[#21262d] flex items-center justify-between">
                  <span className="text-[10px] font-mono text-slate-400 font-bold">${op.cost}B</span>
                  <button
                    onClick={() => handleExecuteCovertOp(op.id)}
                    disabled={!canAfford}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition ${
                      canAfford
                        ? 'bg-purple-600 hover:bg-purple-500 text-white active:scale-95 shadow-sm'
                        : 'bg-[#21262d] text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    Executar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 6. Loja de Aquisição & Modernização Bélica */}
      <div className="bg-[#161b22] p-5 rounded-2xl border border-[#30363d] shadow-sm">
        <div className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-4 flex items-center justify-between">
          <span className="flex items-center gap-2"><ShoppingBag className="w-4 h-4 text-emerald-400" /> Contratos de Aquisição Militar & Defesa</span>
          <span className="text-xs text-slate-400 font-mono">Tesouro Disponível: <strong className="text-emerald-400">${player.treasury.toFixed(1)}B</strong></span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {procurementItems.map(item => {
            const Icon = item.icon;
            const canAfford = player.treasury >= item.costTreasury;

            return (
              <div
                key={item.id}
                className="bg-[#0d1117] p-4 rounded-xl border border-[#30363d] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-xs text-slate-200 flex items-center gap-1.5">
                      <Icon className="w-4 h-4 text-blue-400" />
                      {item.name}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-tight mb-3">
                    {item.desc}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#30363d]">
                  <div className="text-[10px] text-slate-400 font-mono">
                    Custo: <strong className="text-emerald-400">${item.costTreasury}B</strong> (+${item.costBudget}B/ano)
                  </div>
                  <button
                    onClick={() => handleProcure(item.id)}
                    disabled={!canAfford}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition ${
                      canAfford
                        ? 'bg-blue-600 hover:bg-blue-500 text-white active:scale-95 shadow-sm'
                        : 'bg-[#21262d] text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    Adquirir
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
