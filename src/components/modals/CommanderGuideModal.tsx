import React, { useState } from 'react';
import { 
  BookOpen, 
  X, 
  TrendingUp, 
  Shield, 
  Coins, 
  Scale, 
  ScrollText, 
  Keyboard, 
  CheckCircle2, 
  AlertTriangle,
  Flame,
  Anchor,
  Radiation,
  Users
} from 'lucide-react';
import { soundManager } from '../../utils/audio';

interface CommanderGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type GuideSection = 'basics' | 'economy' | 'trade' | 'military' | 'politics' | 'shortcuts';

export const CommanderGuideModal: React.FC<CommanderGuideModalProps> = ({ isOpen, onClose }) => {
  const [activeSection, setActiveSection] = useState<GuideSection>('basics');

  if (!isOpen) return null;

  const sections = [
    { id: 'basics', label: 'Ciclo & Comando', icon: BookOpen },
    { id: 'economy', label: 'Economia & Fiscal', icon: TrendingUp },
    { id: 'trade', label: 'Comércio & Recursos', icon: Coins },
    { id: 'military', label: 'Defesa & DEFCON', icon: Shield },
    { id: 'politics', label: 'Políticas & Facções', icon: ScrollText },
    { id: 'shortcuts', label: 'Atalhos de Teclado', icon: Keyboard },
  ] as const;

  const handleSectionClick = (id: GuideSection) => {
    soundManager.playClick();
    setActiveSection(id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
      <div className="bg-[#121824] border border-[#232f42] rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 bg-[#0d131f] border-b border-[#232f42] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-400">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white uppercase tracking-wider font-sans">
                  Manual de Comando Estratégico
                </h2>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-950 text-blue-300 font-mono border border-blue-500/40">
                  PAX NULLA 2026
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">
                Doutrina de Liderança Nacional, Geopolítica e Gestão de Crises
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              soundManager.playClick();
              onClose();
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#182233] transition cursor-pointer"
            title="Fechar Manual"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 px-4 py-2 bg-[#0d131f]/70 border-b border-[#232f42] overflow-x-auto text-xs scrollbar-none">
          {sections.map(sec => {
            const Icon = sec.icon;
            const isActive = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                onClick={() => handleSectionClick(sec.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl font-semibold transition whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-950/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-[#182233]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{sec.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 custom-scrollbar text-xs sm:text-sm text-slate-300 space-y-4 leading-relaxed">
          {/* 1. CICLO & COMANDO */}
          {activeSection === 'basics' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#0d131f] border border-[#232f42] space-y-2">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  O Ciclo de Turnos Mensal
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Em <strong>Pax Nulla</strong>, cada turno representa exatamente <strong>1 mês de calendário</strong>. Ao final de cada mês, todas as nações do planeta processam arrecadação tributária, despesas públicas, fluxos de comércio exterior, produção industrial, crescimento do PIB e dinâmicas políticas.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                  <div className="bg-[#121824] p-3 rounded-lg border border-[#232f42]">
                    <span className="font-bold text-xs text-blue-400 block mb-1">Passo a Passo do Turno:</span>
                    <ol className="list-decimal list-inside text-slate-300 space-y-1 text-xs">
                      <li>Verifique os alertas no sino superior <strong>(Tecla A)</strong>.</li>
                      <li>Monitore o fluxo mensal de caixa no topo.</li>
                      <li>Promulgue decretos ou firme acordos na Diplomacia/Comércio.</li>
                      <li>Pressione <strong>Barra de Espaço</strong> para avançar o mês.</li>
                    </ol>
                  </div>
                  <div className="bg-[#121824] p-3 rounded-lg border border-[#232f42]">
                    <span className="font-bold text-xs text-amber-400 block mb-1">Como Vencer a Partida:</span>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Alcançar <strong>100 pontos de Prestígio</strong> através de superávit econômico, liderança de blocos globais (OTAN, BRICS, UE), avanço do IDH da população e estabilidade constitucional.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#0d131f] border border-[#232f42] space-y-2">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-400" />
                  Condições de Derrota Imediata
                </h3>
                <ul className="list-disc list-inside text-xs text-slate-400 space-y-1">
                  <li><strong>Colapso da Estabilidade (Estabilidade = 0%):</strong> Dispara um Golpe de Estado (Junta Militar) ou Revolução Popular.</li>
                  <li><strong>Derrota Eleitoral em Democracias:</strong> Se as eleições ocorrerem com Aprovação Popular menor que 40%, o governo é deposto nas urnas.</li>
                  <li><strong>Invasão e Conquista Militar Total:</strong> Ocupação de 100% do território nacional por forças inimigas.</li>
                  <li><strong>Inverno Nuclear:</strong> Guerra nuclear irrestrita desestabiliza permanentemente a biosfera terrestre.</li>
                </ul>
              </div>
            </div>
          )}

          {/* 2. ECONOMIA & FISCAL */}
          {activeSection === 'economy' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#0d131f] border border-[#232f42] space-y-2">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  Equilíbrio do Tesouro & Fluxo Mensal
                </h3>
                <p className="text-xs text-slate-400">
                  O indicador de <strong>Tesouro</strong> no topo exibe suas reservas líquidas e o fluxo mensal estimado (ex: <strong className="text-emerald-400">+$1.4B/mês</strong> ou <strong className="text-rose-400">-$0.8B/mês</strong>). Se as despesas superarem a arrecadação, o déficit é abatido do Tesouro ou emitido como Dívida Pública.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
                  <div className="bg-[#121824] p-3 rounded-lg border border-[#232f42]">
                    <span className="font-bold text-xs text-emerald-400 block mb-1">Arrecadação:</span>
                    <p className="text-[11px] text-slate-400">
                      Imposto de Renda, Imposto Corporativo, IVA sobre Consumo e Tarifas Aduaneiras. Corrupção alta reduz a eficiência da coleta.
                    </p>
                  </div>
                  <div className="bg-[#121824] p-3 rounded-lg border border-[#232f42]">
                    <span className="font-bold text-xs text-rose-400 block mb-1">Despesas Públicas:</span>
                    <p className="text-[11px] text-slate-400">
                      Saúde e Educação elevam o IDH; Infraestrutura acelera o PIB; Defesa garante poderio bélico e prontidão.
                    </p>
                  </div>
                  <div className="bg-[#121824] p-3 rounded-lg border border-[#232f42]">
                    <span className="font-bold text-xs text-amber-400 block mb-1">Juros da Dívida:</span>
                    <p className="text-[11px] text-slate-400">
                      Se a dívida ultrapassar 90% do PIB, o rating de crédito cai (de AAA para BBB, B, CCC), encarecendo os juros dos títulos públicos.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#0d131f] border border-[#232f42] space-y-2">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Flame className="w-4 h-4 text-amber-400" />
                  Inflação e Taxa Básica de Juros (Banco Central)
                </h3>
                <p className="text-xs text-slate-400">
                  Taxas de juros altas (Selic/Fed Funds) controlam a inflação e fortalecem a moeda nacional, mas encarecem o crédito e reduzem a taxa de crescimento do PIB. Encontre a taxa ótima para manter a inflação entre 2% e 5% ao ano.
                </p>
              </div>
            </div>
          )}

          {/* 3. COMÉRCIO & RECURSOS */}
          {activeSection === 'trade' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#0d131f] border border-[#232f42] space-y-2">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Coins className="w-4 h-4 text-amber-400" />
                  Autossuficiência & Segurança de Insumos
                </h3>
                <p className="text-xs text-slate-400">
                  Toda nação consome 11 insumos estratégicos essenciais: Petróleo, Gás Natural, Alimentos, Minerais Críticos, Terras Raras, Semicondutores, Urânio, Fertilizantes e Aço. Ficar sem petróleo ou semicondutores paralisa frotas militares e reduz o PIB em até 4% ao mês.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                  <div className="bg-[#121824] p-3 rounded-lg border border-[#232f42]">
                    <span className="font-bold text-xs text-cyan-400 block mb-1">Bolsa Spot de Commodities:</span>
                    <p className="text-[11px] text-slate-400">
                      Permite comprar estoques de emergência a preços de mercado internacional sujeitos ao índice global de frete marítimo.
                    </p>
                  </div>
                  <div className="bg-[#121824] p-3 rounded-lg border border-[#232f42]">
                    <span className="font-bold text-xs text-emerald-400 block mb-1">Acordos Bilaterais de Longo Prazo:</span>
                    <p className="text-[11px] text-slate-400">
                      Garantem suprimento fixo mensal com desconto em relação à cotação volátil do mercado à vista.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#0d131f] border border-[#232f42] space-y-2">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Anchor className="w-4 h-4 text-blue-400" />
                  Estreitos Marítimos & Chokepoints (Suez, Ormuz, Malaca)
                </h3>
                <p className="text-xs text-slate-400">
                  Bloqueios navais ou ataques piratas em estreitos globais disparam os custos de frete internacional em até 200%. Desdobre patrulhas navais para garantir a liberdade de navegação nas rotas comerciais vitais.
                </p>
              </div>
            </div>
          )}

          {/* 4. DEFESA & DEFCON */}
          {activeSection === 'military' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#0d131f] border border-[#232f42] space-y-2">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Shield className="w-4 h-4 text-rose-400" />
                  Níveis de Prontidão (DEFCON 5 a 1)
                </h3>
                <p className="text-xs text-slate-400">
                  O nível de prontidão militar afeta diretamente a eficácia de combate e o custo de manutenção das tropas:
                </p>
                <div className="space-y-1.5 text-xs">
                  <div className="p-2 rounded bg-emerald-950/30 border border-emerald-500/30 flex justify-between">
                    <strong className="text-emerald-400">DEFCON 5 (Paz):</strong>
                    <span className="text-slate-300">Custo operacional mínimo, prontidão padrão.</span>
                  </div>
                  <div className="p-2 rounded bg-blue-950/30 border border-blue-500/30 flex justify-between">
                    <strong className="text-blue-400">DEFCON 4 (Inteligência):</strong>
                    <span className="text-slate-300">Aumento da vigilância por satélite e ciberdefesa.</span>
                  </div>
                  <div className="p-2 rounded bg-amber-950/30 border border-amber-500/30 flex justify-between">
                    <strong className="text-amber-400">DEFCON 3 (Alerta Aéreo):</strong>
                    <span className="text-slate-300">Esquadrões mobilizados em 15 minutos. Custo +15%.</span>
                  </div>
                  <div className="p-2 rounded bg-rose-950/30 border border-rose-500/30 flex justify-between">
                    <strong className="text-rose-400">DEFCON 2 (Mobilização Total):</strong>
                    <span className="text-slate-300">Forças armadas prontas para ataque iminente.</span>
                  </div>
                  <div className="p-2 rounded bg-rose-900/50 border border-rose-500/60 flex justify-between">
                    <strong className="text-rose-300">DEFCON 1 (Guerra Nuclear):</strong>
                    <span className="text-rose-200">Autorização para disparo de ogivas balísticas ICBM.</span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#0d131f] border border-[#232f42] space-y-2">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Radiation className="w-4 h-4 text-amber-400" />
                  Dissuasão Nuclear e Capacidade de Segundo Ataque
                </h3>
                <p className="text-xs text-slate-400">
                  Submarinos com mísseis balísticos nucleares garantem retaliação automática via destruição mútua assegurada (MAD). Iniciar um ataque estratégico contra uma potência nuclear causa devastação planetária simultânea.
                </p>
              </div>
            </div>
          )}

          {/* 5. POLÍTICAS & FACÇÕES */}
          {activeSection === 'politics' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#0d131f] border border-[#232f42] space-y-2">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Users className="w-4 h-4 text-indigo-400" />
                  As Facções de Poder Interno
                </h3>
                <p className="text-xs text-slate-400">
                  A sociedade civil é dividida em 5 facções com interesses conflitantes:
                </p>
                <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                  <li><strong>Militares:</strong> Exigem alto orçamento de defesa e doutrina nacionalista rígida.</li>
                  <li><strong>Capitalistas & Empresários:</strong> Apoiam baixos impostos corporativos, livre comércio e juros moderados.</li>
                  <li><strong>Trabalhadores:</strong> Apoiam previdência social ampla, saúde pública e emprego pleno.</li>
                  <li><strong>Tradicionalistas / Conservadores:</strong> Valorizam estabilidade moral, soberania e ordem institucional.</li>
                  <li><strong>Ecológicos / Progressistas:</strong> Apoiam taxas de carbono, transição verde e investimentos em ciência.</li>
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-[#0d131f] border border-[#232f42] space-y-2">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Scale className="w-4 h-4 text-cyan-400" />
                  Decretos e Reformas Constitucionais
                </h3>
                <p className="text-xs text-slate-400">
                  Leis requerem estabilidade mínima para promulgação e possuem custo fiscal de implementação. Leis conflitantes (ex: Estatização Ampla vs Desregulamentação do Mercado) exigem a revogação prévia da política oposta.
                </p>
              </div>
            </div>
          )}

          {/* 6. ATALHOS DE TECLADO */}
          {activeSection === 'shortcuts' && (
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-[#0d131f] border border-[#232f42]">
                <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                  <Keyboard className="w-4 h-4 text-blue-400" />
                  Navegação & Ações por Teclado
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#121824] border border-[#232f42]">
                    <span className="text-slate-300 font-medium">Avançar 1 Mês</span>
                    <kbd className="px-2.5 py-1 rounded bg-[#0d131f] border border-[#232f42] text-blue-400 font-mono font-bold text-xs shadow-sm">
                      Espaço
                    </kbd>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#121824] border border-[#232f42]">
                    <span className="text-slate-300 font-medium">Manual de Comando</span>
                    <kbd className="px-2.5 py-1 rounded bg-[#0d131f] border border-[#232f42] text-blue-400 font-mono font-bold text-xs shadow-sm">
                      H ou ?
                    </kbd>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#121824] border border-[#232f42]">
                    <span className="text-slate-300 font-medium">Central de Alertas</span>
                    <kbd className="px-2.5 py-1 rounded bg-[#0d131f] border border-[#232f42] text-amber-400 font-mono font-bold text-xs shadow-sm">
                      A
                    </kbd>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#121824] border border-[#232f42]">
                    <span className="text-slate-300 font-medium">Configurações & Saves</span>
                    <kbd className="px-2.5 py-1 rounded bg-[#0d131f] border border-[#232f42] text-slate-300 font-mono font-bold text-xs shadow-sm">
                      S
                    </kbd>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#121824] border border-[#232f42]">
                    <span className="text-slate-300 font-medium">Salvamento Rápido</span>
                    <kbd className="px-2.5 py-1 rounded bg-[#0d131f] border border-[#232f42] text-emerald-400 font-mono font-bold text-xs shadow-sm">
                      Ctrl+S ou F5
                    </kbd>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#121824] border border-[#232f42]">
                    <span className="text-slate-300 font-medium">Carregamento Rápido</span>
                    <kbd className="px-2.5 py-1 rounded bg-[#0d131f] border border-[#232f42] text-emerald-400 font-mono font-bold text-xs shadow-sm">
                      F9
                    </kbd>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#121824] border border-[#232f42] sm:col-span-2">
                    <span className="text-slate-300 font-medium">Navegação Rápida entre Telas</span>
                    <div className="flex gap-1">
                      {['1', '2', '3', '4', '5', '6', '7', '8'].map(k => (
                        <kbd key={k} className="px-2 py-0.5 rounded bg-[#0d131f] border border-[#232f42] text-cyan-300 font-mono font-bold text-xs">
                          {k}
                        </kbd>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-[#0d1117] border-t border-[#232f42] flex items-center justify-between">
          <span className="text-slate-400 text-xs font-mono">
            Pressione <strong>H</strong> ou <strong>?</strong> a qualquer momento para abrir este manual.
          </span>
          <button
            onClick={() => {
              soundManager.playClick();
              onClose();
            }}
            className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider transition cursor-pointer"
          >
            Entendido, Comandante
          </button>
        </div>
      </div>
    </div>
  );
};
