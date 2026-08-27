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
  Cpu, 
  Clock, 
  AlertTriangle, 
  Layers, 
  CheckCircle2, 
  X,
  Compass
} from 'lucide-react';
import { 
  calculateTheaterPowerScores, 
  calculateSecondStrikeCapability, 
  getMilitaryDoctrineModifiers, 
  isLandlocked,
  PROCUREMENT_CATALOG
} from '../../engine/militaryEngine';
import { getDefconColor, formatCurrency } from '../../utils/formatters';
import { Flag } from '../common/Flag';
import { soundManager } from '../../utils/audio';
import { DiplomaticActionType } from '../../types/diplomacy';
import { MilitaryUnitType } from '../../types/country';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

export const MilitaryDashboard: React.FC = () => {
  const { 
    state, 
    orderMilitaryUnit, 
    cancelMilitaryContract,
    setMilitaryDoctrine,
    setNuclearDoctrine,
    launchNuclearStrike,
    setMobilization, 
    setSelectedTargetCountry, 
    triggerDiplomaticAction 
  } = useGame();

  const player = state.countries[state.playerCountryId];

  const [targetCovertCountryId, setTargetCovertCountryId] = useState<string>('RUS');
  const [targetNuclearCountryId, setTargetNuclearCountryId] = useState<string>('RUS');
  const [nuclearStrikeType, setNuclearStrikeType] = useState<'TACTICAL' | 'STRATEGIC'>('TACTICAL');
  const [showNuclearConfirm, setShowNuclearConfirm] = useState<boolean>(false);

  if (!player) return null;

  const { armedForces } = player;
  const theaterScores = calculateTheaterPowerScores(player);
  const secondStrike = calculateSecondStrikeCapability(player);
  const doctrineModifiers = getMilitaryDoctrineModifiers(armedForces.doctrine);
  const defconStyle = getDefconColor(player.defcon);
  const otherCountries = Object.values(state.countries).filter(c => c.id !== player.id);
  const isPlayerLandlocked = isLandlocked(player.id);
  const procurementQueue = player.militaryProcurementQueue || [];

  const handleOrderProcurement = (unitType: MilitaryUnitType) => {
    soundManager.playClick();
    orderMilitaryUnit(unitType);
  };

  const handleCancelProcurement = (contractId: string) => {
    soundManager.playClick();
    cancelMilitaryContract(contractId);
  };

  const handleExecuteCovertOp = (opType: DiplomaticActionType) => {
    soundManager.playClick();
    triggerDiplomaticAction(opType, targetCovertCountryId);
  };

  const handleNuclearLaunch = () => {
    soundManager.playWarning();
    launchNuclearStrike(targetNuclearCountryId, nuclearStrikeType);
    setShowNuclearConfirm(false);
  };

  const isNuclearLaunchAuthorized = armedForces.nuclearWarheads > 0 && (
    player.defcon === 1 || 
    (player.atWarWith && player.atWarWith.length > 0) || 
    armedForces.nuclearDoctrine === 'PREEMPTIVE'
  );

  const targetCountry = state.countries[targetNuclearCountryId];

  return (
    <div className="p-4 sm:p-5 space-y-5 overflow-y-auto max-h-[calc(100vh-80px)] custom-scrollbar">
      {/* 1. Header da Sala de Guerra / Comando das Forças Armadas */}
      <Card variant="glass" className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs text-rose-400 uppercase font-semibold flex items-center gap-1.5 font-mono tracking-wider">
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            COMANDO SUPREMO DAS FORÇAS ARMADAS • SALA DE SITUAÇÃO
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-white mt-1 font-sans">
            Ministério da Defesa & Estado-Maior Conjunto
          </h2>
          <p className="text-xs text-slate-400">
            Doutrina militar: <strong className="text-blue-300">{armedForces.doctrine}</strong> • Prontidão de combate: <strong className="text-emerald-300">{armedForces.readiness}%</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-[#0d131f] px-3.5 py-2 rounded-xl border border-[#232f42] text-right">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Poder Militar Global</div>
            <div className="text-base font-mono font-bold text-rose-400 tabular-nums">{theaterScores.totalPower} pts</div>
          </div>
          <div className={`px-3.5 py-2 rounded-xl border font-mono font-bold text-xs flex items-center gap-2 ${defconStyle.bg} ${defconStyle.text} ${defconStyle.border}`}>
            <span>DEFCON {player.defcon}</span>
          </div>
        </div>
      </Card>

      {/* 2. Resumo de Poder por Teatro Operacional (Terrestre, Aéreo, Naval, Cibernético, Nuclear) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <Card variant="glass" className="p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Terrestre</span>
            <Swords className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2">
            <div className="text-base sm:text-lg font-mono font-bold text-white tabular-nums">{theaterScores.landPower} pts</div>
            <div className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 truncate">{armedForces.armyDivisions} Divisões • {armedForces.activePersonnel.toLocaleString()} homens</div>
          </div>
        </Card>

        <Card variant="glass" className="p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Aéreo</span>
            <Plane className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-2">
            <div className="text-base sm:text-lg font-mono font-bold text-white tabular-nums">{theaterScores.airPower} pts</div>
            <div className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 truncate">{armedForces.airWings} Esquadrões • Def. Nv {armedForces.airDefenseLevel}/5</div>
          </div>
        </Card>

        <Card variant="glass" className="p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Naval</span>
            <Anchor className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-2">
            <div className="text-base sm:text-lg font-mono font-bold text-white tabular-nums">
              {isPlayerLandlocked ? '0 pts' : `${theaterScores.navalPower} pts`}
            </div>
            <div className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 truncate">
              {isPlayerLandlocked ? 'Sem saída para mar' : `${armedForces.navalFleets} Navios • ${armedForces.submarines} Subs • ${armedForces.aircraftCarriers} PA`}
            </div>
          </div>
        </Card>

        <Card variant="glass" className="p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Ciberguerra</span>
            <Zap className="w-4 h-4 text-purple-400" />
          </div>
          <div className="mt-2">
            <div className="text-base sm:text-lg font-mono font-bold text-white tabular-nums">{theaterScores.cyberPower} pts</div>
            <div className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 truncate">Capacidade: {armedForces.cyberPower}/100</div>
          </div>
        </Card>

        <Card variant="glass" className="p-3.5 flex flex-col justify-between border-amber-500/30">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">Tríade Nuclear</span>
            <Radiation className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2">
            <div className="text-base sm:text-lg font-mono font-bold text-amber-300 tabular-nums">{theaterScores.nuclearDeterrence} pts</div>
            <div className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 truncate">{armedForces.nuclearWarheads} Ogivas Ativas</div>
          </div>
        </Card>
      </div>

      {/* 3. Seletor de Mobilização e Conflitos Ativos */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card variant="glass" className="lg:col-span-6 p-4 sm:p-5 space-y-3">
          <div className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
            <span className="flex items-center gap-1.5"><Activity className="w-4 h-4 text-blue-400" /> Nível de Mobilização Militar</span>
            <Badge variant="glow" className="font-mono text-[10px]">{player.mobilization}</Badge>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(['Paz', 'Prontidão', 'Parcial', 'Geral'] as const).map(mob => (
              <button
                key={mob}
                onClick={() => setMobilization(mob)}
                className={`py-2 px-3 rounded-xl text-xs font-bold font-mono transition border cursor-pointer ${
                  player.mobilization === mob
                    ? 'bg-rose-950 text-rose-200 border-rose-500/50 shadow-sm'
                    : 'bg-[#0d131f] text-slate-400 border-[#232f42] hover:bg-[#182233]'
                }`}
              >
                {mob}
              </button>
            ))}
          </div>

          <p className="text-[11px] text-slate-400 leading-tight">
            A Mobilização Geral confere bônus tático ofensivo (+30%) às divisões terrestres e de prontidão durante guerras ativas.
          </p>
        </Card>

        {/* Status de Guerras Ativas */}
        <Card variant="glass" className="lg:col-span-6 p-4 sm:p-5 space-y-3">
          <div className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
            <span className="flex items-center gap-1.5"><Flame className="w-4 h-4 text-rose-400" /> Conflitos Armados Ativos</span>
            <span className="text-[11px] text-slate-400 font-mono">Cansaço de Guerra: <strong className="text-rose-400 tabular-nums">{player.warExhaustion}%</strong></span>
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
                        <div className="text-[10px] text-slate-400">Combates no front aéreo, naval e terrestre a cada turno</div>
                      </div>
                    </div>
                    <Button
                      size="xs"
                      variant="destructive"
                      onClick={() => {
                        soundManager.playClick();
                        if (enemy) setSelectedTargetCountry(enemy);
                      }}
                    >
                      Dossiê
                    </Button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-[#0d131f] p-4 rounded-xl border border-[#232f42] text-center">
              <span className="text-xs text-emerald-400 font-semibold">Nenhum conflito armado ativo. A nação encontra-se em paz.</span>
            </div>
          )}
        </Card>
      </div>

      {/* 4. DOUTRINA MILITAR ESTRATÉGICA (Gameplay Impact) */}
      <Card variant="glass" className="p-4 sm:p-5 border-blue-500/30 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#232f42] pb-3">
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-cyan-400" />
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-sans">
                Doutrina Militar & Estrutura Operacional
              </h3>
              <span className="text-[11px] text-slate-400">Define o treinamento, a prioridade bélica e os bônus táticos das Forças Armadas</span>
            </div>
          </div>

          <Badge variant="glow" className="font-mono text-[10px]">
            DOUTRINA ATIVA: {armedForces.doctrine}
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { 
              id: 'Defensiva' as const, 
              name: 'Defensiva Territorial', 
              bônus: '+35% defesa em solo pátrio • -25% exaustão de guerra',
              penalidade: '-25% poder ofensivo expedicionário',
              desc: 'Fortificações, defesa antiaérea e foco em repelir invasões estrangeiras.'
            },
            { 
              id: 'Projeção Global' as const, 
              name: 'Projeção Global Aeronaval', 
              bônus: '+30% poder naval • +50% eficácia de Porta-Aviões • +25% superioridade aérea',
              penalidade: '+15% custos orçamentários de defesa',
              desc: 'Esquadras oceânicas, grupos de ataque expedicionários e alcance mundial.'
            },
            { 
              id: 'Dissuasão Nuclear' as const, 
              name: 'Dissuasão Nuclear & Tríade', 
              bônus: '+60% poder dissuasório • +35% sobrevivência de Segundo Ataque (MAD)',
              penalidade: '-15% força terrestre convencional',
              desc: 'Foco em vetores balísticos, submarinos estratégicos e garantia de aniquilação mútua.'
            },
            { 
              id: 'Guerra Híbrida' as const, 
              name: 'Guerra Híbrida & Assimétrica', 
              bônus: '+40% poder cibernético • +40% sucesso em operações secretas • Atrição de prontidão inimiga',
              penalidade: 'Menor eficácia em confrontos frontais massivos',
              desc: 'Ciberguerra, desinformação, sabotagem e enfraquecimento prévio do rival.'
            },
          ].map(doc => (
            <button
              key={doc.id}
              onClick={() => {
                soundManager.playClick();
                setMilitaryDoctrine(doc.id);
              }}
              className={`p-3.5 rounded-xl border text-left flex flex-col justify-between transition cursor-pointer ${
                armedForces.doctrine === doc.id
                  ? 'bg-blue-950/50 border-blue-500 text-white shadow-md'
                  : 'bg-[#0d131f] border-[#232f42] text-slate-400 hover:bg-[#182233]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-xs text-blue-300">{doc.name}</span>
                  {armedForces.doctrine === doc.id && <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />}
                </div>
                <p className="text-[11px] text-slate-300 leading-tight mb-2">{doc.desc}</p>
                <div className="text-[10px] space-y-0.5">
                  <div className="text-emerald-400 font-medium">✓ {doc.bônus}</div>
                  <div className="text-rose-400 font-medium">✗ {doc.penalidade}</div>
                </div>
              </div>
              <span className="text-[10px] font-mono text-cyan-400 mt-3 font-bold">
                {armedForces.doctrine === doc.id ? '● Doutrina em Vigor' : '○ Adotar Doutrina'}
              </span>
            </button>
          ))}
        </div>
      </Card>

      {/* 5. FILA DE CONTRATOS MILITARES EM ANDAMENTO (Construção Assíncrona) */}
      <Card variant="glass" className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#232f42] pb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-sans">
                Fila de Construção & Contratos em Andamento
              </h3>
              <span className="text-[11px] text-slate-400">Projetos militares em produção nos estaleiros, fábricas bélicas e centros de treino</span>
            </div>
          </div>

          <Badge variant="outline" className="font-mono text-[10px]">
            {procurementQueue.length} {procurementQueue.length === 1 ? 'PROJETO ATIVO' : 'PROJETOS ATIVOS'}
          </Badge>
        </div>

        {procurementQueue.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {procurementQueue.map(contract => {
              const progressPct = Math.round(((contract.totalMonths - contract.monthsRemaining) / contract.totalMonths) * 100);
              return (
                <div key={contract.id} className="bg-[#0d131f] p-4 rounded-xl border border-[#232f42] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-200">{contract.name}</span>
                    <span className="text-[10px] font-mono text-emerald-400 font-bold tabular-nums">{contract.monthsRemaining} meses restantes</span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-slate-400 font-mono tabular-nums">
                      <span>Progresso</span>
                      <span>{progressPct}%</span>
                    </div>
                    <div className="w-full bg-[#182233] h-2 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-emerald-500 transition-all duration-300"
                        style={{ width: `${Math.max(5, progressPct)}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono border-t border-[#232f42] pt-2">
                    <span className="tabular-nums">Manutenção: +${contract.costBudgetAnnual}B/ano</span>
                    <Button
                      size="xs"
                      variant="ghost"
                      className="text-rose-400 hover:text-rose-300 text-[10px] h-6 px-2"
                      onClick={() => handleCancelProcurement(contract.id)}
                    >
                      Cancelar (60% reemb.)
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-[#0d131f] p-4 rounded-xl border border-[#232f42] text-center">
            <span className="text-xs text-slate-400">Nenhum contrato bélico em andamento no momento. Adquira novas unidades na central abaixo.</span>
          </div>
        )}
      </Card>

      {/* 6. COMANDO NUCLEAR ESTRATÉGICO, MAD & SEGUNDO ATAQUE */}
      <Card variant="glass" className="p-4 sm:p-5 border-amber-500/40 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#232f42] pb-3">
          <div className="flex items-center gap-2">
            <Radiation className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-sans">
                Comando Nuclear Estratégico & Dissuasão (MAD)
              </h3>
              <span className="text-[11px] text-slate-400">Controle de lançamento balístico, retaliação automática e cálculo de Segundo Ataque</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant={armedForces.nuclearWarheads > 0 ? 'warning' : 'outline'} className="font-mono text-[10px]">
              {armedForces.nuclearWarheads > 0 ? `${armedForces.nuclearWarheads} OGIVAS DISPONÍVEIS` : 'ESTADO NÃO-NUCLEAR'}
            </Badge>
          </div>
        </div>

        {/* Tríade e Sobrevivência de Segundo Ataque */}
        {armedForces.nuclearWarheads > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-[#0d131f] p-4 rounded-xl border border-[#232f42]">
            <div>
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Garantia de Segundo Ataque (MAD)</div>
              <div className="text-sm sm:text-base font-mono font-bold text-emerald-400 mt-1">
                {secondStrike.secondStrikeReady ? 'ATIVA & ASSEGURADA' : 'INSUFICIENTE'}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5 tabular-nums">
                {secondStrike.survivableWarheads} ogivas sobrevivem a primeiro ataque
              </div>
            </div>

            <div>
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Dissuasão em Submarinos (SLBM)</div>
              <div className="text-sm sm:text-base font-mono font-bold text-cyan-300 mt-1 tabular-nums">
                {secondStrike.submarineWarheads} ogivas
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5 tabular-nums">
                {armedForces.submarines} submarinos de patrulha estratégica
              </div>
            </div>

            <div>
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Interceptação de Mísseis</div>
              <div className="text-sm sm:text-base font-mono font-bold text-blue-300 mt-1 tabular-nums">
                {Math.round(secondStrike.airDefenseInterceptRate * 100)}% taxa
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                Cúpula antiaérea Nível {armedForces.airDefenseLevel}/5
              </div>
            </div>
          </div>
        )}

        {/* Seletor de Doutrina Nuclear */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            { id: 'NFU' as const, name: 'Não Primeiro Uso (NFU)', desc: 'Ogivas só podem ser lançadas em retaliação a um ataque nuclear inimigo confirmado. Reduz tensões diplomáticas.' },
            { id: 'MAD' as const, name: 'Destruição Mútua Assegurada (MAD)', desc: 'Retaliação massiva automática e imediata contra qualquer agressão existencial. Dissuasão máxima.' },
            { id: 'PREEMPTIVE' as const, name: 'Ataque Preventivo (Primeiro Ataque)', desc: 'Autoriza ataques táticos atômicos diante de ameaça iminente. Eleva poder mas atrai sanções globais.' },
          ].map(doc => (
            <button
              key={doc.id}
              onClick={() => {
                soundManager.playClick();
                setNuclearDoctrine(doc.id);
              }}
              className={`p-3.5 rounded-xl border text-left flex flex-col justify-between transition cursor-pointer ${
                armedForces.nuclearDoctrine === doc.id || (!armedForces.nuclearDoctrine && doc.id === 'MAD')
                  ? 'bg-amber-950/40 border-amber-500 text-white shadow-md'
                  : 'bg-[#0d131f] border-[#232f42] text-slate-400 hover:bg-[#182233]'
              }`}
            >
              <div>
                <span className="font-bold text-xs text-amber-300 block mb-1">{doc.name}</span>
                <p className="text-[11px] text-slate-300 leading-tight">{doc.desc}</p>
              </div>
              <span className="text-[10px] font-mono text-amber-400 mt-2 font-bold">
                {armedForces.nuclearDoctrine === doc.id || (!armedForces.nuclearDoctrine && doc.id === 'MAD') ? '● Doutrina Ativa' : '○ Selecionar'}
              </span>
            </button>
          ))}
        </div>

        {/* Terminal de Autorização de Ataque Nuclear */}
        {armedForces.nuclearWarheads > 0 && (
          <div className="bg-[#0d131f] p-4 rounded-xl border border-rose-500/40 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400" />
                <span className="text-xs font-bold text-rose-300 uppercase tracking-wider font-mono">
                  Terminal de Lançamento Atômico
                </span>
              </div>

              <Badge variant={isNuclearLaunchAuthorized ? 'destructive' : 'outline'} className="font-mono text-[9px]">
                {isNuclearLaunchAuthorized ? 'LANÇAMENTO AUTORIZADO (DEFCON 1 / GUERRA)' : 'BLOQUEADO EM TEMPO DE PAZ'}
              </Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] text-slate-300 block mb-1">País Alvo:</label>
                <select
                  value={targetNuclearCountryId}
                  onChange={e => setTargetNuclearCountryId(e.target.value)}
                  className="w-full bg-[#121824] border border-[#232f42] rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-rose-500 font-semibold"
                >
                  {otherCountries.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.id})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] text-slate-300 block mb-1">Modalidade de Ataque:</label>
                <select
                  value={nuclearStrikeType}
                  onChange={e => setNuclearStrikeType(e.target.value as 'TACTICAL' | 'STRATEGIC')}
                  className="w-full bg-[#121824] border border-[#232f42] rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-rose-500 font-semibold"
                >
                  <option value="TACTICAL">Ataque Tático no Front (Destrói divisões)</option>
                  <option value="STRATEGIC">Ataque Estratégico Total (Alvo civil/industrial)</option>
                </select>
              </div>

              <div className="flex items-end">
                <Button
                  variant="destructive"
                  className="w-full"
                  disabled={!isNuclearLaunchAuthorized}
                  onClick={() => setShowNuclearConfirm(true)}
                >
                  Executar Lançamento
                </Button>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Modal de Confirmação de Ataque Nuclear */}
      {showNuclearConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
          <div className="bg-[#121824] border border-rose-600 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl space-y-4 p-5">
            <div className="flex items-center gap-3 text-rose-400 border-b border-[#232f42] pb-3">
              <AlertTriangle className="w-6 h-6 animate-pulse" />
              <div>
                <h3 className="text-base font-bold text-white">CONFIRMAÇÃO DE LANÇAMENTO NUCLEAR</h3>
                <span className="text-[11px] text-rose-300 font-mono">PROTOCOLO DE DESTRUIÇÃO EM MASSA</span>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Você está prestes a autorizar um <strong>{nuclearStrikeType === 'TACTICAL' ? 'Ataque Nuclear Tático' : 'Ataque Nuclear Estratégico Total'}</strong> contra <strong>{targetCountry?.name || targetNuclearCountryId}</strong>.
            </p>

            {targetCountry?.armedForces?.nuclearWarheads > 0 && (
              <div className="bg-rose-950/60 border border-rose-500/50 p-3 rounded-xl text-xs text-rose-200 space-y-1">
                <strong>ALERTA DE DESTRUIÇÃO MÚTUA ASSEGURADA (MAD):</strong>
                <p className="text-[11px] leading-tight text-rose-300">
                  {targetCountry.name} possui {targetCountry.armedForces.nuclearWarheads} ogivas nucleares e capacidade de Segundo Ataque. O lançamento provocará retaliação nuclear imediata contra o seu país!
                </p>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                variant="secondary"
                onClick={() => setShowNuclearConfirm(false)}
              >
                Abortar Missão
              </Button>
              <Button
                variant="destructive"
                onClick={handleNuclearLaunch}
              >
                Autorizar Código Vermelho
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 7. AGÊNCIA DE OPERAÇÕES SECRETAS & GUERRA HÍBRIDA */}
      <Card variant="glass" className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#232f42] pb-3">
          <div className="flex items-center gap-2">
            <Eye className="w-5 h-5 text-purple-400" />
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-sans">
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
              className="bg-[#0d131f] border border-[#232f42] rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-semibold"
            >
              {otherCountries.map(c => (
                <option key={c.id} value={c.id}>{c.name} ({c.id})</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
          {[
            { id: 'COVERT_ESPIONAGE' as const, name: 'Espionagem Clandestina', cost: 0.8, icon: Eye, desc: 'Infiltra células e expande o nível de inteligência HUMINT sobre o governo do alvo.' },
            { id: 'COVERT_TECH_THEFT' as const, name: 'Espionagem Tecnológica', cost: 1.5, icon: Cpu, desc: 'Infiltra centros de pesquisa do alvo para roubar blueprints de chips e defesa.' },
            { id: 'COVERT_DESTABILIZE' as const, name: 'Desestabilização Política', cost: 2.0, icon: Radio, desc: 'Financia dissidentes e campanhas de desinformação para derrubar estabilidade do rival.' },
            { id: 'COVERT_SABOTAGE' as const, name: 'Sabotagem Industrial', cost: 2.5, icon: Crosshair, desc: 'Comandos clandestinos detonam depósitos e reduzem estoques de commodities do alvo.' },
            { id: 'COVERT_CYBER' as const, name: 'Ataque Cibernético', cost: 0.8, icon: Zap, desc: 'Lança malware destruidor contra a rede elétrica e sistemas bancários do rival.' },
          ].map(op => {
            const Icon = op.icon;
            const canAfford = player.treasury >= op.cost;

            return (
              <div
                key={op.id}
                className="bg-[#0d131f] p-3.5 rounded-xl border border-[#232f42] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1.5 text-purple-400">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="font-bold text-xs text-white truncate">{op.name}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-tight mb-3">{op.desc}</p>
                </div>

                <div className="pt-2 border-t border-[#232f42] flex items-center justify-between">
                  <span className="text-[10px] font-mono text-slate-400 font-bold tabular-nums">${op.cost}B</span>
                  <Button
                    size="xs"
                    variant={canAfford ? 'secondary' : 'ghost'}
                    disabled={!canAfford}
                    onClick={() => handleExecuteCovertOp(op.id)}
                  >
                    Executar
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* 8. Contratos de Aquisição & Construção Bélica */}
      <Card variant="glass" className="p-4 sm:p-5">
        <div className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-4 flex items-center justify-between">
          <span className="flex items-center gap-2"><ShoppingBag className="w-4 h-4 text-emerald-400" /> Contratos de Aquisição Militar & Defesa</span>
          <span className="text-xs text-slate-400 font-mono">Tesouro Disponível: <strong className="text-emerald-400 tabular-nums">${player.treasury.toFixed(1)}B</strong></span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {(Object.keys(PROCUREMENT_CATALOG) as MilitaryUnitType[]).map(unitType => {
            const item = PROCUREMENT_CATALOG[unitType];
            const canAfford = player.treasury >= item.costTreasury;
            const isNavalUnit = unitType === 'navalFleet' || unitType === 'submarine' || unitType === 'carrier';
            const disabledDueToLandlock = isPlayerLandlocked && isNavalUnit;

            let Icon = Swords;
            if (unitType === 'airWing') Icon = Plane;
            if (unitType === 'navalFleet' || unitType === 'submarine' || unitType === 'carrier') Icon = Anchor;
            if (unitType === 'airDefense') Icon = ShieldCheck;
            if (unitType === 'cyber') Icon = Zap;

            return (
              <div
                key={item.unitType}
                className="bg-[#0d131f] p-4 rounded-xl border border-[#232f42] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-xs text-slate-200 flex items-center gap-1.5">
                      <Icon className="w-4 h-4 text-cyan-400" />
                      {item.name}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1 tabular-nums">
                      <Clock className="w-3 h-3 text-emerald-400" /> {item.buildMonths} meses
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-tight mb-3">
                    {disabledDueToLandlock ? 'Indisponível: País sem litoral / acesso marítimo.' : item.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#232f42]">
                  <div className="text-[10px] text-slate-400 font-mono tabular-nums">
                    Custo: <strong className="text-emerald-400">${item.costTreasury}B</strong> (+${item.costBudgetAnnual}B/ano)
                  </div>
                  <Button
                    size="xs"
                    variant={canAfford && !disabledDueToLandlock ? 'glow' : 'ghost'}
                    disabled={!canAfford || disabledDueToLandlock}
                    onClick={() => handleOrderProcurement(item.unitType)}
                  >
                    Contratar
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
};
0 cursor-not-allowed'
                    }`}
                  >
                    Contratar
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

