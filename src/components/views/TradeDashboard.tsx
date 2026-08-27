import React, { useState } from 'react';
import { useGame } from '../../context/GameContext';
import { 
  Coins, 
  Flame, 
  Wind, 
  Sparkles, 
  Layers, 
  Cpu, 
  Wheat, 
  Radiation, 
  Hammer, 
  Activity, 
  Zap, 
  Sprout, 
  TrendingUp, 
  TrendingDown, 
  Anchor, 
  Ship, 
  Globe2, 
  Sliders, 
  Ban, 
  ArrowUpRight,
  ArrowDownLeft,
  Factory
} from 'lucide-react';
import { CommodityId, TradeCurrency } from '../../types/trade';
import { COMMODITIES_CATALOG } from '../../data/commodities';
import { soundManager } from '../../utils/audio';



const COMMODITY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Flame,
  Wind,
  Sparkles,
  Layers,
  Cpu,
  Wheat,
  Radiation,
  Hammer,
  Activity,
  Zap,
  Sprout,
};

type TradeTab = 'market' | 'chokepoints' | 'deals' | 'industry';

export const TradeDashboard: React.FC = () => {
  const { 
    state, 
    buySpotResource, 
    sellSpotResource, 
    proposeBilateralTrade, 
    cancelBilateralTrade, 
    toggleCommodityEmbargo, 
    updateChokepointStatus, 
    deployChokepointNavalPatrol, 
    commissionIndustrialFacility, 
    setTradeCurrencyPreference,
  } = useGame();

  const player = state.countries[state.playerCountryId];
  const [activeTab, setActiveTab] = useState<TradeTab>('market');
  const [selectedCommodity, setSelectedCommodity] = useState<CommodityId>('oil');
  const [tradeAmount, setTradeAmount] = useState<number>(20);
  const [tradeAction, setTradeAction] = useState<'buy' | 'sell'>('buy');

  // Formulário de Acordo Bilateral
  const [dealPartnerId, setDealPartnerId] = useState<string>('USA');
  const [dealCommodity, setDealCommodity] = useState<CommodityId>('oil');
  const [dealIsImport, setDealIsImport] = useState<boolean>(true);
  const [dealMonthlyAmount, setDealMonthlyAmount] = useState<number>(25);
  const [dealPriceDiscount] = useState<number>(0); // % desconto/ágio
  const [dealDurationMonths, setDealDurationMonths] = useState<number>(24);
  const [dealCurrency, setDealCurrency] = useState<TradeCurrency>('USD');

  // Gestor de Embargos Específicos
  const [embargoCountryId, setEmbargoCountryId] = useState<string>('RUS');
  const [embargoCommodity, setEmbargoCommodity] = useState<CommodityId>('techChips');

  if (!player || !state.tradeState) return null;

  const { tradeState } = state;
  const commodityList = Object.keys(COMMODITIES_CATALOG) as CommodityId[];
  const activeMarket = tradeState.commodityMarkets[selectedCommodity];
  const activeProfile = player.resourceProfiles?.[selectedCommodity];
  const otherCountries = Object.values(state.countries).filter(c => c.id !== player.id);

  const netBalance = player.tradeBalanceMonthly || 0;
  const freightIndex = tradeState.globalFreightCostIndex || 100;

  const handleSpotTrade = () => {
    soundManager.playClick();
    if (tradeAction === 'buy') {
      buySpotResource(selectedCommodity, tradeAmount);
    } else {
      sellSpotResource(selectedCommodity, tradeAmount);
    }
  };

  const handleCreateDeal = (e: React.FormEvent) => {
    e.preventDefault();
    soundManager.playClick();
    const basePrice = tradeState.commodityMarkets[dealCommodity].currentPrice;
    const finalPrice = Math.max(1, +(basePrice * (1 + dealPriceDiscount / 100)).toFixed(2));
    proposeBilateralTrade(dealPartnerId, dealCommodity, dealMonthlyAmount, dealIsImport, finalPrice, dealDurationMonths, dealCurrency);
  };

  return (
    <div className="p-5 space-y-6 overflow-y-auto max-h-[calc(100vh-80px)] custom-scrollbar">
      {/* 1. Header do Painel de Comércio Global & Balança Comercial */}
      <div className="bg-[#161b22] p-5 rounded-2xl border border-[#30363d] shadow-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs text-amber-400 uppercase font-semibold flex items-center gap-1.5 font-mono tracking-wider">
            <Coins className="w-4 h-4 text-amber-400" />
            MINISTÉRIO DO COMÉRCIO EXTERIOR & RECURSOS ESTRATÉGICOS
          </div>
          <h2 className="text-xl font-bold text-white mt-1 font-sans">
            Bolsa Global de Commodities & Rotas Marítimas
          </h2>
          <p className="text-xs text-slate-400">
            Monitore a oferta e demanda mundial de 11 recursos críticos, contratos bilaterais e segurança nos estreitos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Saldo da Balança Comercial */}
          <div className="bg-[#0d1117] px-4 py-2 rounded-xl border border-[#30363d] text-right">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Balança Comercial Líquida</div>
            <div className={`text-base font-mono font-bold ${netBalance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {netBalance >= 0 ? `+$${netBalance.toFixed(2)}B` : `-$${Math.abs(netBalance).toFixed(2)}B`} / mês
            </div>
          </div>

          {/* Índice de Frete Marítimo Global */}
          <div className="bg-[#0d1117] px-4 py-2 rounded-xl border border-[#30363d] text-right">
            <div className="text-[10px] text-slate-400 uppercase font-semibold flex items-center gap-1 justify-end">
              <Ship className="w-3.5 h-3.5 text-blue-400" />
              Índice de Frete
            </div>
            <div className={`text-base font-mono font-bold ${freightIndex > 115 ? 'text-rose-400' : freightIndex > 100 ? 'text-amber-400' : 'text-emerald-400'}`}>
              {freightIndex}% {freightIndex > 100 && `(+${freightIndex - 100}%)`}
            </div>
          </div>

          {/* Moeda de Liquidação Preferencial */}
          <div className="bg-[#0d1117] px-3 py-1.5 rounded-xl border border-[#30363d] flex flex-col justify-center">
            <div className="text-[9px] text-slate-400 uppercase font-semibold">Padrão de Liquidação</div>
            <div className="flex items-center gap-1 mt-0.5">
              <button
                onClick={() => setTradeCurrencyPreference('USD')}
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition ${
                  player.tradeCurrencyPreference !== 'LOCAL_BRICS'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                USD ($)
              </button>
              <button
                onClick={() => setTradeCurrencyPreference('LOCAL_BRICS')}
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition ${
                  player.tradeCurrencyPreference === 'LOCAL_BRICS'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                BRICS Pay
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Sub-Navegação em Abas */}
      <div className="flex items-center gap-2 border-b border-[#30363d] pb-2">
        <button
          onClick={() => { soundManager.playClick(); setActiveTab('market'); }}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'market'
              ? 'bg-blue-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-[#161b22]'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          Bolsa de Commodities & Mercado Spot
        </button>

        <button
          onClick={() => { soundManager.playClick(); setActiveTab('chokepoints'); }}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'chokepoints'
              ? 'bg-blue-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-[#161b22]'
          }`}
        >
          <Anchor className="w-4 h-4" />
          Estreitos Marítimos & Interdição Naval
        </button>

        <button
          onClick={() => { soundManager.playClick(); setActiveTab('deals'); }}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'deals'
              ? 'bg-blue-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-[#161b22]'
          }`}
        >
          <Globe2 className="w-4 h-4" />
          Tratados Bilaterais & Embargos ({Object.keys(tradeState.activeBilateralDeals).length})
        </button>

        <button
          onClick={() => { soundManager.playClick(); setActiveTab('industry'); }}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'industry'
              ? 'bg-blue-600 text-white shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-[#161b22]'
          }`}
        >
          <Factory className="w-4 h-4" />
          Megaprojetos & Autonomia Industrial
        </button>
      </div>

      {/* ABA 1: BOLSA DE COMMODITIES & MERCADO SPOT */}
      {activeTab === 'market' && (
        <div className="space-y-6">
          {/* Grid de Cards de Commodities */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {commodityList.map(cId => {
              const info = COMMODITIES_CATALOG[cId];
              const market = tradeState.commodityMarkets[cId];
              const prof = player.resourceProfiles?.[cId];
              const Icon = COMMODITY_ICONS[info.iconName] || Coins;
              const isSelected = selectedCommodity === cId;
              const isSurplus = (prof?.exportSurplus || 0) >= 0;

              return (
                <div
                  key={cId}
                  onClick={() => { soundManager.playClick(); setSelectedCommodity(cId); }}
                  className={`bg-[#161b22] p-4 rounded-2xl border transition cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'border-blue-500 shadow-lg shadow-blue-950/40 ring-1 ring-blue-500'
                      : 'border-[#30363d] hover:border-slate-500'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-white"
                          style={{ backgroundColor: `${info.color}25`, color: info.color }}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-bold text-xs text-white leading-tight">{info.name}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{info.category}</div>
                        </div>
                      </div>

                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold font-mono border ${
                        isSurplus 
                          ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40' 
                          : 'bg-rose-950/60 text-rose-300 border-rose-500/40'
                      }`}>
                        {isSurplus ? 'SUPERÁVIT' : 'DÉFICIT'}
                      </span>
                    </div>

                    {/* Preço Spot e Variação */}
                    <div className="flex items-baseline justify-between py-1.5 border-b border-[#21262d]">
                      <span className="text-[11px] text-slate-400">Preço Spot:</span>
                      <div className="flex items-center gap-1.5 font-mono">
                        <span className="font-bold text-sm text-white">${market.currentPrice}</span>
                        <span className="text-[10px] text-slate-400">/{info.unit}</span>
                        {market.priceChangePercent !== 0 && (
                          <span className={`text-[10px] flex items-center font-semibold ${
                            market.priceChangePercent > 0 ? 'text-rose-400' : 'text-emerald-400'
                          }`}>
                            {market.priceChangePercent > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                            {Math.abs(market.priceChangePercent)}%
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Balanço Doméstico */}
                    {prof && (
                      <div className="space-y-1 mt-2.5 text-[11px]">
                        <div className="flex justify-between text-slate-300">
                          <span>Produção / Consumo:</span>
                          <span className="font-mono">{prof.production} / {prof.consumption} un</span>
                        </div>
                        <div className="flex justify-between text-slate-300">
                          <span>Reserva Estratégica:</span>
                          <span className="font-mono font-semibold text-blue-300">{prof.stockpile} / {prof.maxStockpile} un</span>
                        </div>
                        {/* Barra de Reserva */}
                        <div className="w-full h-1.5 bg-[#0d1117] rounded-full overflow-hidden mt-1">
                          <div 
                            className="h-full rounded-full transition-all"
                            style={{ 
                              width: `${Math.min(100, Math.round((prof.stockpile / Math.max(1, prof.maxStockpile)) * 100))}%`,
                              backgroundColor: prof.stockpile > prof.consumption * 2 ? '#10b981' : prof.stockpile > prof.consumption ? '#f59e0b' : '#f43f5e'
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-3 pt-2 border-t border-[#21262d] flex justify-between items-center text-[10px] text-slate-400">
                    <span>Impacto: {info.strategicImportance}</span>
                    <span className="text-blue-400 font-semibold hover:underline">Negociar Spot →</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Terminal de Negociação Spot & Dossiê do Recurso Selecionado */}
          {activeMarket && activeProfile && (
            <div className="bg-[#161b22] p-5 rounded-2xl border border-blue-500/40 shadow-lg grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Coluna Esquerda: Informações e Impactos do Recurso */}
              <div className="lg:col-span-6 space-y-3">
                <div className="flex items-center gap-2">
                  <div 
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-white"
                    style={{ backgroundColor: `${COMMODITIES_CATALOG[selectedCommodity].color}30`, color: COMMODITIES_CATALOG[selectedCommodity].color }}
                  >
                    {React.createElement(COMMODITY_ICONS[COMMODITIES_CATALOG[selectedCommodity].iconName] || Coins, { className: 'w-4 h-4' })}
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-white">{COMMODITIES_CATALOG[selectedCommodity].name}</h3>
                    <p className="text-xs text-slate-400">{COMMODITIES_CATALOG[selectedCommodity].description}</p>
                  </div>
                </div>

                <div className="bg-[#0d1117] p-3 rounded-xl border border-[#30363d] text-xs space-y-1.5">
                  <div className="text-slate-400 font-semibold uppercase text-[10px]">Alerta de Vulnerabilidade & Risco Estratégico</div>
                  <p className="text-amber-300 leading-relaxed text-[11px]">{COMMODITIES_CATALOG[selectedCommodity].impactDescription}</p>
                </div>

                {/* Histórico Recente de Preços (Últimos 6 meses) */}
                <div className="bg-[#0d1117] p-3 rounded-xl border border-[#30363d]">
                  <div className="text-[10px] text-slate-400 font-semibold uppercase mb-2">Evolução do Preço Spot (Últimos Meses)</div>
                  <div className="flex items-end gap-2 h-16 pt-2">
                    {activeMarket.priceHistory.slice(-6).map((h, idx) => (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-1">
                        <div 
                          className="w-full bg-blue-500/70 hover:bg-blue-400 rounded-t transition"
                          style={{ height: `${Math.min(100, Math.max(15, (h.price / (activeMarket.basePrice * 1.5)) * 100))}%` }}
                        />
                        <span className="text-[9px] font-mono text-slate-400">${h.price}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Coluna Direita: Painel de Compra/Venda Spot */}
              <div className="lg:col-span-6 bg-[#0d1117] p-5 rounded-xl border border-[#30363d] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4 border-b border-[#30363d] pb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Mecanismo de Negociação Spot</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setTradeAction('buy')}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                          tradeAction === 'buy' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        Comprar (Estocar)
                      </button>
                      <button
                        onClick={() => setTradeAction('sell')}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                          tradeAction === 'sell' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        Vender (Liquidar)
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="text-slate-300">Volume da Ordem:</span>
                        <span className="font-mono font-bold text-white">{tradeAmount} unidades</span>
                      </div>
                      <input
                        type="range"
                        min="5"
                        max="200"
                        step="5"
                        value={tradeAmount}
                        onChange={e => setTradeAmount(parseInt(e.target.value))}
                        className="w-full h-1.5 bg-[#21262d] rounded-lg appearance-none cursor-pointer"
                      />
                    </div>

                    <div className="bg-[#161b22] p-3 rounded-lg border border-[#30363d] space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Preço Spot Unitário:</span>
                        <span className="font-mono text-white">${activeMarket.currentPrice} / {COMMODITIES_CATALOG[selectedCommodity].unit}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Valor Total da Ordem:</span>
                        <span className="font-mono font-bold text-emerald-400">
                          ${((tradeAmount * activeMarket.currentPrice) / 1000).toFixed(2)}B
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Tesouro Disponível:</span>
                        <span className="font-mono text-white">${player.treasury.toFixed(2)}B</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#30363d] flex justify-end">
                  <button
                    onClick={handleSpotTrade}
                    className={`w-full py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition ${
                      tradeAction === 'buy'
                        ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-md'
                        : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md'
                    }`}
                  >
                    {tradeAction === 'buy' ? `Executar Compra de ${COMMODITIES_CATALOG[selectedCommodity].name}` : `Executar Venda de ${COMMODITIES_CATALOG[selectedCommodity].name}`}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ABA 2: ESTREITOS MARÍTIMOS & INTERDIÇÃO NAVAL */}
      {activeTab === 'chokepoints' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Object.values(tradeState.chokepoints).map(cp => {
              const isBlockaded = cp.status === 'blockaded';
              const isHighRisk = cp.status === 'high_risk';
              const hasPlayerPatrol = cp.patrollingNavies[player.id]?.fleets > 0 || cp.patrollingNavies[player.id]?.submarines > 0;

              return (
                <div
                  key={cp.id}
                  className={`bg-[#161b22] p-5 rounded-2xl border flex flex-col justify-between ${
                    isBlockaded
                      ? 'border-rose-500/70 bg-rose-950/20'
                      : isHighRisk
                      ? 'border-amber-500/60'
                      : 'border-[#30363d]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Anchor className={`w-5 h-5 ${isBlockaded ? 'text-rose-400' : 'text-blue-400'}`} />
                        <div>
                          <h4 className="font-bold text-sm text-white">{cp.name}</h4>
                          <span className="text-[10px] text-slate-400 font-mono">{cp.region}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {hasPlayerPatrol && (
                          <span className="text-[9px] px-2 py-0.5 rounded-full font-bold font-mono bg-blue-950 text-blue-300 border border-blue-500/40">
                            PATRULHA
                          </span>
                        )}
                        <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold font-mono border ${
                          isBlockaded 
                            ? 'bg-rose-900 text-rose-200 border-rose-500' 
                            : isHighRisk
                            ? 'bg-amber-900 text-amber-200 border-amber-500'
                            : 'bg-emerald-950 text-emerald-300 border-emerald-500/50'
                        }`}>
                          {isBlockaded ? 'BLOQUEADO' : isHighRisk ? 'ALTO RISCO' : 'ABERTO & SEGURO'}
                        </span>
                      </div>
                    </div>


                    <p className="text-xs text-slate-300 leading-relaxed mb-3">{cp.description}</p>

                    <div className="space-y-2 text-xs bg-[#0d1117] p-3 rounded-xl border border-[#21262d]">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Segurança da Navegação:</span>
                        <span className={`font-mono font-bold ${cp.transitSecurity >= 85 ? 'text-emerald-400' : cp.transitSecurity >= 60 ? 'text-amber-400' : 'text-rose-400'}`}>
                          {cp.transitSecurity}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Sobrecusto de Desvio:</span>
                        <span className="font-mono text-amber-300">+{Math.round((cp.reroutingCostMultiplier - 1) * 100)}% frete</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Recursos Transportados:</span>
                        <span className="font-mono text-blue-300 text-[10px] truncate max-w-[160px]">
                          {cp.criticalCommodities.map(c => COMMODITIES_CATALOG[c]?.name.split(' ')[0]).join(', ')}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Ações de Desdobramento / Controle */}
                  <div className="mt-4 pt-3 border-t border-[#30363d] space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">Sua Força Destacada:</span>
                      <span className="font-mono text-white font-semibold">
                        {cp.patrollingNavies[player.id]?.fleets || 0} Fragatas • {cp.patrollingNavies[player.id]?.submarines || 0} Subs
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        onClick={() => {
                          deployChokepointNavalPatrol(cp.id, (cp.patrollingNavies[player.id]?.fleets || 0) + 1, cp.patrollingNavies[player.id]?.submarines || 0);
                        }}
                        className="py-1.5 px-2 rounded-lg bg-blue-600/80 hover:bg-blue-500 text-white font-bold text-[11px] transition flex items-center justify-center gap-1"
                      >
                        <Ship className="w-3.5 h-3.5" /> +1 Fragata
                      </button>

                      <button
                        onClick={() => {
                          const nextStatus = cp.status === 'blockaded' ? 'open' : 'blockaded';
                          updateChokepointStatus(cp.id, nextStatus, cp.transitFeePerUnit);
                        }}
                        className={`py-1.5 px-2 rounded-lg font-bold text-[11px] transition border ${
                          isBlockaded
                            ? 'bg-emerald-900/80 hover:bg-emerald-800 text-emerald-200 border-emerald-500'
                            : 'bg-rose-950/80 hover:bg-rose-900 text-rose-200 border-rose-500/50'
                        }`}
                      >
                        {isBlockaded ? 'Suspender Bloqueio' : 'Impor Bloqueio'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ABA 3: TRATADOS BILATERAIS & EMBARGOS */}
      {activeTab === 'deals' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Coluna Esquerda: Lista de Acordos Ativos */}
          <div className="lg:col-span-7 bg-[#161b22] p-5 rounded-2xl border border-[#30363d] shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-[#30363d] pb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Globe2 className="w-4 h-4 text-blue-400" />
                Contratos Bilaterais em Vigor
              </h3>
              <span className="text-xs font-mono text-slate-400">{Object.keys(tradeState.activeBilateralDeals).length} tratados ativos</span>
            </div>

            {Object.values(tradeState.activeBilateralDeals).length > 0 ? (
              <div className="space-y-3">
                {Object.values(tradeState.activeBilateralDeals).map(deal => {
                  const isPlayerExp = deal.exporterId === player.id;
                  const otherParty = state.countries[isPlayerExp ? deal.importerId : deal.exporterId];
                  const cInfo = COMMODITIES_CATALOG[deal.commodityId];

                  return (
                    <div
                      key={deal.id}
                      className="bg-[#0d1117] p-4 rounded-xl border border-[#30363d] flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${isPlayerExp ? 'bg-emerald-950 text-emerald-400' : 'bg-blue-950 text-blue-400'}`}>
                          {isPlayerExp ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownLeft className="w-5 h-5" />}
                        </div>
                        <div>
                          <div className="font-bold text-xs text-white flex items-center gap-2">
                            <span>{isPlayerExp ? 'Exportação para' : 'Importação de'} {otherParty?.name || deal.importerId}</span>
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#21262d] font-mono">{deal.currency}</span>
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {deal.monthlyAmount} un/mês de <strong className="text-slate-200">{cInfo?.name}</strong> a ${deal.agreedPricePerUnit}/{cInfo?.unit}
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                            Duração: {deal.remainingMonths} meses restantes ({deal.isAutoRenew ? 'Renovação Automática' : 'Termo Fixo'})
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => cancelBilateralTrade(deal.id)}
                        className="px-3 py-1.5 rounded-lg bg-rose-950 hover:bg-rose-900 text-rose-200 border border-rose-500/40 text-xs font-bold transition"
                      >
                        Rescindir
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-8 text-center bg-[#0d1117] rounded-xl border border-[#30363d] text-slate-400 text-xs">
                Nenhum acordo comercial bilateral ativo. Proponha um contrato ao lado!
              </div>
            )}
          </div>

          {/* Coluna Direita: Formulário de Proposta de Acordo */}
          <div className="lg:col-span-5 bg-[#161b22] p-5 rounded-2xl border border-[#30363d] shadow-sm space-y-4">
            <div className="border-b border-[#30363d] pb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Sliders className="w-4 h-4 text-emerald-400" />
                Negociar Novo Acordo Comercial
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Garanta entregas a preços estáveis e fortaleça laços geopolíticos.
              </p>
            </div>

            <form onSubmit={handleCreateDeal} className="space-y-3.5 text-xs">
              {/* Nação Parceira */}
              <div>
                <label className="text-slate-300 font-medium block mb-1">Nação Parceira:</label>
                <select
                  value={dealPartnerId}
                  onChange={e => setDealPartnerId(e.target.value)}
                  className="w-full bg-[#0d1117] border border-[#30363d] rounded-lg px-3 py-2 text-slate-200 text-xs focus:outline-none focus:border-blue-500"
                >
                  {otherCountries.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.id}) — Relações: {state.relations[player.id]?.[c.id] ?? 0} pts
                    </option>
                  ))}
                </select>
              </div>

              {/* Sentido do Fluxo */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setDealIsImport(true)}
                  className={`py-2 rounded-lg font-bold text-xs border transition ${
                    dealIsImport ? 'bg-blue-600 text-white border-blue-500' : 'bg-[#0d1117] text-slate-400 border-[#30363d]'
                  }`}
                >
                  Importar (Comprar)
                </button>
                <button
                  type="button"
                  onClick={() => setDealIsImport(false)}
                  className={`py-2 rounded-lg font-bold text-xs border transition ${
                    !dealIsImport ? 'bg-emerald-600 text-white border-emerald-500' : 'bg-[#0d1117] text-slate-400 border-[#30363d]'
                  }`}
                >
                  Exportar (Vender)
                </button>
              </div>

              {/* Recurso */}
              <div>
                <label className="text-slate-300 font-medium block mb-1">Commodity / Recurso:</label>
                <select
                  value={dealCommodity}
                  onChange={e => setDealCommodity(e.target.value as CommodityId)}
                  className="w-full bg-[#0d1117] border border-[#30363d] rounded-lg px-3 py-2 text-slate-200 text-xs focus:outline-none focus:border-blue-500"
                >
                  {commodityList.map(cId => (
                    <option key={cId} value={cId}>
                      {COMMODITIES_CATALOG[cId].name} (Spot: ${tradeState.commodityMarkets[cId].currentPrice})
                    </option>
                  ))}
                </select>
              </div>

              {/* Volume Mensal */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Volume Mensal:</span>
                  <span className="font-mono font-bold text-white">{dealMonthlyAmount} un/mês</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="150"
                  step="5"
                  value={dealMonthlyAmount}
                  onChange={e => setDealMonthlyAmount(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-[#21262d] rounded-lg appearance-none cursor-pointer"
                />
              </div>

              {/* Duração & Moeda */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-medium block mb-1">Prazo:</label>
                  <select
                    value={dealDurationMonths}
                    onChange={e => setDealDurationMonths(parseInt(e.target.value))}
                    className="w-full bg-[#0d1117] border border-[#30363d] rounded-lg px-3 py-2 text-slate-200 text-xs focus:outline-none"
                  >
                    <option value={12}>12 Meses (1 Ano)</option>
                    <option value={24}>24 Meses (2 Anos)</option>
                    <option value={36}>36 Meses (3 Anos)</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-300 font-medium block mb-1">Moeda:</label>
                  <select
                    value={dealCurrency}
                    onChange={e => setDealCurrency(e.target.value as TradeCurrency)}
                    className="w-full bg-[#0d1117] border border-[#30363d] rounded-lg px-3 py-2 text-slate-200 text-xs focus:outline-none"
                  >
                    <option value="USD">Dólar USD ($)</option>
                    <option value="LOCAL_BRICS">BRICS Pay</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider shadow-md transition mt-2"
              >
                Ratificar Proposta de Acordo
              </button>
            </form>

            {/* Gestão de Embargos Estratégicos Específicos */}
            <div className="pt-4 border-t border-[#30363d] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Ban className="w-3.5 h-3.5 text-rose-400" />
                  Embargos & Controle de Exportação
                </span>
              </div>

              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={embargoCountryId}
                    onChange={e => setEmbargoCountryId(e.target.value)}
                    className="bg-[#0d1117] border border-[#30363d] rounded-lg px-2.5 py-1.5 text-slate-200 text-xs focus:outline-none"
                  >
                    {otherCountries.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>

                  <select
                    value={embargoCommodity}
                    onChange={e => setEmbargoCommodity(e.target.value as CommodityId)}
                    className="bg-[#0d1117] border border-[#30363d] rounded-lg px-2.5 py-1.5 text-slate-200 text-xs focus:outline-none"
                  >
                    {commodityList.map(cId => (
                      <option key={cId} value={cId}>{COMMODITIES_CATALOG[cId].name.split(' ')[0]}</option>
                    ))}
                  </select>
                </div>

                {(() => {
                  const isEmbargoed = player.targetedEmbargoes?.some(
                    e => e.targetCountryId === embargoCountryId && e.commodityId === embargoCommodity
                  );
                  return (
                    <button
                      type="button"
                      onClick={() => toggleCommodityEmbargo(embargoCountryId, embargoCommodity)}
                      className={`w-full py-2 rounded-lg font-bold text-xs uppercase tracking-wider transition border ${
                        isEmbargoed
                          ? 'bg-emerald-950/80 hover:bg-emerald-900 text-emerald-200 border-emerald-500/50'
                          : 'bg-rose-950/80 hover:bg-rose-900 text-rose-200 border-rose-500/50'
                      }`}
                    >
                      {isEmbargoed ? 'Revogar Embargo de Exportação' : 'Decretar Embargo Direcionado'}
                    </button>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ABA 4: MEGAPROJETOS & POLÍTICA INDUSTRIAL */}
      {activeTab === 'industry' && (
        <div className="space-y-6">
          <div className="bg-[#161b22] p-5 rounded-2xl border border-[#30363d] shadow-sm">
            <div className="border-b border-[#30363d] pb-3 mb-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Factory className="w-4 h-4 text-purple-400" />
                Catálogo de Megaprojetos Industriais Soberanos
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Invista os recursos do Tesouro Nacional para construir capacidade produtiva própria, expandir silos e reduzir a dependência externa.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { type: 'semiconductor_fab' as const, cId: 'techChips' as const, name: 'Giga-Fab de Semicondutores Soberana', cost: 18.0, months: 12, output: 40, cap: 250, desc: 'Fábrica de ponta (<3nm) para eliminar a dependência de importação de wafers de Taiwan e Coreia.' },
                { type: 'oil_rig' as const, cId: 'oil' as const, name: 'Plataforma Offshore de Perfuração Pré-Sal', cost: 8.5, months: 8, output: 35, cap: 300, desc: 'Unidade flutuante de extração em águas ultraprofundas para expandir excedentes exportáveis.' },
                { type: 'lithium_refinery' as const, cId: 'criticalMinerals' as const, name: 'Refinaria de Terras Raras e Lítio', cost: 6.0, months: 6, output: 30, cap: 200, desc: 'Complexo de beneficiamento químico para baterias e ímãs de caças e veículos elétricos.' },
                { type: 'grain_silo' as const, cId: 'agriculture' as const, name: 'Complexo Estratégico de Silos de Grãos', cost: 3.5, months: 4, output: 25, cap: 600, desc: 'Armazéns climatizados para triplicar a capacidade de reserva alimentar da nação.' },
                { type: 'nuclear_enrichment' as const, cId: 'uranium' as const, name: 'Usina de Ultracentrífugas e Enriquecimento', cost: 12.0, months: 10, output: 20, cap: 150, desc: 'Instalação de fissão nuclear para garantir combustível de reatores e capacidade atômica.' },
                { type: 'fertilizer_plant' as const, cId: 'fertilizers' as const, name: 'Complexo Químico de Fertilizantes NPK', cost: 5.0, months: 6, output: 40, cap: 300, desc: 'Fábrica de ureia e fosfatados para blindar a agricultura nacional contra choques externos.' },
              ].map(fac => {
                const canAfford = player.treasury >= fac.cost;
                const isUnderway = player.industrialProjects?.some(p => p.type === fac.type && !p.isCompleted);

                return (
                  <div
                    key={fac.type}
                    className="bg-[#0d1117] p-4 rounded-xl border border-[#30363d] flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-xs text-white">{fac.name}</span>
                        <span className="text-[10px] text-blue-400 font-mono font-bold">${fac.cost}B</span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-tight mb-3">{fac.desc}</p>
                      
                      <div className="text-[10px] text-slate-300 font-mono space-y-1 bg-[#161b22] p-2 rounded-lg border border-[#21262d]">
                        <div>+ {fac.output} un/mês de {COMMODITIES_CATALOG[fac.cId].name}</div>
                        <div>+ {fac.cap} un em Capacidade Máxima de Reserva</div>
                        <div>Prazo de Obras: {fac.months} meses</div>
                      </div>
                    </div>

                    <div className="mt-4 pt-2 border-t border-[#30363d] flex justify-end">
                      <button
                        onClick={() => commissionIndustrialFacility(fac.type, fac.cId)}
                        disabled={!canAfford || isUnderway}
                        className={`w-full py-2 rounded-lg text-xs font-bold uppercase transition ${
                          isUnderway
                            ? 'bg-amber-950 text-amber-300 border border-amber-500/40 cursor-not-allowed'
                            : canAfford
                            ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-sm'
                            : 'bg-[#21262d] text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        {isUnderway ? 'Em Construção...' : 'Iniciar Construção'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
