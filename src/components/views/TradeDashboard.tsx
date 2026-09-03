import React, { useState, useMemo } from 'react';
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
  Factory,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';
import { CommodityId, TradeCurrency } from '../../types/trade';
import { COMMODITIES_CATALOG } from '../../data/commodities';
import { soundManager } from '../../utils/audio';
import { Card, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Tabs } from '../ui/Tabs';
import { Slider } from '../ui/Slider';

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

  const commodityList = useMemo(() => Object.keys(COMMODITIES_CATALOG) as CommodityId[], []);
  const resourceProfiles = player?.resourceProfiles;
  const commodityMarkets = state.tradeState?.commodityMarkets;

  const deficitCommodities = useMemo(() => {
    if (!resourceProfiles) return [];
    return commodityList.filter(cId => {
      const prof = resourceProfiles[cId];
      if (!prof) return false;
      return (prof.exportSurplus || 0) < 0 || (prof.stockpile || 0) <= 0;
    });
  }, [commodityList, resourceProfiles]);

  const totalAutoSupplyCost = useMemo(() => {
    if (!resourceProfiles || !commodityMarkets) return 0;
    return deficitCommodities.reduce((total, cId) => {
      const prof = resourceProfiles[cId];
      const market = commodityMarkets[cId];
      if (!prof || !market) return total;
      const deficitAmount = Math.min(100, Math.max(10, Math.abs(prof.exportSurplus || 15)));
      return total + (deficitAmount * market.currentPrice);
    }, 0);
  }, [deficitCommodities, resourceProfiles, commodityMarkets]);

  if (!player || !state.tradeState) return null;

  const { tradeState } = state;
  const activeMarket = tradeState.commodityMarkets[selectedCommodity];
  const activeProfile = player.resourceProfiles?.[selectedCommodity];
  const otherCountries = Object.values(state.countries).filter(c => c.id !== player.id);

  const netBalance = player.tradeBalanceMonthly || 0;
  const freightIndex = tradeState.globalFreightCostIndex || 100;

  const handleAutoSupplyAllDeficits = () => {
    soundManager.playClick();
    if (deficitCommodities.length === 0) return;
    for (const cId of deficitCommodities) {
      const prof = player.resourceProfiles?.[cId];
      if (!prof) continue;
      const deficitAmount = Math.min(100, Math.max(10, Math.abs(prof.exportSurplus || 15)));
      buySpotResource(cId, deficitAmount);
    }
  };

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

  const tradeTabs = [
    { id: 'market', label: 'Bolsa Spot', icon: TrendingUp },
    { id: 'chokepoints', label: 'Estreitos Navais', icon: Anchor },
    { id: 'deals', label: 'Tratados & Embargos', icon: Globe2, badge: `${Object.keys(tradeState.activeBilateralDeals).length}` },
    { id: 'industry', label: 'Megaprojetos', icon: Factory },
  ];

  return (
    <div className="p-4 sm:p-5 space-y-5 h-full overflow-y-auto custom-scrollbar">
      {/* 1. Header do Painel de Comércio Global & Balança Comercial */}
      <Card variant="glass" className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs text-amber-400 uppercase font-semibold flex items-center gap-1.5 font-mono tracking-wider">
            <Coins className="w-4 h-4 text-amber-400" />
            MINISTÉRIO DO COMÉRCIO EXTERIOR & RECURSOS ESTRATÉGICOS
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-white mt-1 font-sans">
            Bolsa Global de Commodities & Rotas Marítimas
          </h2>
          <p className="text-xs text-slate-400">
            Monitore a oferta e demanda mundial de 11 recursos críticos, contratos bilaterais e segurança nos estreitos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Saldo da Balança Comercial */}
          <div className="bg-[#0d131f] px-3.5 py-2 rounded-xl border border-[#232f42] text-right">
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Balança Comercial</div>
            <div className={`text-sm sm:text-base font-mono font-bold tabular-nums ${netBalance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {netBalance >= 0 ? `+$${netBalance.toFixed(2)}B` : `-$${Math.abs(netBalance).toFixed(2)}B`} / mês
            </div>
          </div>

          {/* Índice de Frete Marítimo Global */}
          <div className="bg-[#0d131f] px-3.5 py-2 rounded-xl border border-[#232f42] text-right">
            <div className="text-[10px] text-slate-400 uppercase font-semibold flex items-center gap-1 justify-end">
              <Ship className="w-3.5 h-3.5 text-blue-400" />
              Frete Global
            </div>
            <div className={`text-sm sm:text-base font-mono font-bold tabular-nums ${freightIndex > 115 ? 'text-rose-400' : freightIndex > 100 ? 'text-amber-400' : 'text-emerald-400'}`}>
              {freightIndex}% {freightIndex > 100 && `(+${freightIndex - 100}%)`}
            </div>
          </div>

          {/* Moeda de Liquidação Preferencial */}
          <div className="bg-[#0d131f] px-3 py-1.5 rounded-xl border border-[#232f42] flex flex-col justify-center">
            <div className="text-[9px] text-slate-400 uppercase font-semibold">Moeda de Liquidação</div>
            <div className="flex items-center gap-1 mt-1">
              <button
                onClick={() => setTradeCurrencyPreference('USD')}
                className={`px-2.5 py-0.5 rounded-lg text-[10px] font-mono font-bold transition cursor-pointer ${
                  player.tradeCurrencyPreference !== 'LOCAL_BRICS'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white bg-[#182233]'
                }`}
              >
                USD ($)
              </button>
              <button
                onClick={() => setTradeCurrencyPreference('LOCAL_BRICS')}
                className={`px-2.5 py-0.5 rounded-lg text-[10px] font-mono font-bold transition cursor-pointer ${
                  player.tradeCurrencyPreference === 'LOCAL_BRICS'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-400 hover:text-white bg-[#182233]'
                }`}
              >
                BRICS Pay
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* 2. Sub-Navegação em Abas */}
      <Tabs
        options={tradeTabs}
        value={activeTab}
        onChange={tabId => setActiveTab(tabId as TradeTab)}
        variant="segmented"
      />


      {/* ABA 1: BOLSA DE COMMODITIES & MERCADO SPOT */}
      {activeTab === 'market' && (
        <div className="space-y-4">
          {/* Banner de Auto-Suprimento de Déficits */}
          <div className="p-4 rounded-2xl bg-[#121824] border border-[#232f42] flex flex-wrap items-center justify-between gap-4 shadow-lg">
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl border ${deficitCommodities.length > 0 ? 'bg-amber-950/60 border-amber-500/40 text-amber-300' : 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'}`}>
                {deficitCommodities.length > 0 ? <AlertCircle className="w-5 h-5 text-amber-400" /> : <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
              </div>
              <div>
                <div className="text-xs font-bold text-white uppercase tracking-wide flex items-center gap-2">
                  <span>Diagnóstico da Cadeia de Suprimentos</span>
                  <span className={`text-[10px] px-2 py-0.2 rounded font-mono font-bold border ${deficitCommodities.length > 0 ? 'bg-rose-950 text-rose-300 border-rose-500/40' : 'bg-emerald-950 text-emerald-300 border-emerald-500/40'}`}>
                    {deficitCommodities.length > 0 ? `${deficitCommodities.length} EM FALTA` : 'ESTOQUES 100% REGULARES'}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  {deficitCommodities.length > 0
                    ? `Déficits detectados em: ${deficitCommodities.map(c => COMMODITIES_CATALOG[c]?.name || c).join(', ')}.`
                    : 'Todas as 11 commodities estratégicas possuem suprimento doméstico ou estoques seguros.'}
                </p>
              </div>
            </div>

            {deficitCommodities.length > 0 ? (
              <button
                onClick={handleAutoSupplyAllDeficits}
                className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wide flex items-center gap-2 transition active:scale-95 shadow-md shadow-amber-950/40 cursor-pointer"
                title="Compra automaticamente no mercado spot a quantidade necessária para cobrir o déficit mensal de todas as commodities em falta"
              >
                <Zap className="w-4 h-4 fill-current text-slate-950" />
                <span>Suprir Todos os Déficits (~${(totalAutoSupplyCost / 1000).toFixed(1)}k)</span>
              </button>
            ) : (
              <div className="text-xs font-mono font-bold text-emerald-400 flex items-center gap-1.5 bg-emerald-950/40 px-3 py-1.5 rounded-xl border border-emerald-500/30">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Nenhum déficit crítico no momento</span>
              </div>
            )}
          </div>

          {/* Grid de Cards de Commodities */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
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
                  className={`p-4 rounded-2xl border transition-all duration-150 cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-[#182233] border-blue-500 shadow-lg shadow-blue-950/40 ring-1 ring-blue-500'
                      : 'bg-[#121824] border-[#232f42] hover:border-slate-500 hover:bg-[#151e2e]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div 
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0"
                          style={{ backgroundColor: `${info.color}25`, color: info.color }}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-xs text-white leading-tight truncate">{info.name}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{info.category}</div>
                        </div>
                      </div>

                      <Badge variant={isSurplus ? 'success' : 'destructive'} className="font-mono text-[9px] shrink-0">
                        {isSurplus ? 'SUPERÁVIT' : 'DÉFICIT'}
                      </Badge>
                    </div>

                    {/* Preço Spot e Variação */}
                    <div className="flex items-baseline justify-between py-1.5 border-b border-[#232f42]">
                      <span className="text-[11px] text-slate-400">Preço Spot:</span>
                      <div className="flex items-center gap-1.5 font-mono tabular-nums">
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
                          <span className="font-mono tabular-nums">{prof.production} / {prof.consumption} un</span>
                        </div>
                        <div className="flex justify-between text-slate-300">
                          <span>Reserva Estratégica:</span>
                          <span className="font-mono font-semibold text-blue-300 tabular-nums">{prof.stockpile} / {prof.maxStockpile} un</span>
                        </div>
                        {/* Barra de Reserva */}
                        <div className="w-full h-1.5 bg-[#0d131f] rounded-full overflow-hidden mt-1">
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

                  <div className="mt-3 pt-2 border-t border-[#232f42] flex justify-between items-center text-[10px] text-slate-400">
                    <span className="truncate max-w-[140px]">Impacto: {info.strategicImportance}</span>
                    <span className="text-cyan-400 font-semibold hover:underline shrink-0 ml-1">Negociar Spot →</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Terminal de Negociação Spot & Dossiê do Recurso Selecionado */}
          {activeMarket && activeProfile && (
            <Card variant="glass" className="p-4 sm:p-5 border-blue-500/40 shadow-lg grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Coluna Esquerda: Informações e Impactos do Recurso */}
              <div className="lg:col-span-6 space-y-3">
                <div className="flex items-center gap-2.5">
                  <div 
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-white shrink-0"
                    style={{ backgroundColor: `${COMMODITIES_CATALOG[selectedCommodity].color}30`, color: COMMODITIES_CATALOG[selectedCommodity].color }}
                  >
                    {React.createElement(COMMODITY_ICONS[COMMODITIES_CATALOG[selectedCommodity].iconName] || Coins, { className: 'w-4 h-4' })}
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-white">{COMMODITIES_CATALOG[selectedCommodity].name}</h3>
                    <p className="text-xs text-slate-400">{COMMODITIES_CATALOG[selectedCommodity].description}</p>
                  </div>
                </div>

                <div className="bg-[#0d131f] p-3 rounded-xl border border-[#232f42] text-xs space-y-1">
                  <div className="text-slate-400 font-semibold uppercase text-[10px]">Alerta de Vulnerabilidade & Risco Estratégico</div>
                  <p className="text-amber-300 leading-relaxed text-[11px]">{COMMODITIES_CATALOG[selectedCommodity].impactDescription}</p>
                </div>

                {/* Histórico Recente de Preços (Últimos 6 meses) */}
                <div className="bg-[#0d131f] p-3 rounded-xl border border-[#232f42]">
                  <div className="text-[10px] text-slate-400 font-semibold uppercase mb-2">Evolução do Preço Spot (Últimos Meses)</div>
                  <div className="flex items-end gap-2 h-16 pt-2">
                    {activeMarket.priceHistory.slice(-6).map((h, idx) => (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-1">
                        <div 
                          className="w-full bg-blue-500/70 hover:bg-blue-400 rounded-t transition"
                          style={{ height: `${Math.min(100, Math.max(15, (h.price / (activeMarket.basePrice * 1.5)) * 100))}%` }}
                        />
                        <span className="text-[9px] font-mono text-slate-400 tabular-nums">${h.price}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Coluna Direita: Painel de Compra/Venda Spot */}
              <div className="lg:col-span-6 bg-[#0d131f] p-4 sm:p-5 rounded-xl border border-[#232f42] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4 border-b border-[#232f42] pb-2.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Terminal Spot</span>
                    <div className="flex items-center gap-1.5">
                      <Button
                        size="xs"
                        variant={tradeAction === 'buy' ? 'glow' : 'ghost'}
                        onClick={() => setTradeAction('buy')}
                      >
                        Comprar (Estocar)
                      </Button>
                      <Button
                        size="xs"
                        variant={tradeAction === 'sell' ? 'success' : 'ghost'}
                        onClick={() => setTradeAction('sell')}
                      >
                        Vender (Liquidar)
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <Slider
                      label="Volume da Ordem"
                      value={tradeAmount}
                      min={5}
                      max={200}
                      step={5}
                      valueDisplay={`${tradeAmount} unidades`}
                      accentColor="blue"
                      onChange={e => setTradeAmount(parseInt(e.target.value) || 0)}
                    />


                    {/* Presets de Volume Rápido */}
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] text-slate-400 mr-1">Rápido:</span>
                      {[10, 25, 50, 100, 200].map(amt => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => setTradeAmount(amt)}
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition cursor-pointer ${
                            tradeAmount === amt ? 'bg-blue-600 text-white' : 'bg-[#182233] text-slate-300 hover:bg-[#232f42]'
                          }`}
                        >
                          {amt}
                        </button>
                      ))}
                    </div>

                    <div className="bg-[#121824] p-3 rounded-xl border border-[#232f42] space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Preço Spot Unitário:</span>
                        <span className="font-mono text-white tabular-nums">${activeMarket.currentPrice} / {COMMODITIES_CATALOG[selectedCommodity].unit}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Valor Total da Ordem:</span>
                        <span className="font-mono font-bold text-emerald-400 tabular-nums">
                          ${((tradeAmount * activeMarket.currentPrice) / 1000).toFixed(2)}B
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Tesouro Disponível:</span>
                        <span className="font-mono text-white tabular-nums">${player.treasury.toFixed(2)}B</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#232f42]">
                  <Button
                    variant={tradeAction === 'buy' ? 'glow' : 'success'}
                    className="w-full"
                    onClick={handleSpotTrade}
                  >
                    {tradeAction === 'buy' ? `Executar Compra de ${COMMODITIES_CATALOG[selectedCommodity].name}` : `Executar Venda de ${COMMODITIES_CATALOG[selectedCommodity].name}`}
                  </Button>
                </div>
              </div>
            </Card>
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
                <Card
                  key={cp.id}
                  variant="glass"
                  className={`p-4 sm:p-5 flex flex-col justify-between ${
                    isBlockaded
                      ? 'border-rose-500/70 bg-rose-950/20'
                      : isHighRisk
                      ? 'border-amber-500/60'
                      : ''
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
                          <Badge variant="glow" className="font-mono text-[9px]">
                            PATRULHA
                          </Badge>
                        )}
                        <Badge variant={isBlockaded ? 'destructive' : isHighRisk ? 'warning' : 'success'} className="font-mono text-[10px]">
                          {isBlockaded ? 'BLOQUEADO' : isHighRisk ? 'ALTO RISCO' : 'ABERTO'}
                        </Badge>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed mb-3">{cp.description}</p>

                    <div className="space-y-2 text-xs bg-[#0d131f] p-3 rounded-xl border border-[#232f42]">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Segurança da Navegação:</span>
                        <span className={`font-mono font-bold tabular-nums ${cp.transitSecurity >= 85 ? 'text-emerald-400' : cp.transitSecurity >= 60 ? 'text-amber-400' : 'text-rose-400'}`}>
                          {cp.transitSecurity}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Sobrecusto de Desvio:</span>
                        <span className="font-mono text-amber-300 tabular-nums">+{Math.round((cp.reroutingCostMultiplier - 1) * 100)}% frete</span>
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
                  <div className="mt-4 pt-3 border-t border-[#232f42] space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">Sua Força Destacada:</span>
                      <span className="font-mono text-white font-semibold">
                        {cp.patrollingNavies[player.id]?.fleets || 0} Fragatas • {cp.patrollingNavies[player.id]?.submarines || 0} Subs
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <Button
                        size="xs"
                        variant="secondary"
                        onClick={() => {
                          deployChokepointNavalPatrol(cp.id, (cp.patrollingNavies[player.id]?.fleets || 0) + 1, cp.patrollingNavies[player.id]?.submarines || 0);
                        }}
                      >
                        <Ship className="w-3.5 h-3.5 mr-1" /> +1 Fragata
                      </Button>

                      <Button
                        size="xs"
                        variant={isBlockaded ? 'success' : 'destructive'}
                        onClick={() => {
                          const nextStatus = cp.status === 'blockaded' ? 'open' : 'blockaded';
                          updateChokepointStatus(cp.id, nextStatus, cp.transitFeePerUnit);
                        }}
                      >
                        {isBlockaded ? 'Suspender' : 'Impor Bloqueio'}
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* ABA 3: TRATADOS BILATERAIS & EMBARGOS */}
      {activeTab === 'deals' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Coluna Esquerda: Lista de Acordos Ativos */}
          <Card variant="glass" className="lg:col-span-7 p-4 sm:p-5 space-y-4">
            <CardHeader className="p-0 pb-3 flex flex-row items-center justify-between border-b border-[#232f42]">
              <CardTitle className="text-xs uppercase tracking-wider text-slate-200 flex items-center gap-2">
                <Globe2 className="w-4 h-4 text-cyan-400" />
                Contratos Bilaterais em Vigor
              </CardTitle>
              <span className="text-xs font-mono text-slate-400">{Object.keys(tradeState.activeBilateralDeals).length} tratados ativos</span>
            </CardHeader>

            {Object.values(tradeState.activeBilateralDeals).length > 0 ? (
              <div className="space-y-3">
                {Object.values(tradeState.activeBilateralDeals).map(deal => {
                  const isPlayerExp = deal.exporterId === player.id;
                  const otherParty = state.countries[isPlayerExp ? deal.importerId : deal.exporterId];
                  const cInfo = COMMODITIES_CATALOG[deal.commodityId];

                  return (
                    <div
                      key={deal.id}
                      className="bg-[#0d131f] p-3.5 rounded-xl border border-[#232f42] flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${isPlayerExp ? 'bg-emerald-950 text-emerald-400' : 'bg-blue-950 text-blue-400'}`}>
                          {isPlayerExp ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownLeft className="w-5 h-5" />}
                        </div>
                        <div>
                          <div className="font-bold text-xs text-white flex items-center gap-2">
                            <span>{isPlayerExp ? 'Exportação para' : 'Importação de'} {otherParty?.name || deal.importerId}</span>
                            <Badge variant="outline" className="font-mono text-[9px]">{deal.currency}</Badge>
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {deal.monthlyAmount} un/mês de <strong className="text-slate-200">{cInfo?.name}</strong> a ${deal.agreedPricePerUnit}/{cInfo?.unit}
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                            Duração: {deal.remainingMonths} meses ({deal.isAutoRenew ? 'Renovação Auto' : 'Fixo'})
                          </div>
                        </div>
                      </div>

                      <Button
                        size="xs"
                        variant="destructive"
                        onClick={() => cancelBilateralTrade(deal.id)}
                      >
                        Rescindir
                      </Button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-8 text-center bg-[#0d131f] rounded-xl border border-[#232f42] text-slate-400 text-xs">
                Nenhum acordo comercial bilateral ativo. Proponha um contrato ao lado!
              </div>
            )}
          </Card>

          {/* Coluna Direita: Formulário de Proposta de Acordo */}
          <Card variant="glass" className="lg:col-span-5 p-4 sm:p-5 space-y-4">
            <CardHeader className="p-0 pb-3 border-b border-[#232f42]">
              <CardTitle className="text-xs uppercase tracking-wider text-slate-200 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-emerald-400" />
                Negociar Novo Acordo Comercial
              </CardTitle>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Garanta entregas a preços estáveis e fortaleça laços geopolíticos.
              </p>
            </CardHeader>

            <form onSubmit={handleCreateDeal} className="space-y-3.5 text-xs">
              {/* Nação Parceira */}
              <div>
                <label className="text-slate-300 font-medium block mb-1">Nação Parceira:</label>
                <select
                  value={dealPartnerId}
                  onChange={e => setDealPartnerId(e.target.value)}
                  className="w-full bg-[#0d131f] border border-[#232f42] rounded-lg px-3 py-2 text-slate-200 text-xs focus:outline-none focus:border-blue-500"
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
                  className={`py-2 rounded-lg font-bold text-xs border transition cursor-pointer ${
                    dealIsImport ? 'bg-blue-600 text-white border-blue-500' : 'bg-[#0d131f] text-slate-400 border-[#232f42]'
                  }`}
                >
                  Importar (Comprar)
                </button>
                <button
                  type="button"
                  onClick={() => setDealIsImport(false)}
                  className={`py-2 rounded-lg font-bold text-xs border transition cursor-pointer ${
                    !dealIsImport ? 'bg-emerald-600 text-white border-emerald-500' : 'bg-[#0d131f] text-slate-400 border-[#232f42]'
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
                  className="w-full bg-[#0d131f] border border-[#232f42] rounded-lg px-3 py-2 text-slate-200 text-xs focus:outline-none focus:border-blue-500"
                >
                  {commodityList.map(cId => (
                    <option key={cId} value={cId}>
                      {COMMODITIES_CATALOG[cId].name} (Spot: ${tradeState.commodityMarkets[cId].currentPrice})
                    </option>
                  ))}
                </select>
              </div>

              {/* Volume Mensal */}
              <Slider
                label="Volume Mensal"
                value={dealMonthlyAmount}
                min={5}
                max={150}
                step={5}
                valueDisplay={`${dealMonthlyAmount} un/mês`}
                accentColor="blue"
                onChange={e => setDealMonthlyAmount(parseInt(e.target.value) || 0)}
              />

              {/* Duração & Moeda */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-medium block mb-1">Prazo:</label>
                  <select
                    value={dealDurationMonths}
                    onChange={e => setDealDurationMonths(parseInt(e.target.value))}
                    className="w-full bg-[#0d131f] border border-[#232f42] rounded-lg px-3 py-2 text-slate-200 text-xs focus:outline-none"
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
                    className="w-full bg-[#0d131f] border border-[#232f42] rounded-lg px-3 py-2 text-slate-200 text-xs focus:outline-none"
                  >
                    <option value="USD">Dólar USD ($)</option>
                    <option value="LOCAL_BRICS">BRICS Pay</option>
                  </select>
                </div>
              </div>

              <Button type="submit" variant="glow" className="w-full mt-2">
                Ratificar Proposta de Acordo
              </Button>
            </form>

            {/* Gestão de Embargos Estratégicos Específicos */}
            <div className="pt-4 border-t border-[#232f42] space-y-3">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Ban className="w-3.5 h-3.5 text-rose-400" />
                Embargos & Controle de Exportação
              </span>

              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={embargoCountryId}
                    onChange={e => setEmbargoCountryId(e.target.value)}
                    className="bg-[#0d131f] border border-[#232f42] rounded-lg px-2.5 py-1.5 text-slate-200 text-xs focus:outline-none"
                  >
                    {otherCountries.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>

                  <select
                    value={embargoCommodity}
                    onChange={e => setEmbargoCommodity(e.target.value as CommodityId)}
                    className="bg-[#0d131f] border border-[#232f42] rounded-lg px-2.5 py-1.5 text-slate-200 text-xs focus:outline-none"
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
                    <Button
                      type="button"
                      variant={isEmbargoed ? 'success' : 'destructive'}
                      className="w-full"
                      onClick={() => toggleCommodityEmbargo(embargoCountryId, embargoCommodity)}
                    >
                      {isEmbargoed ? 'Revogar Embargo de Exportação' : 'Decretar Embargo Direcionado'}
                    </Button>
                  );
                })()}
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* ABA 4: MEGAPROJETOS & POLÍTICA INDUSTRIAL */}
      {activeTab === 'industry' && (
        <div className="space-y-6">
          <Card variant="glass" className="p-4 sm:p-5">
            <CardHeader className="p-0 pb-3 mb-4 border-b border-[#232f42]">
              <CardTitle className="text-xs uppercase tracking-wider text-slate-200 flex items-center gap-2">
                <Factory className="w-4 h-4 text-purple-400" />
                Catálogo de Megaprojetos Industriais Soberanos
              </CardTitle>
              <p className="text-xs text-slate-400 mt-0.5">
                Invista os recursos do Tesouro Nacional para construir capacidade produtiva própria, expandir silos e reduzir a dependência externa.
              </p>
            </CardHeader>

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
                    className="bg-[#0d131f] p-4 rounded-xl border border-[#232f42] flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-xs text-white">{fac.name}</span>
                        <span className="text-[10px] text-cyan-400 font-mono font-bold tabular-nums">${fac.cost}B</span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-tight mb-3">{fac.desc}</p>
                      
                      <div className="text-[10px] text-slate-300 font-mono space-y-1 bg-[#121824] p-2.5 rounded-lg border border-[#232f42]">
                        <div>+ {fac.output} un/mês de {COMMODITIES_CATALOG[fac.cId].name}</div>
                        <div>+ {fac.cap} un em Capacidade de Reserva</div>
                        <div>Prazo de Obras: {fac.months} meses</div>
                      </div>
                    </div>

                    <div className="mt-4 pt-2.5 border-t border-[#232f42]">
                      <Button
                        size="xs"
                        variant={isUnderway ? 'secondary' : canAfford ? 'glow' : 'ghost'}
                        className="w-full"
                        disabled={!canAfford || isUnderway}
                        onClick={() => commissionIndustrialFacility(fac.type, fac.cId)}
                      >
                        {isUnderway ? 'Em Construção...' : 'Iniciar Construção'}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

