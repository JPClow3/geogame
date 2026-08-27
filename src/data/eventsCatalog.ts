import { GameEvent } from '../types/events';

export const EVENTS_CATALOG: GameEvent[] = [
  // ==========================================
  // 1. CONFLITOS, CHOKEPOINTS E GUERRA NAVAL
  // ==========================================
  {
    id: 'EVT_TAIWAN_STRAIT_BLOCKADE',
    title: 'Crise no Estreito de Taiwan: Bloqueio Naval Simulado',
    category: 'Conflito',
    urgency: 'Crítica',
    description: 'Manobras militares de larga escala interrompem rotas comerciais vitais de semicondutores e geram alarme nos mercados internacionais.',
    lore: 'Porta-aviões e submarinos cercam o estreito, suspendendo 40% do frete de microchips mundiais. A comunidade internacional exige posicionamento imediato de sua nação.',
    involvedCountryIds: ['USA', 'CHN', 'JPN', 'TWN'],
    choices: [
      {
        id: 'CHOICE_TAIWAN_CONDEMN',
        text: 'Condenar veementemente as manobras e apoiar a liberdade de navegação',
        description: 'Alinha sua nação com Washington e aliados, fortalecendo a segurança marítima, mas enfurecendo Pequim.',
        effects: {
          relationsDelta: { USA: 15, JPN: 12, GBR: 10, CHN: -25 },
          stabilityDelta: 2,
          factionDelta: { military: 8, oligarchs: -6 },
          newsHeadline: 'Governo condena bloqueio no Pacífico e reforça aliança com democracias marítimas.',
        },
      },
      {
        id: 'CHOICE_TAIWAN_NEUTRAL',
        text: 'Manter neutralidade ativa e clamar por desescalada pacífica na ONU',
        description: 'Preserva relações comerciais bilaterais com ambos os polos sem assumir compromissos beligerantes.',
        effects: {
          relationsDelta: { USA: -5, CHN: 5 },
          stabilityDelta: 4,
          factionDelta: { oligarchs: 8, workers: 4 },
          newsHeadline: 'Chancelaria defende neutralidade pragmática e diálogo no Conselho de Segurança da ONU.',
        },
      },
      {
        id: 'CHOICE_TAIWAN_ECONOMIC_OPP',
        text: 'Aproveitar a escassez global para expandir produção doméstica e acordos bilaterais',
        description: 'Investe $10B em subsídios de emergência e atrai indústrias que buscam deslocalização.',
        effects: {
          treasuryDelta: -10,
          gdpGrowthDelta: 0.6,
          factionDelta: { oligarchs: 15, youth: 8, workers: 10 },
          newsHeadline: 'Plano emergencial atrai investimentos e promete transformar o país em polo tecnológico.',
        },
      },
    ],
  },

  {
    id: 'EVT_RED_SEA_HOUTHI_ATTACKS',
    title: 'Interdição no Mar Vermelho & Estreito de Bab-el-Mandeb',
    category: 'Conflito',
    urgency: 'Alta',
    description: 'Drones e mísseis antinavio atacam navios cargueiros, forçando petroleiros a contornar o Cabo da Boa Esperança.',
    lore: 'O Canal de Suez sofre queda de 60% no tráfego marítimo. As taxas de frete da Ásia para a Europa disparam +200%.',
    involvedCountryIds: ['USA', 'GBR', 'EGY', 'SAU', 'IRN'],
    choices: [
      {
        id: 'CHOICE_RED_SEA_COALITION',
        text: 'Integrar força-tarefa naval internacional para escolta de navios mercantes',
        description: 'Envia fragatas para proteger a navegação e fortalece a aliança com as democracias marítimas.',
        effects: {
          treasuryDelta: -4,
          relationsDelta: { USA: 12, GBR: 10, EGY: 8 },
          factionDelta: { military: 14, oligarchs: 6 },
          newsHeadline: 'Navios de guerra nacionais são desdobrados no Mar Vermelho para garantir o comércio global.',
        },
      },
      {
        id: 'CHOICE_RED_SEA_REROUTE',
        text: 'Ajustar rotas de comércio pelo Atlântico Sul e apoiar mediação diplomática regional',
        description: 'Evita custos de envolvimento militar e redireciona fluxos logísticos.',
        effects: {
          stabilityDelta: 4,
          gdpGrowthDelta: -0.2,
          factionDelta: { workers: 6, oligarchs: -4 },
          newsHeadline: 'Comércio exterior adota rotas alternativas de longo curso contornando a África.',
        },
      },
    ],
  },

  {
    id: 'EVT_STRAIT_OF_HORMUZ_MINING',
    title: 'Guerra de Minas Navais no Estreito de Ormuz',
    category: 'Conflito',
    urgency: 'Crítica',
    description: 'Minas marítimas inteligentes detonam três superpetroleiros na boca do Golfo Pérsico, paralisando a saída de 20% do petróleo mundial.',
    lore: 'O preço do barril de petróleo dispara instantaneamente para $140. As seguradoras marítimas suspendem apólices para toda a região do Golfo.',
    involvedCountryIds: ['IRN', 'SAU', 'ARE', 'USA', 'QAT'],
    choices: [
      {
        id: 'CHOICE_HORMUZ_MINESWEEP',
        text: 'Desdobrar esquadra e navios caça-minas para desobstruir o canal de navegação',
        description: 'Assume protagonismo naval internacional de segurança energética, elevando prontidão operacional.',
        effects: {
          treasuryDelta: -6,
          defconDelta: -1,
          readinessDelta: 8,
          relationsDelta: { SAU: 16, ARE: 14, USA: 12, IRN: -18 },
          factionDelta: { military: 18, oligarchs: 10 },
          newsHeadline: 'Operação naval internacional inicia varredura de minas para reabrir o Estreito de Ormuz.',
        },
      },
      {
        id: 'CHOICE_HORMUZ_DIPLOMATIC_PACT',
        text: 'Conceder garantias diplomáticas e intermediar canal de desescalada regional',
        description: 'Aposta em mediação neutra para evitar conflito direto entre potências regionais.',
        effects: {
          stabilityDelta: 4,
          relationsDelta: { IRN: 8, SAU: 6, ARE: 6 },
          factionDelta: { bureaucracy: 14, youth: 8 },
          newsHeadline: 'Iniciativa diplomática propõe comissão mista para monitorar a navegação no Golfo.',
        },
      },
      {
        id: 'CHOICE_HORMUZ_RELEASE_SPR',
        text: 'Liberar 100% das reservas estratégicas de petróleo e subsidiar a indústria nacional',
        description: 'Neutraliza o choque imediato nos postos de combustíveis sacrificando reservas emergenciais.',
        effects: {
          treasuryDelta: -8,
          inflationDelta: -1.5,
          approvalDelta: 8,
          factionDelta: { workers: 14, oligarchs: 8 },
          newsHeadline: 'Governo abre torneiras das reservas estratégicas para blindar economia contra choque de petróleo.',
        },
      },
    ],
  },

  {
    id: 'EVT_MALACCA_STRAIT_PIRACY_CRISIS',
    title: 'Ataques Assimétricos no Estreito de Malaca',
    category: 'Comércio',
    urgency: 'Alta',
    description: 'Enxames de embarcações rápidas e drones suicidas atacam comboios de cargueiros e navios petroleiros no gargalo de Malaca.',
    lore: 'Mais de 90.000 navios passam anualmente pela rota que conecta o Oceano Índico ao Pacífico. Custos de seguro marítimo saltam 300%.',
    involvedCountryIds: ['SGP', 'IDN', 'MYS', 'CHN', 'JPN'],
    choices: [
      {
        id: 'CHOICE_MALACCA_JOINT_PATROL',
        text: 'Financiar patrulha naval conjunta permanente com países litorâneos',
        description: 'Garante segurança para exportações nacionais ao custo de despesas navais anuais.',
        effects: {
          treasuryDelta: -4,
          relationsDelta: { SGP: 14, IDN: 12, JPN: 10, CHN: 8 },
          factionDelta: { military: 12, oligarchs: 14 },
          newsHeadline: 'Força-tarefa aeronaval conjunta inicia patrulhamento contínuo no Estreito de Malaca.',
        },
      },
      {
        id: 'CHOICE_MALACCA_REROUTE_SUNDA',
        text: 'Redirecionar frotas comerciais pelo Estreito de Sunda e Mar de Java',
        description: 'Evita a zona de risco ao custo de 4 dias extras de viagem e aumento moderado de frete.',
        effects: {
          gdpGrowthDelta: -0.2,
          stabilityDelta: 2,
          factionDelta: { workers: -4, oligarchs: -6 },
          newsHeadline: 'Companhias de navegação alteram rotas marítimas para contornar ataques no sudeste asiático.',
        },
      },
    ],
  },

  {
    id: 'EVT_BOSPHORUS_STRAIT_CLOSURE',
    title: 'Disputa no Bósforo: Restrição de Trânsito Naval no Mar Negro',
    category: 'Geopolítica',
    urgency: 'Alta',
    description: 'Tensões regionais levam a restrições estritas de passagem militar e comercial pelos estreitos de Bósforo e Dardanelos.',
    lore: 'Navios graneleiros e cargueiros de fertilizantes ficam retidos, paralisando exportações de commodities essenciais do Leste Europeu.',
    involvedCountryIds: ['TUR', 'RUS', 'UKR', 'ROU', 'GRC'],
    choices: [
      {
        id: 'CHOICE_BOSPHORUS_UN_MEDIATE',
        text: 'Apresentar resolução de corredor humanitário na ONU para garantir livre tráfego de alimentos',
        description: 'Usa canais multilaterais para assegurar a passagem de navios agrícolas civis.',
        effects: {
          stabilityDelta: 4,
          relationsDelta: { TUR: 10, UKR: 10, ROU: 8 },
          factionDelta: { bureaucracy: 14, workers: 8 },
          newsHeadline: 'Plano de desobstrução negociado na ONU garante corredor marítimo para escoamento de grãos.',
        },
      },
      {
        id: 'CHOICE_BOSPHORUS_BYPASS_RAIL',
        text: 'Financiar corredores ferroviários terrestres de integração para contornar o Mar Negro',
        description: 'Investe $7B em interligação ferroviária de bitola mista com a Europa Central.',
        effects: {
          treasuryDelta: -7,
          gdpGrowthDelta: 0.5,
          factionDelta: { oligarchs: 16, workers: 12 },
          newsHeadline: 'Corredores ferroviários continentais são acelerados para substituir rotas marítimas vulneráveis.',
        },
      },
    ],
  },

  {
    id: 'EVT_ARCTIC_ROUTE_MILITARIZATION',
    title: 'Militarização da Rota Marítima do Norte no Ártico',
    category: 'Geopolítica',
    urgency: 'Alta',
    description: 'O recuo da calota polar abre rotas de navegação direta entre a Europa e a Ásia, desencadeando disputa por bases e frotas de quebra-gelos nucleares.',
    lore: 'A rota ártica corta 12 dias de viagem marítima, mas potências polares impõem cobrança de pedágios e escoltas militares obrigatórias.',
    involvedCountryIds: ['RUS', 'USA', 'CAN', 'NOR', 'CHN'],
    choices: [
      {
        id: 'CHOICE_ARCTIC_ICEBREAKER_FLEET',
        text: 'Construir quebra-gelos de propulsão avançada e reivindicar direitos de navegação irrestritos',
        description: 'Investe $8B para projetar presença no Círculo Polar e garantir soberania científica e comercial.',
        effects: {
          treasuryDelta: -8,
          defconDelta: -1,
          relationsDelta: { CAN: 8, NOR: 10, USA: 8, RUS: -12 },
          factionDelta: { military: 16, oligarchs: 12 },
          newsHeadline: 'Programa de expansão polar garante presença estratégica de navios nacionais no Ártico.',
        },
      },
      {
        id: 'CHOICE_ARCTIC_ENVIRONMENTAL_TREATY',
        text: 'Liderar campanha global por um Tratado de Santuário Ambiental e Desmilitarização do Ártico',
        description: 'Proíbe atividades militares e exploração predatória na calota polar.',
        effects: {
          stabilityDelta: 4,
          relationsDelta: { FRA: 10, DEU: 10, SWE: 12 },
          factionDelta: { youth: 20, bureaucracy: 10, oligarchs: -8 },
          newsHeadline: 'Diplomacia lidera cúpula global pela criação do Santuário Internacional do Ártico.',
        },
      },
    ],
  },

  // ==========================================
  // 2. ENERGIA, RECURSOS E MINERAIS ESTRATÉGICOS
  // ==========================================
  {
    id: 'EVT_GLOBAL_ENERGY_CRUNCH',
    title: 'Choque Petrolífero: Corte Súbito na Produção da OPEP+',
    category: 'Energia',
    urgency: 'Alta',
    description: 'Cartel de produtores reduz a extração em 3 milhões de barris por dia. O barril de petróleo dispara acima de $120.',
    lore: 'O aumento repentino nos combustíveis ameaça disparar a inflação interna de transportes e alimentos, gerando pressão popular sobre os postos de combustíveis.',
    involvedCountryIds: ['SAU', 'RUS', 'USA', 'ARE'],
    choices: [
      {
        id: 'CHOICE_ENERGY_SUBSIDIZE',
        text: 'Subsidiar combustíveis com fundos do Tesouro para conter a inflação',
        description: 'Protege os consumidores e o poder de compra, mas drena $12 bilhões das contas públicas.',
        effects: {
          treasuryDelta: -12,
          inflationDelta: -1.2,
          approvalDelta: 10,
          stabilityDelta: 6,
          factionDelta: { workers: 18, youth: 6, oligarchs: -8 },
          newsHeadline: 'Pacote bilionário de subsídios aos combustíveis congela preços nos postos.',
        },
      },
      {
        id: 'CHOICE_ENERGY_MARKET',
        text: 'Deixar os preços flutuarem livremente e repassar o choque ao mercado',
        description: 'Preserva o equilíbrio fiscal, mas eleva a inflação e provoca protestos de transportadores.',
        effects: {
          inflationDelta: 2.4,
          gdpGrowthDelta: -0.4,
          approvalDelta: -12,
          stabilityDelta: -10,
          factionDelta: { workers: -16, oligarchs: 10 },
          newsHeadline: 'Disparada nos combustíveis pressiona cesta básica e gera manifestações.',
        },
      },
      {
        id: 'CHOICE_ENERGY_GREEN_ACCELERATE',
        text: 'Acelerar transição verde emergencial e liberar reservas estratégicas',
        description: 'Libera estoques de petróleo e lança créditos tributários para energia solar e eólica.',
        effects: {
          treasuryDelta: -6,
          gdpGrowthDelta: 0.3,
          stabilityDelta: 2,
          factionDelta: { youth: 16, workers: 4, oligarchs: -4 },
          newsHeadline: 'Governo responde à crise com liberação de reservas e incentivo maciço a renováveis.',
        },
      },
    ],
  },

  {
    id: 'EVT_LITHIUM_TRIANGLE_NATIONALIZATION',
    title: 'Formação da OPEP do Lítio & Minerais Críticos',
    category: 'Economia',
    urgency: 'Alta',
    description: 'Principais detentores das reservas de lítio e cobalto propõem um cartel soberano para fixar preços e cotas de exportação.',
    lore: 'Montadoras de carros elétricos e indústrias de defesa americanas e asiáticas ameaçam retaliações diplomáticas caso o cartel se consolide.',
    involvedCountryIds: ['CHL', 'ARG', 'BOL', 'BRA', 'AUS', 'CHN'],
    choices: [
      {
        id: 'CHOICE_LITHIUM_CARTEL_JOIN',
        text: 'Liderar e ratificar o Tratado de Coordenação de Preços de Minerais Críticos',
        description: 'Maximiza os ganhos do Tesouro e soberania mineral, atraindo atritos com os países importadores.',
        effects: {
          treasuryDelta: 10,
          relationsDelta: { USA: -15, DEU: -10, JPN: -12, CHN: 8 },
          factionDelta: { oligarchs: 18, workers: 12 },
          newsHeadline: 'Nações produtoras selam aliança histórica para controlar os preços do lítio e minerais raros.',
        },
      },
      {
        id: 'CHOICE_LITHIUM_FREE_MARKET',
        text: 'Garantir liberdade de exploração a empresas privadas e contratos de longo prazo com o Ocidente',
        description: 'Atrai enxurrada de investimentos estrangeiros diretos.',
        effects: {
          gdpGrowthDelta: 0.7,
          relationsDelta: { USA: 15, DEU: 12 },
          factionDelta: { oligarchs: 16, youth: -8 },
          newsHeadline: 'Governo abre mineração de lítio ao capital internacional e atrai investimentos de $20B.',
        },
      },
    ],
  },

  {
    id: 'EVT_RARE_EARTH_MINING_DISCOVERY',
    title: 'Descoberta Geológica: Megajazida de Terras Raras e Nióbio',
    category: 'Tecnologia',
    urgency: 'Média',
    description: 'Levantamento geológico confirma que seu subsolo abriga 30% das reservas conhecidas de disprósio e neodímio.',
    lore: 'A descoberta coloca seu país no centro da geopolítica tecnológica de semicondutores, lasers e turbinas eólicas.',
    choices: [
      {
        id: 'CHOICE_RE_STATE_MONOPOLY',
        text: 'Criar estatal de monopólio e financiar complexo químico de beneficiamento soberano',
        description: 'Investe $8B para dominar toda a cadeia de valor de ponta a ponta.',
        effects: {
          treasuryDelta: -8,
          gdpGrowthDelta: 0.9,
          stabilityDelta: 6,
          factionDelta: { military: 16, workers: 14, oligarchs: -8 },
          newsHeadline: 'Criação de estatal de terras raras promete transformar o país em superpotência industrial.',
        },
      },
      {
        id: 'CHOICE_RE_AUCTION_LICENSES',
        text: 'Leiloar concessões de lavra para consórcios globais em troca de royalties antecipados',
        description: 'Arrecada $16B à vista nos cofres do Tesouro Nacional.',
        effects: {
          treasuryDelta: 16,
          gdpGrowthDelta: 0.5,
          factionDelta: { oligarchs: 22, youth: -6 },
          newsHeadline: 'Mega-leilão de terras raras arrecada $16 bilhões para o Tesouro Nacional.',
        },
      },
    ],
  },

  {
    id: 'EVT_DEEP_SEA_MINING_DISPUTE',
    title: 'Guerra Submarina por Nódulos Polimetálicos no Pacífico',
    category: 'Economia',
    urgency: 'Alta',
    description: 'Navios de prospecção em águas internacionais descobrem depósitos colossais de níquel, cobalto e cobre no fundo oceânico.',
    lore: 'A disputa de jurisdição na Autoridade Internacional dos Fundos Marinhos (ISA) leva embarcações de potências rivais a manobras hostis de abalroamento.',
    involvedCountryIds: ['USA', 'CHN', 'JPN', 'FRA', 'AUS'],
    choices: [
      {
        id: 'CHOICE_SEABED_ESCORT_PATROL',
        text: 'Desdobrar fragatas para garantir a área de extração e defender mineradoras nacionais',
        description: 'Afirma controle territorial marítimo com poder naval de superfície.',
        effects: {
          treasuryDelta: -5,
          defconDelta: -1,
          relationsDelta: { CHN: -12, USA: 6 },
          factionDelta: { military: 16, oligarchs: 18 },
          newsHeadline: 'Marinha envia escoltas para blindar operações de mineração no leito oceânico profundo.',
        },
      },
      {
        id: 'CHOICE_SEABED_ECO_MORATORIUM',
        text: 'Propor moratória de 10 anos para proteção dos ecossistemas abissais',
        description: 'Conquista liderança ambiental e prestígio diplomático multilateral.',
        effects: {
          stabilityDelta: 4,
          relationsDelta: { FRA: 12, DEU: 10, CAN: 8 },
          factionDelta: { youth: 18, bureaucracy: 10, oligarchs: -14 },
          newsHeadline: 'Proposta de moratória à mineração marinha ganha apoio majoritário em conferência da ONU.',
        },
      },
    ],
  },

  // ==========================================
  // 3. AGRICULTURA, ALIMENTOS E ÁGUA
  // ==========================================
  {
    id: 'EVT_GLOBAL_FERTILIZER_CHOKE',
    title: 'Crise de Fertilizantes: Restrições na Exportação de Potássio e Fosfatos',
    category: 'Agricultura',
    urgency: 'Alta',
    description: 'Tensões no Leste Europeu suspendem exportações de potássio e ureia, disparando custos da safra agrícola global.',
    lore: 'Produtores rurais alertam para risco de quebra na próxima colheita caso não haja suprimento de insumos.',
    choices: [
      {
        id: 'CHOICE_FERT_DOMESTIC_SYNTHESIS',
        text: 'Financiar expansão imediata de fábricas nacionais de fertilizantes nitrogenados',
        description: 'Investe $5B para produzir insumos localmente e reduzir dependência externa.',
        effects: {
          treasuryDelta: -5,
          gdpGrowthDelta: 0.4,
          stabilityDelta: 6,
          factionDelta: { oligarchs: 18, workers: 12 },
          newsHeadline: 'Complexo químico nacional de fertilizantes é inaugurado para garantir safra recorde.',
        },
      },
      {
        id: 'CHOICE_FERT_SPECIAL_IMPORT_DEAL',
        text: 'Firmar acordo bilateral direto e com pagamento em moeda local para garantir entregas',
        description: 'Garante o fornecimento da safra sem sobrecustos inflacionários.',
        effects: {
          treasuryDelta: -2,
          inflationDelta: -0.6,
          factionDelta: { oligarchs: 14, workers: 8 },
          newsHeadline: 'Navios com carregamentos especiais de potássio atracam nos portos nacionais.',
        },
      },
    ],
  },

  {
    id: 'EVT_GRAIN_EXPORT_EMBARGO',
    title: 'Embargo de Grãos no Mar Negro & Choque no Pão Global',
    category: 'Agricultura',
    urgency: 'Crítica',
    description: 'Grandes produtores do Mar Negro e América do Norte suspendem exportações de trigo e soja devido a estiagens severas.',
    lore: 'O índice de preços de alimentos da FAO sobe 45% em um único trimestre, desencadeando tumultos e saques a mercados em dezenas de países importadores.',
    involvedCountryIds: ['RUS', 'UKR', 'EGY', 'BRA', 'USA'],
    choices: [
      {
        id: 'CHOICE_GRAIN_EXPORT_BAN_DOMESTIC',
        text: 'Proibir exportações de grãos nacionais e impor teto de preços na cesta básica',
        description: 'Garante que os cidadãos tenham comida a preços populares, prejudicando o faturamento do agronegócio exportador.',
        effects: {
          inflationDelta: -2.0,
          approvalDelta: 12,
          stabilityDelta: 6,
          factionDelta: { workers: 22, youth: 10, oligarchs: -25 },
          newsHeadline: 'Decreto proíbe exportação de alimentos para priorizar o abastecimento das famílias.',
        },
      },
      {
        id: 'CHOICE_GRAIN_RECORD_EXPORT',
        text: 'Manter exportações livres para capitalizar sobre os preços recordes em dólares',
        description: 'Gera influxo maciço de divisas para os exportadores, ao custo de inflação de alimentos interna.',
        effects: {
          treasuryDelta: 8,
          gdpGrowthDelta: 0.8,
          inflationDelta: 3.5,
          approvalDelta: -10,
          stabilityDelta: -8,
          factionDelta: { oligarchs: 26, workers: -18 },
          newsHeadline: 'Agronegócio bate recorde histórico de faturamento com vendas de grãos no mercado spot mundial.',
        },
      },
    ],
  },

  {
    id: 'EVT_TRANSBOUNDARY_DAM_WATER_WAR',
    title: 'Crise Hídrica Transfronteiriça: Disputa por Mega-Barragens',
    category: 'Agricultura',
    urgency: 'Alta',
    description: 'O enchimento acelerado de uma mega-represa hidrelétrica corta 35% da vazão hídrica rio abaixo, secando canais de irrigação e usinas vizinhas.',
    lore: 'Nações rio abaixo acusam o país vizinho de terrorismo hídrico e mobilizam tropas e blindados nas proximidades da bacia hidrográfica.',
    involvedCountryIds: ['EGY', 'ETH', 'IND', 'PAK', 'CHN'],
    choices: [
      {
        id: 'CHOICE_WATER_MEDIATE_PLEDGE',
        text: 'Propor pacto de compartilhamento hidrelétrico com compensações tarifárias mútuas',
        description: 'Estabelece comitê técnico conjunto de vazão mínima garantida.',
        effects: {
          stabilityDelta: 6,
          relationsDelta: { EGY: 12, ETH: 12, IND: 8, PAK: 8 },
          factionDelta: { bureaucracy: 14, workers: 8 },
          newsHeadline: 'Tratado de Águas e Energia Compartilhada sela pacto de paz na bacia fluvial.',
        },
      },
      {
        id: 'CHOICE_WATER_DESALINATION_CRASH',
        text: 'Investir $10B em usinas de dessalinização por energia solar para garantir independência hídrica',
        description: 'Resolve o déficit estrutural de água sem depender de tratados com vizinhos.',
        effects: {
          treasuryDelta: -10,
          gdpGrowthDelta: 0.5,
          stabilityDelta: 8,
          factionDelta: { youth: 12, workers: 14, oligarchs: 10 },
          newsHeadline: 'Megausinas solares de dessalinização entram em operação para garantir segurança hídrica permanente.',
        },
      },
    ],
  },

  // ==========================================
  // 4. ECONOMIA, DÍVIDA, MOEDA E BANCOS
  // ==========================================
  {
    id: 'EVT_GLOBAL_BANKING_PANIC',
    title: 'Crise de Liquidez Bancária em Wall Street e Frankfurt',
    category: 'Economia',
    urgency: 'Crítica',
    description: 'Dois megabancos internacionais entram em intervenção após desvalorização de bônus soberanos.',
    lore: 'O medo de contágio sistêmico derruba as bolsas em 8% e trava o crédito interbancário mundial.',
    choices: [
      {
        id: 'CHOICE_BANKING_STIMULUS',
        text: 'Injetar liquidez de emergência nos bancos domésticos e garantir todos os depósitos',
        description: 'Garante a estabilidade financeira total ao custo de expansão da dívida pública.',
        effects: {
          treasuryDelta: -10,
          stabilityDelta: 8,
          inflationDelta: 0.8,
          factionDelta: { oligarchs: 24, workers: -6 },
          newsHeadline: 'Banco Central abre linha emergencial de liquidez e blinda sistema financeiro.',
        },
      },
      {
        id: 'CHOICE_BANKING_CAPITAL_CONTROLS',
        text: 'Impor controles cambiais e fiscalização rigorosa sobre remessas ao exterior',
        description: 'Evita a fuga de dólares e protege as reservas do Tesouro.',
        effects: {
          stabilityDelta: 4,
          gdpGrowthDelta: -0.4,
          factionDelta: { workers: 10, oligarchs: -22 },
          newsHeadline: 'Medidas cautelares de controle cambial impedem fuga de divisas em meio ao pânico global.',
        },
      },
    ],
  },

  {
    id: 'EVT_BRICS_RESERVE_CURRENCY_SUMMIT',
    title: 'Cúpula Extraordinária do BRICS+: Sistema de Pagamentos em Moedas Locais',
    category: 'Economia',
    urgency: 'Alta',
    description: 'Bloco de economias emergentes oficializa plataforma de compensação em moeda alternativa ao dólar americano.',
    lore: 'O movimento acelera a desdolarização do comércio de petróleo e commodities, atraindo alertas de Washington.',
    involvedCountryIds: ['BRA', 'RUS', 'IND', 'CHN', 'ZAF', 'SAU', 'ARE', 'USA'],
    choices: [
      {
        id: 'CHOICE_BRICS_PAY_JOIN',
        text: 'Aderir integralmente ao sistema BRICS Pay para liquidação de comércio exterior',
        description: 'Reduz a dependência das reservas em dólar e estreita laços com o bloco euroasiático.',
        effects: {
          relationsDelta: { CHN: 14, RUS: 12, IND: 10, USA: -18 },
          stabilityDelta: 4,
          factionDelta: { oligarchs: 14, workers: 8 },
          newsHeadline: 'Governo formaliza liquidação de exportações agrícolas e de petróleo pelo sistema BRICS Pay.',
        },
      },
      {
        id: 'CHOICE_BRICS_PAY_PRAGMATIC',
        text: 'Manter sistema multimodal (dólar e moedas locais) sem compromisso exclusivo',
        description: 'Preserva pontes com o Ocidente e flexibilidade de comércio.',
        effects: {
          stabilityDelta: 2,
          relationsDelta: { USA: 4, CHN: 4 },
          factionDelta: { oligarchs: 8, bureaucracy: 6 },
          newsHeadline: 'Chancelaria adota postura pragmática e mantém pagamentos em cesta diversificada de moedas.',
        },
      },
    ],
  },

  {
    id: 'EVT_CURRENCY_SPECULATIVE_ATTACK',
    title: 'Ataque Especulativo em Massa Contra a Moeda Nacional',
    category: 'Economia',
    urgency: 'Crítica',
    description: 'Fundos hedge globais montam posições vendidas de bilhões de dólares contra sua divisa, forçando desvalorização de 18% em dias.',
    lore: 'Importadores correm para comprar dólares, ameaçando secar a liquidez cambial e elevar os custos de produtos essenciais.',
    choices: [
      {
        id: 'CHOICE_CURRENCY_BURN_RESERVES',
        text: 'Queimar $15B de reservas cambiais em leilões à vista para esmagar os especuladores',
        description: 'Estabiliza a taxa de câmbio imediatamente, consumindo reservas de divisas do Tesouro.',
        effects: {
          treasuryDelta: -15,
          stabilityDelta: 6,
          approvalDelta: 4,
          factionDelta: { oligarchs: 14, workers: 10 },
          newsHeadline: 'Banco Central entra pesado no mercado de câmbio e trava ataque especulativo contra a moeda.',
        },
      },
      {
        id: 'CHOICE_CURRENCY_EMERGENCY_RATE_HIKE',
        text: 'Elevar a taxa de juros básica em +400 pontos-base para atrair capital estrangeiro',
        description: 'Atrai capitais de volta ao país, mas encarece o crédito e desacelera o crescimento do PIB.',
        effects: {
          inflationDelta: -1.0,
          gdpGrowthDelta: -0.7,
          stabilityDelta: -2,
          factionDelta: { oligarchs: 18, workers: -14 },
          newsHeadline: 'Banco Central promove alta emergencial de juros para atrair dólares e conter desvalorização.',
        },
      },
      {
        id: 'CHOICE_CURRENCY_TAX_OUTFLOW',
        text: 'Criar imposto emergencial sobre saída de capitais voláteis (IOF/Tobin Tax)',
        description: 'Trava a sangria financeira penalizando os especuladores de curto prazo.',
        effects: {
          treasuryDelta: 4,
          stabilityDelta: 2,
          factionDelta: { workers: 14, youth: 10, oligarchs: -20 },
          newsHeadline: 'Taxação de capitais especulativos fecha portas para saída de dólares e estabiliza mercado.',
        },
      },
    ],
  },

  {
    id: 'EVT_SOVEREIGN_DEBT_DEFAULT_CONTAGION',
    title: 'Contágio de Dívida Soberana nos Mercados Emergentes',
    category: 'Economia',
    urgency: 'Crítica',
    description: 'Após moratória em nação vizinha, agências internacionais rebaixam ratings e o spread da dívida externa dispara para 800 pontos.',
    lore: 'O Tesouro enfrenta dificuldades para rolar títulos públicos que vencem no próximo trimestre, arriscando crise de solvência fiscal.',
    choices: [
      {
        id: 'CHOICE_DEBT_AUSTERITY_PACKAGE',
        text: 'Aprovar teto de gastos rígido e reforma fiscal de austeridade para recuperar o rating',
        description: 'Restaura a confiança dos credores internacionais ao custo de corte em programas sociais e infraestrutura.',
        effects: {
          publicDebtDelta: -15,
          approvalDelta: -12,
          stabilityDelta: -8,
          gdpGrowthDelta: -0.5,
          factionDelta: { oligarchs: 22, workers: -20, youth: -15 },
          newsHeadline: 'Pacote de ajuste fiscal severo é aprovado para conter escalada dos juros da dívida pública.',
        },
      },
      {
        id: 'CHOICE_DEBT_BUYBACK_DISCOUNT',
        text: 'Recomprar títulos da dívida no mercado secundário com 40% de deságio usando fundos soberanos',
        description: 'Abate expressivo no montante total da dívida pública aproveitando o pânico dos investidores.',
        effects: {
          treasuryDelta: -8,
          publicDebtDelta: -30,
          stabilityDelta: 6,
          factionDelta: { oligarchs: 14, bureaucracy: 14 },
          newsHeadline: 'Operação financeira arrojada recompra títulos soberanos depreciados e economiza bilhões.',
        },
      },
    ],
  },

  {
    id: 'EVT_HYPERINFLATION_SPIRAL_ALARM',
    title: 'Espiral Inflacionária & Pressão por Indexação Salarial',
    category: 'Economia',
    urgency: 'Crítica',
    description: 'A inflação mensal acumulada atinge patamares perigosos e os sindicatos exigem reajustes salariais automáticos a cada 30 dias.',
    lore: 'A indexação geral ameaça criar inércia inflacionária descontrolada, corroendo o poder de compra e desorganizando as empresas.',
    choices: [
      {
        id: 'CHOICE_INFLATION_STABILIZATION_PLAN',
        text: 'Lançar Plano de Estabilização com âncora cambial e desindexação total da economia',
        description: 'Quebra a espiral inflacionária com disciplina monetária rigorosa.',
        effects: {
          inflationDelta: -4.5,
          treasuryDelta: -6,
          stabilityDelta: 8,
          approvalDelta: 6,
          factionDelta: { workers: 12, oligarchs: 14 },
          newsHeadline: 'Novo plano de estabilização monetária entra em vigor para extinguir a inflação inercial.',
        },
      },
      {
        id: 'CHOICE_INFLATION_FULL_INDEXATION',
        text: 'Conceder indexação salarial integral para proteger o poder de compra dos trabalhadores',
        description: 'Agrada os sindicatos a curto prazo, mas corre o risco de perpetuar a alta contínua dos preços.',
        effects: {
          approvalDelta: 8,
          inflationDelta: 3.0,
          stabilityDelta: -4,
          factionDelta: { workers: 20, oligarchs: -16 },
          newsHeadline: 'Governo sanciona reajuste automático de salários pela inflação em meio a protestos patronais.',
        },
      },
    ],
  },

  // ==========================================
  // 5. ESPIONAGEM, CIBERGUERRA E TECNOLOGIA
  // ==========================================
  {
    id: 'EVT_MAJOR_CYBERATTACK_GRID',
    title: 'Ataque Cibernético Massivo à Rede Elétrica Nacional',
    category: 'Espionagem',
    urgency: 'Crítica',
    description: 'Blackout atinge capitais e sistemas bancários após invasão por grupo hacker patrocinado por estado rival.',
    lore: 'Agências de inteligência apontam que o malware continha assinaturas militares avançadas com intuito de paralisar a logística nacional.',
    choices: [
      {
        id: 'CHOICE_CYBER_RETALIATE',
        text: 'Lançar contra-ataque cibernético destrutivo contra alvos do país suspeito',
        description: 'Demonstra capacidade de retaliação e dissuasão militar ofensiva.',
        effects: {
          defconDelta: -1,
          readinessDelta: 10,
          stabilityDelta: 4,
          factionDelta: { military: 20, conservatives: 12, youth: -4 },
          newsHeadline: 'Comando de Ciberguerra neutraliza servidores estrangeiros em contra-ataque relâmpago.',
        },
      },
      {
        id: 'CHOICE_CYBER_FORTIFY',
        text: 'Fortalecer a infraestrutura crítica e criar auditoria nacional de ciberdefesa',
        description: 'Investe $8B em isolamento de redes governamentais e criptografia quântica.',
        effects: {
          treasuryDelta: -8,
          stabilityDelta: 8,
          factionDelta: { military: 10, bureaucracy: 14, youth: 8 },
          newsHeadline: 'Governo decreta blindagem cibernética de usinas e do sistema bancário.',
        },
      },
      {
        id: 'CHOICE_CYBER_DIPLOMATIC',
        text: 'Apresentar provas na ONU e exigir sanções internacionais multilaterais',
        description: 'Busca consenso diplomático sem escalar para represálias cibernéticas imediatas.',
        effects: {
          stabilityDelta: 2,
          relationsDelta: { USA: 6, GBR: 6, FRA: 6 },
          factionDelta: { bureaucracy: 12, military: -8 },
          newsHeadline: 'Dossiê sobre invasão de hackers é entregue ao Conselho de Segurança da ONU.',
        },
      },
    ],
  },

  {
    id: 'EVT_SUBSEA_INTERNET_CABLE_SABOTAGE',
    title: 'Ruptura Suspeita de Cabos Submarinos Transatlânticos',
    category: 'Espionagem',
    urgency: 'Crítica',
    description: 'Cortes intencionais em cabos de fibra óptica reduzem a velocidade da internet internacional e paralisam transações da bolsa.',
    lore: 'Especialistas militares suspeitam de submarinos de espionagem operando em águas internacionais profundas.',
    choices: [
      {
        id: 'CHOICE_CABLE_PATROL_EXPAND',
        text: 'Desdobrar submarinos de patrulha para proteger a infraestrutura submarina soberana',
        description: 'Eleva a vigilância naval nas águas territoriais e zona econômica exclusiva.',
        effects: {
          defconDelta: -1,
          stabilityDelta: 4,
          factionDelta: { military: 16, oligarchs: 8 },
          newsHeadline: 'Marinha inicia operação de patrulhamento e reparo de cabos submarinos estratégicos.',
        },
      },
      {
        id: 'CHOICE_CABLE_SATELLITE_BACKUP',
        text: 'Contratar constelações de internet via satélite como redundância estratégica',
        description: 'Garante continuidade dos serviços civis e bancários.',
        effects: {
          treasuryDelta: -3,
          stabilityDelta: 6,
          factionDelta: { bureaucracy: 12, youth: 8 },
          newsHeadline: 'Rede governamental ativa conexão redundante via satélites de órbita baixa.',
        },
      },
    ],
  },

  {
    id: 'EVT_QUANTUM_COMPUTING_ENCRYPTION_BREACH',
    title: 'Disrupção Quântica: Quebra de Algoritmos Criptográficos RSA',
    category: 'Tecnologia',
    urgency: 'Crítica',
    description: 'Laboratório de supercomputação quântica anuncia a capacidade de descriptografar comunicações protegidas.',
    lore: 'Segredos militares, chaves bancárias e canais diplomáticos de todas as nações ficam subitamente expostos.',
    choices: [
      {
        id: 'CHOICE_QUANTUM_POST_MIGRATE',
        text: 'Migrar redes governamentais e de defesa para criptografia pós-quântica em regime de urgência',
        description: 'Investe $6B para blindar as comunicações das Forças Armadas e do Palácio Presidencial.',
        effects: {
          treasuryDelta: -6,
          stabilityDelta: 6,
          factionDelta: { military: 18, bureaucracy: 14 },
          newsHeadline: 'Decreto presidencial ordena migração imediata de todos os sistemas para criptografia quântica.',
        },
      },
      {
        id: 'CHOICE_QUANTUM_NATIONAL_PROGRAM',
        text: 'Lançar programa nacional de computação quântica soberana para competir na vanguarda',
        description: 'Cria laboratório nacional de ponta e atrai os melhores cientistas e pesquisadores.',
        effects: {
          treasuryDelta: -9,
          gdpGrowthDelta: 0.8,
          factionDelta: { youth: 22, oligarchs: 12 },
          newsHeadline: 'Plano Quântico Nacional promete desenvolver primeiro supercomputador soberano.',
        },
      },
    ],
  },

  {
    id: 'EVT_AGI_SUPERINTELLIGENCE_BREAKTHROUGH',
    title: 'Salto Tecnológico: Inteligência Artificial Geral Autônoma (AGI)',
    category: 'Tecnologia',
    urgency: 'Crítica',
    description: 'Cientistas e engenheiros nacionais anunciam o primeiro sistema de IA com raciocínio autônomo e autorreplicação de código.',
    lore: 'O avanço promete multiplicar a produtividade do país por cinco vezes, mas provoca pânico sobre automação em massa de empregos intelectuais.',
    choices: [
      {
        id: 'CHOICE_AGI_NATIONAL_SECURITY',
        text: 'Estatizar e classificar o projeto sob a autoridade de Segurança Nacional e Defesa',
        description: 'Usa a superinteligência para planejamento militar, ciberdefesa e hegemonia científica.',
        effects: {
          treasuryDelta: -10,
          defconDelta: -1,
          readinessDelta: 15,
          stabilityDelta: 4,
          factionDelta: { military: 24, bureaucracy: 16, youth: -8 },
          newsHeadline: 'Projeto de IA Soberana é transferido para controle exclusivo do Conselho de Defesa.',
        },
      },
      {
        id: 'CHOICE_AGI_COMMERCIAL_OPEN',
        text: 'Liberar a tecnologia para o mercado privado com incentivos fiscais e créditos de inovação',
        description: 'Desencadeia boom econômico sem precedentes e atrai bilhões em capitais de risco.',
        effects: {
          gdpGrowthDelta: 2.0,
          treasuryDelta: 8,
          approvalDelta: -4,
          factionDelta: { oligarchs: 28, youth: 14, workers: -15 },
          newsHeadline: 'Boom da IA Geral atrai trilhões em investimentos e transforma o país no centro tecnológico global.',
        },
      },
    ],
  },

  {
    id: 'EVT_NEURAL_INTERFACE_SECURITY_LEAK',
    title: 'Vazamento de Biometria Neural & Espionagem Cognitiva',
    category: 'Espionagem',
    urgency: 'Alta',
    description: 'Falha de segurança em interfaces cérebro-computador comerciais expõe registros neurológicos e pensamentos de milhões de cidadãos e autoridades.',
    lore: 'Agências de espionagem internacionais utilizaram a brecha para mapear vulnerabilidades psicológicas de diplomatas e líderes mundiais.',
    choices: [
      {
        id: 'CHOICE_NEURAL_BAN_REGULATE',
        text: 'Banir implantes neurais comerciais e instituir Carta Soberana de Direitos Cognitivos',
        description: 'Protege a privacidade mental dos cidadãos com multas pesadas a empresas de tecnologia.',
        effects: {
          stabilityDelta: 6,
          approvalDelta: 8,
          factionDelta: { youth: 18, bureaucracy: 12, oligarchs: -14 },
          newsHeadline: 'Lei de Neurodireitos é promulgada para proibir espionagem e coleta de dados cerebrais.',
        },
      },
      {
        id: 'CHOICE_NEURAL_OFFENSIVE_INTEL',
        text: 'Aproveitar a brecha para conduzir operações secretas de inteligência contra governos rivais',
        description: 'Garante acesso a informações confidenciais de gabinete de países competidores.',
        effects: {
          treasuryDelta: -3,
          stabilityDelta: 2,
          factionDelta: { military: 18, bureaucracy: 10 },
          newsHeadline: 'Serviço Secreto expande operações digitais avançadas no exterior.',
        },
      },
    ],
  },

  {
    id: 'EVT_MASSIVE_DIPLOMATIC_CABLES_LEAK',
    title: 'Vazamento Global de Telegramas Diplomáticos Secretos',
    category: 'Espionagem',
    urgency: 'Alta',
    description: 'Portal de vazamentos publica 75.000 despachos confidenciais de sua chancelaria contendo avaliações brutais sobre líderes estrangeiros.',
    lore: 'Embaixadores são convocados para explicações em Washington, Pequim, Berlim e capitais vizinhas em meio a constrangimento global.',
    choices: [
      {
        id: 'CHOICE_LEAK_APOLOGIZE_TRANSPARENCY',
        text: 'Demitir ministros citados, pedir desculpas formais e reforçar canais transparentes',
        description: 'Estanca a crise diplomática assumindo responsabilidade política imediata.',
        effects: {
          stabilityDelta: 4,
          approvalDelta: -4,
          relationsDelta: { USA: 6, CHN: 6, FRA: 6, DEU: 6 },
          factionDelta: { bureaucracy: -12, youth: 14 },
          newsHeadline: 'Presidente pede desculpas internacionais e substitui cúpula da chancelaria após vazamento.',
        },
      },
      {
        id: 'CHOICE_LEAK_EXPEL_SPIES',
        text: 'Acusar governos estrangeiros de grampo ilegal e expulsar diplomatas suspeitos',
        description: 'Adota postura soberanista dura que mobiliza a base patriótica interna.',
        effects: {
          defconDelta: -1,
          approvalDelta: 10,
          stabilityDelta: 2,
          relationsDelta: { USA: -12, GBR: -10 },
          factionDelta: { military: 16, conservatives: 18, oligarchs: -8 },
          newsHeadline: 'Governo expulsa diplomatas acusados de operar rede clandestina de escutas e espionagem.',
        },
      },
    ],
  },

  // ==========================================
  // 6. SAÚDE PÚBLICA, PANDEMIAS E BIOTECNOLOGIA
  // ==========================================
  {
    id: 'EVT_GLOBAL_PANDEMIC_OUTBREAK',
    title: 'Surtos Epidêmicos: Emergência Sanitária Global de Nova Cepa Viral',
    category: 'Sociedade',
    urgency: 'Crítica',
    description: 'Vírus respiratório com período de incubação silencioso se espalha pelos principais aeroportos e atinge todas as capitais.',
    lore: 'Hospitais registram 90% de ocupação de leitos de UTI. A OMS declara Emergência de Saúde Pública de Importância Internacional.',
    choices: [
      {
        id: 'CHOICE_PANDEMIC_LOCKDOWN_CRASH',
        text: 'Decretar quarentena nacional estrita, fechar fronteiras e mobilizar hospitais de campanha',
        description: 'Salva centenas de milhares de vidas sacrificando temporariamente o crescimento econômico.',
        effects: {
          treasuryDelta: -12,
          gdpGrowthDelta: -1.8,
          stabilityDelta: 6,
          approvalDelta: 4,
          factionDelta: { workers: 12, youth: 8, oligarchs: -22 },
          newsHeadline: 'Quarentena nacional é decretada e exército monta rede hospitalar de emergência.',
        },
      },
      {
        id: 'CHOICE_PANDEMIC_KEEP_OPEN_VACCINE',
        text: 'Manter a economia aberta e investir $15B no desenvolvimento acelerado de vacinas e antivirais',
        description: 'Preserva a atividade industrial e comercial, mas pressiona o sistema hospitalar ao limite.',
        effects: {
          treasuryDelta: -15,
          gdpGrowthDelta: 0.2,
          approvalDelta: -8,
          stabilityDelta: -6,
          factionDelta: { oligarchs: 20, workers: -14 },
          newsHeadline: 'Governo aposta em produção recorde de vacinas mantendo comércio e indústrias em operação.',
        },
      },
      {
        id: 'CHOICE_PANDEMIC_DIGITAL_PASSPORT',
        text: 'Implementar passaportes imunológicos digitais e rastreamento epidemiológico por inteligência artificial',
        description: 'Equilíbrio eficiente entre controle de contágio e continuidade dos serviços.',
        effects: {
          treasuryDelta: -6,
          gdpGrowthDelta: -0.4,
          stabilityDelta: 4,
          factionDelta: { bureaucracy: 14, youth: 10, conservatives: -10 },
          newsHeadline: 'Sistema digital de vigilância epidemiológica permite reabertura segura da economia.',
        },
      },
    ],
  },

  {
    id: 'EVT_ANTIBIOTIC_RESISTANCE_EMERGENCY',
    title: 'Alerta Biológico: Superbactéria Resistente a Antimicrobianos',
    category: 'Tecnologia',
    urgency: 'Alta',
    description: 'Nova cepa bacteriana resistente a todos os antibióticos de última linha contamina UTIs e frigoríficos industriais.',
    lore: 'Médicos alertam que cirurgias de rotina correm risco de se tornarem fatais caso novos tratamentos não sejam desenvolvidos imediatamente.',
    choices: [
      {
        id: 'CHOICE_BIO_PHAGE_CRASH_PROGRAM',
        text: 'Financiar polo nacional de terapia com bacteriófagos e antibióticos sintéticos por IA',
        description: 'Investe $8B em biotecnologia de vanguarda e atrai os melhores biólogos moleculares do mundo.',
        effects: {
          treasuryDelta: -8,
          gdpGrowthDelta: 0.5,
          stabilityDelta: 6,
          factionDelta: { youth: 16, bureaucracy: 12, workers: 8 },
          newsHeadline: 'Polo Biotecnológico Nacional desenvolve primeiras terapias com fagos contra superbactérias.',
        },
      },
      {
        id: 'CHOICE_BIO_STRICT_RATIONING',
        text: 'Impor controle militar sobre medicamentos e banir uso de antibióticos na agropecuária',
        description: 'Contém a proliferação bacteriana ao custo de redução na produtividade do setor de carnes.',
        effects: {
          inflationDelta: 0.8,
          stabilityDelta: 4,
          factionDelta: { workers: 6, oligarchs: -16 },
          newsHeadline: 'Proibição rigorosa de antibióticos em criações de gado é decretada para salvar hospitais.',
        },
      },
    ],
  },

  // ==========================================
  // 7. DESASTRES NATURAIS E EXTREMOS PLANETÁRIOS
  // ==========================================
  {
    id: 'EVT_PACIFIC_MEGATHRUST_EARTHQUAKE',
    title: 'Catástrofe Sísmica: Megaterremoto de Magnitude 8.9 e Tsunami',
    category: 'Sociedade',
    urgency: 'Crítica',
    description: 'Forte abalo sísmico na falha oceânica destrói portos, refinarias costeiras e redes de transporte essenciais.',
    lore: 'Ondas gigantes de 15 metros inundam complexos industriais e deixam centenas de milhares de desabrigados.',
    choices: [
      {
        id: 'CHOICE_EARTHQUAKE_RECONSTRUCTION_FUND',
        text: 'Aprovar Fundo Especial de Reconstrução de $18B e auxílio financeiro emergencial às famílias',
        description: 'Reconstrói a infraestrutura portuária e habitacional com velocidade máxima.',
        effects: {
          treasuryDelta: -18,
          gdpGrowthDelta: 0.8,
          approvalDelta: 14,
          stabilityDelta: 8,
          factionDelta: { workers: 22, oligarchs: 16 },
          newsHeadline: 'Plano de Reconstrução Nacional mobiliza bilhões para reerguer cidades e portos atingidos.',
        },
      },
      {
        id: 'CHOICE_EARTHQUAKE_INTERNATIONAL_AID',
        text: 'Solicitar pacote humanitário e brigadas de engenharia de parceiros internacionais e ONU',
        description: 'Alivia o custo para o Tesouro Nacional recebendo suporte externo.',
        effects: {
          treasuryDelta: -5,
          stabilityDelta: 4,
          relationsDelta: { USA: 8, JPN: 10, FRA: 8 },
          factionDelta: { youth: 10, bureaucracy: 12 },
          newsHeadline: 'Brigadas humanitárias internacionais desembarcam para apoiar socorro a vítimas do terremoto.',
        },
      },
    ],
  },

  {
    id: 'EVT_SUPER_VOLCANO_ASH_CLOUD',
    title: 'Inverno Vulcânico: Megaplumagem de Cinzas na Estratosfera',
    category: 'Agricultura',
    urgency: 'Crítica',
    description: 'Erupção colossal lança milhões de toneladas de dióxido de enxofre na atmosfera, bloqueando a luz solar por meses.',
    lore: 'As temperaturas médias globais caem 2°C, gerando geadas fora de época e dizimando safras inteiras de cereais no mundo todo.',
    choices: [
      {
        id: 'CHOICE_VOLCANO_NATIONALIZE_SILOS',
        text: 'Nacionalizar todos os silos de grãos e decretar racionamento calórico de emergência',
        description: 'Evita a fome em massa garantindo distribuição uniforme de alimentos.',
        effects: {
          stabilityDelta: 4,
          approvalDelta: -4,
          factionDelta: { workers: 14, oligarchs: -20 },
          newsHeadline: 'Controle estatal de alimentos é ativado para garantir suprimento durante inverno vulcânico.',
        },
      },
      {
        id: 'CHOICE_VOLCANO_VERTICAL_FARMS',
        text: 'Financiar conversão emergencial de galpões urbanos em fazendas verticais com iluminação LED',
        description: 'Investe $10B em agricultura indoor para produzir alimentos independentemente do clima.',
        effects: {
          treasuryDelta: -10,
          gdpGrowthDelta: 0.6,
          stabilityDelta: 8,
          factionDelta: { youth: 16, oligarchs: 12, workers: 10 },
          newsHeadline: 'Rede maciça de fazendas verticais indoor garante fornecimento de verduras e grãos nas cidades.',
        },
      },
    ],
  },

  {
    id: 'EVT_CONTINENTAL_MEGA_HEATWAVE',
    title: 'Domo de Calor Extremo: 48°C e Colapso da Rede Elétrica',
    category: 'Energia',
    urgency: 'Alta',
    description: 'Onda de calor sem precedentes sobrecarrega transformadores de energia pelo uso maciço de ar-condicionado e seca reservatórios de hidrelétricas.',
    lore: 'O estresse térmico afeta a produtividade laboral e provoca incêndios florestais nos arredores das principais metrópoles.',
    choices: [
      {
        id: 'CHOICE_HEATWAVE_GRID_RELIEF',
        text: 'Subsidiar energia residencial, abrir abrigos climatizados e pausar indústrias pesadas',
        description: 'Protege a saúde da população mais vulnerável ao custo de desaceleração produtiva.',
        effects: {
          treasuryDelta: -4,
          gdpGrowthDelta: -0.3,
          approvalDelta: 8,
          stabilityDelta: 4,
          factionDelta: { workers: 16, youth: 10, oligarchs: -10 },
          newsHeadline: 'Centros urbanos abrem abrigos climatizados 24h e governo subsidia contas de luz na onda de calor.',
        },
      },
      {
        id: 'CHOICE_HEATWAVE_INFRA_UPGRADE',
        text: 'Acelerar conexão de usinas solares flutuantes e baterias de armazenamento em escala de rede',
        description: 'Investe $6B para transformar o pico solar da onda de calor em eletricidade abundante.',
        effects: {
          treasuryDelta: -6,
          gdpGrowthDelta: 0.4,
          stabilityDelta: 6,
          factionDelta: { youth: 18, oligarchs: 12 },
          newsHeadline: 'Mega-baterias e parques solares de emergência estabilizam o sistema elétrico durante calor extremo.',
        },
      },
    ],
  },

  {
    id: 'EVT_AMAZON_WILDFIRE_EMERGENCY',
    title: 'Crise Florestal e Ameaça de Sanções Verdes Internacionais',
    category: 'Sociedade',
    urgency: 'Alta',
    description: 'Seca prolongada associada a queimadas ilegais gera recorde de focos de incêndio florestal e pressão diplomática de potências importadoras.',
    lore: 'Líderes europeus e norte-americanos ameaçam embargar compras de carne, soja e minérios caso a devastação não seja estancada.',
    choices: [
      {
        id: 'CHOICE_AMAZON_MILITARY_OP',
        text: 'Desdobrar Forças Armadas para combate ao fogo e fechamento sumário de garimpos ilegais',
        description: 'Restaura a credibilidade ambiental internacional e protege a biodiversidade.',
        effects: {
          treasuryDelta: -4,
          relationsDelta: { FRA: 14, DEU: 14, GBR: 10, USA: 8 },
          stabilityDelta: 4,
          factionDelta: { military: 12, youth: 22, oligarchs: -14 },
          newsHeadline: 'Megaoperação militar e ambiental neutraliza desmatamento ilegal e apaga incêndios na selva.',
        },
      },
      {
        id: 'CHOICE_AMAZON_SOVEREIGNTY_DEFENSE',
        text: 'Rejeitar interferências externas e condicionar preservação a fundos internacionais bilionários',
        description: 'Afirma a soberania territorial e exige repasses de recursos dos países ricos.',
        effects: {
          treasuryDelta: 2,
          approvalDelta: 6,
          relationsDelta: { FRA: -15, DEU: -12, USA: -8 },
          factionDelta: { conservatives: 18, oligarchs: 16, youth: -18 },
          newsHeadline: 'Governo exige fundos compensatórios de potências desenvolvidas para financiar transição ecológica.',
        },
      },
    ],
  },

  // ==========================================
  // 8. TERRORISMO, INSURGÊNCIA E TURBULÊNCIA SOCIAL
  // ==========================================
  {
    id: 'EVT_DOMESTIC_TERRORISM_ATTACK',
    title: 'Ataque Terrorista Coordenado em Nós de Transporte Metropolitano',
    category: 'Crise Interna',
    urgency: 'Crítica',
    description: 'Explosões simultâneas em estações centrais de metrô e terminais aeroportuários deixam dezenas de mortos e centenas de feridos.',
    lore: 'Organização extremista reivindica autoria em manifesto online, prometendo novas ações contra sedes de governo e embaixadas.',
    choices: [
      {
        id: 'CHOICE_TERROR_MARTIAL_SECURITY',
        text: 'Decretar Lei Antiterrorismo emergencial com patrulhamento ostensivo das Forças Armadas',
        description: 'Restaura a ordem e a segurança pública com rigor policial absoluto.',
        effects: {
          stabilityDelta: 8,
          approvalDelta: 6,
          treasuryDelta: -3,
          factionDelta: { military: 22, conservatives: 16, youth: -10 },
          newsHeadline: 'Forças de segurança ocupam estações e desarticulam células extremistas em operação nacional.',
        },
      },
      {
        id: 'CHOICE_TERROR_INTEL_REFORM',
        text: 'Criar Centro Integrado de Contraterrorismo Cibernético e Policial sem suspender garantias civis',
        description: 'Foca em investigação profunda de fluxos financeiros e armas ilegais sem violar direitos individuais.',
        effects: {
          treasuryDelta: -5,
          stabilityDelta: 6,
          factionDelta: { bureaucracy: 16, youth: 12, military: 8 },
          newsHeadline: 'Centro de Inteligência Antirradicalização mapeia rede financeira clandestina de extremistas.',
        },
      },
    ],
  },

  {
    id: 'EVT_GENERAL_STRIKE_PARALYSIS',
    title: 'Greve Geral por Tempo Indeterminado & Bloqueio Logístico',
    category: 'Crise Interna',
    urgency: 'Alta',
    description: 'Centrais sindicais, caminhoneiros e petroleiros cruzam os braços e bloqueiam rodovias e portos contra reformas governamentais.',
    lore: 'Postos de combustíveis ficam sem gasolina, supermercados registram desabastecimento e indústrias param linhas de montagem.',
    choices: [
      {
        id: 'CHOICE_STRIKE_NEGOTIATE_PACT',
        text: 'Atender reivindicações salariais prioritárias e firmar Pacto Nacional pelo Trabalho',
        description: 'Desobstrui o país imediatamente ao custo de concessões orçamentárias.',
        effects: {
          treasuryDelta: -6,
          approvalDelta: 12,
          stabilityDelta: 8,
          factionDelta: { workers: 26, youth: 10, oligarchs: -16 },
          newsHeadline: 'Pacto histórico entre governo e trabalhadores encerra greve geral e garante reajustes salariais.',
        },
      },
      {
        id: 'CHOICE_STRIKE_CLEAR_HIGHWAYS',
        text: 'Autorizar tropa de choque e blindados para desobstruir refinarias e rotas de abastecimento',
        description: 'Garante o fluxo de mercadorias mantendo o rigor fiscal, mas gera revolta popular.',
        effects: {
          stabilityDelta: -4,
          approvalDelta: -10,
          gdpGrowthDelta: 0.2,
          factionDelta: { oligarchs: 18, military: 12, workers: -24 },
          newsHeadline: 'Forças de segurança liberam rodovias e refinarias para assegurar o abastecimento do país.',
        },
      },
    ],
  },

  {
    id: 'EVT_EXTREMIST_INSURGENCY_CELLS',
    title: 'Desarticulação de Milícias Paramilitares com Arsenal Bélico Pesado',
    category: 'Conflito',
    urgency: 'Alta',
    description: 'Operação de inteligência descobre bases secretas de treinamento paramilitar com mísseis antiaéreos portáteis (MANPADS) e explosivos C4.',
    lore: 'Documentos apreendidos revelam planos para derrubar torres de transmissão e sabotar gasodutos estratégicos.',
    choices: [
      {
        id: 'CHOICE_INSURGENCY_TOTAL_CRACKDOWN',
        text: 'Lançar ofensiva militar de varredura relâmpago e prender todos os financiadores',
        description: 'Elimina a ameaça na raiz confiscando patrimônio de empresários cúmplices.',
        effects: {
          treasuryDelta: 3,
          stabilityDelta: 8,
          readinessDelta: 8,
          factionDelta: { military: 18, bureaucracy: 12, conservatives: -10 },
          newsHeadline: 'Megaincursão das forças especiais desmantela centros de comando de milícias armadas.',
        },
      },
      {
        id: 'CHOICE_INSURGENCY_AMNESTY_SURRENDER',
        text: 'Oferecer programa de rendição voluntária e desarmamento em troca de penas reduzidas',
        description: 'Evita derramamento de sangue e recolhe armamento pesado das ruas.',
        effects: {
          stabilityDelta: 4,
          approvalDelta: 2,
          factionDelta: { youth: 10, bureaucracy: 10, military: -8 },
          newsHeadline: 'Programa de desarmamento recolhe toneladas de armamentos em troca de desmobilização.',
        },
      },
    ],
  },

  {
    id: 'EVT_NARCO_CARTEL_INSURGENCY',
    title: 'Ofensiva Armada de Narcocartéis Contra as Instituições',
    category: 'Crise Interna',
    urgency: 'Crítica',
    description: 'Cartéis transnacionais realizam ataques coordenados contra viaturas, fóruns de justiça e estações policiais após extradição de líderes.',
    lore: 'O crime organizado tenta impor toques de recolher em grandes cidades e intimidar magistrados.',
    choices: [
      {
        id: 'CHOICE_NARCO_TOTAL_WAR_STATE',
        text: 'Declarar Estado de Exceção e desdobrar tanques e forças de operações especiais',
        description: 'Aplica a força máxima do Estado para esmagar os redutos dos cartéis.',
        effects: {
          treasuryDelta: -5,
          stabilityDelta: 6,
          approvalDelta: 8,
          factionDelta: { military: 24, conservatives: 16, youth: -10 },
          newsHeadline: 'Forças Armadas entram em combate direto contra cartéis e recuperam controle dos territórios.',
        },
      },
      {
        id: 'CHOICE_NARCO_FINANCIAL_STRANGULATION',
        text: 'Asfixiar financeiramente as facções com bloqueio de contas e cooperação internacional (Interpol/FATF)',
        description: 'Confisca o capital de giro das organizações criminosas e quebra suas redes de lavagem de dinheiro.',
        effects: {
          treasuryDelta: 6,
          stabilityDelta: 8,
          relationsDelta: { USA: 10, EU: 10 },
          factionDelta: { bureaucracy: 18, workers: 8 },
          newsHeadline: 'Operação financeira global apreende bilhões em bens e ativos de chefões do crime organizado.',
        },
      },
    ],
  },

  // ==========================================
  // 9. MIGRAÇÃO, REFUGIADOS E FRONTEIRAS
  // ==========================================
  {
    id: 'EVT_MASS_CLIMATE_MIGRATION_WAVE',
    title: 'Crise de Refugiados Climáticos na Fronteira',
    category: 'Sociedade',
    urgency: 'Alta',
    description: 'Secas persistentes e inundações em países vizinhos provocam a chegada de 400.000 imigrantes.',
    lore: 'O parlamento debate entre fechar as fronteiras com forças armadas ou acolher os refugiados e integrá-los à força de trabalho.',
    choices: [
      {
        id: 'CHOICE_MIGRATION_INTEGRATE',
        text: 'Acolher e fornecer vistos de trabalho acelerados para suprir déficit de mão de obra',
        description: 'Estimula a economia a médio prazo ao custo de gastos sociais imediatos.',
        effects: {
          treasuryDelta: -5,
          gdpGrowthDelta: 0.4,
          stabilityDelta: -2,
          factionDelta: { youth: 16, workers: -12, conservatives: -18 },
          newsHeadline: 'Plano humanitário concede autorizações de trabalho para integrar imigrantes na indústria.',
        },
      },
      {
        id: 'CHOICE_MIGRATION_BORDER_FORCE',
        text: 'Mobilizar guardas e exército para fechar postos de fronteira e restringir entradas',
        description: 'Agrada grupos conservadores, mas gera críticas na Comissão de Direitos Humanos da ONU.',
        effects: {
          treasuryDelta: -2,
          stabilityDelta: 4,
          approvalDelta: 4,
          factionDelta: { conservatives: 20, military: 12, youth: -18 },
          newsHeadline: 'Forças de segurança reforçam barreiras de fronteira para conter fluxo migratório.',
        },
      },
    ],
  },

  {
    id: 'EVT_MEDITERRANEAN_MIGRANT_CRISIS',
    title: 'Emergência de Travessias e Resgate Marítimo de Refugiados',
    category: 'Sociedade',
    urgency: 'Alta',
    description: 'Crises e conflitos no Norte da África e Oriente Médio disparam o número de embarcações precárias tentando alcançar o litoral.',
    lore: 'Centros de triagem costeira ficam superlotados, provocando atritos entre governos regionais e autoridades centrais.',
    involvedCountryIds: ['ITA', 'GRC', 'ESP', 'TUR', 'FRA', 'DEU'],
    choices: [
      {
        id: 'CHOICE_MED_RESCUE_INTEGRATE',
        text: 'Lançar operação naval humanitária de acolhimento e distribuição com cotas entre cidades',
        description: 'Afirma compromisso com o direito humanitário internacional e assistência médica.',
        effects: {
          treasuryDelta: -4,
          stabilityDelta: 2,
          relationsDelta: { FRA: 8, DEU: 8 },
          factionDelta: { youth: 18, workers: -8, conservatives: -16 },
          newsHeadline: 'Operação naval humanitária salva milhares de náufragos e organiza centros de integração.',
        },
      },
      {
        id: 'CHOICE_MED_BLOCKADE_PATROL',
        text: 'Decretar bloqueio naval e financiar centros de retenção em portos de origem no exterior',
        description: 'Impede o desembarque de migrantes e terceiriza a contenção para países terceiros.',
        effects: {
          treasuryDelta: -3,
          stabilityDelta: 4,
          approvalDelta: 4,
          factionDelta: { conservatives: 22, military: 12, youth: -20 },
          newsHeadline: 'Bloqueio costeiro rigoroso intercepta embarcações e aperta fiscalização nos portos.',
        },
      },
    ],
  },

  {
    id: 'EVT_DARIEN_GAP_REFUGEE_BOTTLENECK',
    title: 'Gargalo Humanitário nos Corredores Migratórios Continentais',
    category: 'Sociedade',
    urgency: 'Alta',
    description: 'Mais de 500.000 migrantes transcontinentais atravessam selvas e fronteiras em direção ao norte, gerando colapso de infraestrutura local.',
    lore: 'Comunidades de fronteira exigem reforço sanitário e segurança contra coiotes e traficantes de pessoas.',
    involvedCountryIds: ['COL', 'MEX', 'USA', 'PAN'],
    choices: [
      {
        id: 'CHOICE_DARIEN_SAFE_CORRIDOR',
        text: 'Criar Corredor Humanitário Seguro com assistência médica e ônibus organizados',
        description: 'Elimina o tráfico humano clandestino e transporta os migrantes de forma digna e ordenada.',
        effects: {
          treasuryDelta: -3,
          stabilityDelta: 4,
          relationsDelta: { USA: 8, COL: 8 },
          factionDelta: { youth: 14, bureaucracy: 10, conservatives: -10 },
          newsHeadline: 'Corredor humanitário seguro organiza fluxo migratório e neutraliza redes de tráfico de pessoas.',
        },
      },
      {
        id: 'CHOICE_DARIEN_MILITARY_SEAL',
        text: 'Mobilizar brigadas militares de selva para selar trilhas e expulsar coiotes armados',
        description: 'Fecha os acessos clandestinos com dissuasão militar.',
        effects: {
          treasuryDelta: -2,
          stabilityDelta: 4,
          factionDelta: { military: 16, conservatives: 14, youth: -12 },
          newsHeadline: 'Tropas de elite fecham rotas clandestinas na selva e prendem quadrilhas de coiotes.',
        },
      },
    ],
  },

  // ==========================================
  // 10. PROLIFERAÇÃO NUCLEAR E ESCALADA ESTRATÉGICA
  // ==========================================
  {
    id: 'EVT_COVERT_URANIUM_ENRICHMENT_SCANDAL',
    title: 'Escândalo de Enriquecimento Clandestino de Urânio a 90%',
    category: 'Geopolítica',
    urgency: 'Crítica',
    description: 'Relatório confidencial de inteligência com dados de satélite revela centrífugas subterrâneas em país rival prontas para nível bélico.',
    lore: 'O prazo de breakout nuclear cai para menos de duas semanas. O Conselho de Segurança da ONU convoca reunião de emergência.',
    involvedCountryIds: ['IRN', 'ISR', 'USA', 'SAU', 'RUS'],
    choices: [
      {
        id: 'CHOICE_NUKE_PREEMPTIVE_STRIKE',
        text: 'Apoiar ataques aéreos de precisão e sabotagem cibernética contra os complexos subterrâneos',
        description: 'Destrói a infraestrutura nuclear rival assumindo risco iminente de retaliação militar regional.',
        effects: {
          defconDelta: -2,
          readinessDelta: 20,
          relationsDelta: { ISR: 18, USA: 15, IRN: -40, RUS: -15 },
          factionDelta: { military: 24, conservatives: 14, youth: -14 },
          newsHeadline: 'Bombardeiros stealth atacam instalações nucleares subterrâneas em operação cirúrgica.',
        },
      },
      {
        id: 'CHOICE_NUKE_SANCTIONS_ULTRAPACT',
        text: 'Liderar regime de sanções totais e bloqueio bancário multilateral irrestrito',
        description: 'Isola economicamente o regime proliferador sem disparar um tiro.',
        effects: {
          stabilityDelta: 4,
          relationsDelta: { USA: 12, GBR: 10, FRA: 10, IRN: -20 },
          factionDelta: { bureaucracy: 16, oligarchs: -6 },
          newsHeadline: 'Conselho de Segurança aprova pacote sem precedentes de sanções contra programa nuclear.',
        },
      },
      {
        id: 'CHOICE_NUKE_DOMESTIC_DETERRENCE',
        text: 'Acelerar o próprio programa nuclear e de mísseis balísticos estratégicos para dissuasão soberana',
        description: 'Garante capacidade de resposta nuclear autônoma e equilíbrio de poder.',
        effects: {
          treasuryDelta: -12,
          defconDelta: -1,
          readinessDelta: 16,
          factionDelta: { military: 26, conservatives: 18, youth: -16 },
          newsHeadline: 'Governo ordena aceleração do programa de mísseis estratégicos e defesa nuclear soberana.',
        },
      },
    ],
  },

  {
    id: 'EVT_HYPERSONIC_MISSILE_DEPLOYMENT',
    title: 'Desdobramento de Baterias de Mísseis Hipersônicos Manobráveis',
    category: 'Conflito',
    urgency: 'Alta',
    description: 'Potência rival posiciona regimentos de planadores hipersônicos Mach 8 capazes de neutralizar porta-aviões e bases de comando.',
    lore: 'Os sistemas convencionais de defesa aérea tornam-se obsoletos frente a armas com capacidade de evasão em alta altitude.',
    involvedCountryIds: ['CHN', 'RUS', 'USA', 'TWN', 'JPN'],
    choices: [
      {
        id: 'CHOICE_HYPERSONIC_LASER_SHIELD',
        text: 'Investir $12B em defesas antiaéreas a laser de alta energia e canhões eletromagnéticos (Railguns)',
        description: 'Desenvolve escudos energéticos de velocidade da luz capazes de interceptar armas hipersônicas.',
        effects: {
          treasuryDelta: -12,
          stabilityDelta: 8,
          readinessDelta: 12,
          factionDelta: { military: 22, youth: 14 },
          newsHeadline: 'Complexo militar testa com sucesso interceptadores a laser de alta potência contra alvos supersônicos.',
        },
      },
      {
        id: 'CHOICE_HYPERSONIC_RECIPROCAL_MISSILES',
        text: 'Desdobrar baterias hipersônicas nacionais recíprocas nas fronteiras e ilhas estratégicas',
        description: 'Estabelece Destruição Mútua Assegurada no teatro regional.',
        effects: {
          treasuryDelta: -8,
          defconDelta: -1,
          readinessDelta: 15,
          factionDelta: { military: 20, conservatives: 12 },
          newsHeadline: 'Baterias hipersônicas nacionais entram em prontidão de combate ao longo das fronteiras.',
        },
      },
    ],
  },

  {
    id: 'EVT_TACTICAL_NUKE_ACCIDENT_SCARE',
    title: 'Incidente Radiológico em Comboio Militar de Ogivas Táticas',
    category: 'Conflito',
    urgency: 'Crítica',
    description: 'Descarrilamento de trem militar transportando ogivas táticas provoca alarme de vazamento e mobilização de forças QBRN.',
    lore: 'Imagens de satélite mostram tropas em trajes de isolamento radioativo em área próxima a centros populacionais.',
    choices: [
      {
        id: 'CHOICE_NUKE_ACCIDENT_TRANSPARENCY',
        text: 'Permitir inspeção imediata da AIEA e evacuar populações preventivamente com apoio humanitário',
        description: 'Evita tragédia sanitária demonstrando transparência perante a comunidade internacional.',
        effects: {
          treasuryDelta: -4,
          stabilityDelta: 6,
          approvalDelta: 6,
          relationsDelta: { FRA: 10, DEU: 10, JPN: 8 },
          factionDelta: { bureaucracy: 14, youth: 12 },
          newsHeadline: 'Equipes especializadas da AIEA e Defesa Civil contêm com sucesso incidente radiológico.',
        },
      },
      {
        id: 'CHOICE_NUKE_ACCIDENT_MILITARY_SECRECY',
        text: 'Isolar a zona militarmente sob sigilo absoluto de Estado para evitar pânico nos mercados',
        description: 'Mantém discrição militar total com risco de repercussões políticas futuras.',
        effects: {
          stabilityDelta: 2,
          approvalDelta: -4,
          factionDelta: { military: 16, bureaucracy: 10, youth: -14 },
          newsHeadline: 'Operação militar de segurança de alta prioridade é concluída em área restrita.',
        },
      },
    ],
  },

  // ==========================================
  // 11. CORRIDA ESPACIAL, FUSÃO E CIÊNCIA
  // ==========================================
  {
    id: 'EVT_SPACE_SATELLITE_ASAT_CRISIS',
    title: 'Incidente Orbital: Teste de Míssil Antissatélite em Órbita Baixa',
    category: 'Conflito',
    urgency: 'Crítica',
    description: 'Superpotência rival destrói satélite inativo no espaço, criando nuvem de destroços que ameaça estações e satélites GPS.',
    lore: 'O incidente eleva o risco da "Síndrome de Kessler" e militariza formalmente a órbita terrestre.',
    involvedCountryIds: ['USA', 'CHN', 'RUS', 'IND'],
    choices: [
      {
        id: 'CHOICE_SPACE_DEFENSE_FORCE',
        text: 'Criar Força Espacial soberana e lançar satélites de vigilância militar endurecidos',
        description: 'Garante capacidade de inteligência orbital e comando e controle autônomo.',
        effects: {
          treasuryDelta: -7,
          defconDelta: -1,
          stabilityDelta: 4,
          factionDelta: { military: 22, youth: 10 },
          newsHeadline: 'Criação do Comando Espacial Nacional garante soberania em comunicações de satélite.',
        },
      },
      {
        id: 'CHOICE_SPACE_UN_TREATY',
        text: 'Apresentar na ONU um Tratado Global de Proibição de Armas Espaciais',
        description: 'Exige o banimento de armas orbitais através do direito internacional.',
        effects: {
          stabilityDelta: 4,
          relationsDelta: { FRA: 10, DEU: 10, JPN: 8 },
          factionDelta: { youth: 14, bureaucracy: 10 },
          newsHeadline: 'Diplomacia lidera campanha na ONU por tratado de desmilitarização do espaço sideral.',
        },
      },
    ],
  },

  {
    id: 'EVT_LUNAR_MINING_RACE',
    title: 'Corrida Espacial: Descoberta de Jazidas de Hélio-3 no Polo Sul Lunar',
    category: 'Tecnologia',
    urgency: 'Média',
    description: 'Módulo robótico confirma depósitos colossais de Hélio-3, combustível ideal para reatores de fusão nuclear sem radioatividade.',
    lore: 'Potências espaciais iniciam disputa de reivindicação territorial sobre crateras permanentemente iluminadas da Lua.',
    involvedCountryIds: ['USA', 'CHN', 'IND', 'JPN', 'BRA'],
    choices: [
      {
        id: 'CHOICE_LUNAR_SOVEREIGN_BASE',
        text: 'Financiar programa lunar tripulado e instalar a primeira base mineradora soberana',
        description: 'Investe $15B para garantir o abastecimento energético das próximas gerações.',
        effects: {
          treasuryDelta: -15,
          gdpGrowthDelta: 1.2,
          stabilityDelta: 8,
          approvalDelta: 10,
          factionDelta: { youth: 24, military: 18, oligarchs: 14 },
          newsHeadline: 'Programa Espacial inaugura base lunar permanente e inicia extração pioneira de Hélio-3.',
        },
      },
      {
        id: 'CHOICE_LUNAR_COMMERCIAL_AUCTION',
        text: 'Conceder patrocínio a empresas aeroespaciais privadas em troca de royalties de patentes',
        description: 'Estimula o ecossistema privado com baixo desembolso público.',
        effects: {
          gdpGrowthDelta: 0.6,
          treasuryDelta: 4,
          factionDelta: { oligarchs: 22, youth: 12 },
          newsHeadline: 'Setor aeroespacial privado decola com contratos de exploração de recursos lunares.',
        },
      },
    ],
  },

  {
    id: 'EVT_NUCLEAR_FUSION_COMMERCIAL_NET_GAIN',
    title: 'Revolução Energética: Reator Tokamak Atinge Ganho Líquido Comercial',
    category: 'Energia',
    urgency: 'Alta',
    description: 'Cientistas de fusão nuclear magnética sustentam reação estável com fator Q > 15 gerando eletricidade limpa e barata.',
    lore: 'A conquista promete zerar custos energéticos da indústria e tornar combustíveis fósseis obsoletos nas próximas décadas.',
    choices: [
      {
        id: 'CHOICE_FUSION_STATE_GRID_BUILD',
        text: 'Investir $14B para construir a primeira rede de usinas de fusão comercial do planeta',
        description: 'Proporciona energia infinita e atrai indústrias pesadas de todo o mundo.',
        effects: {
          treasuryDelta: -14,
          gdpGrowthDelta: 1.5,
          inflationDelta: -1.5,
          stabilityDelta: 10,
          factionDelta: { youth: 22, workers: 16, oligarchs: 14 },
          newsHeadline: 'Primeira usina de fusão nuclear comercial é ligada à rede elétrica nacional com sucesso.',
        },
      },
      {
        id: 'CHOICE_FUSION_GLOBAL_PATENT_LICENSING',
        text: 'Licenciar tecnologia de fusão para governos aliados arrecadando royalties multibilionários',
        description: 'Converte a patente científica em superávit perpétuo para o Tesouro.',
        effects: {
          treasuryDelta: 20,
          relationsDelta: { USA: 12, DEU: 12, JPN: 12 },
          factionDelta: { oligarchs: 24, bureaucracy: 14 },
          newsHeadline: 'Consórcio global paga royalties bilionários para adquirir licenças de tecnologia de fusão.',
        },
      },
    ],
  },

  // ==========================================
  // 12. LOGÍSTICA GLOBAL, CANAIS E POLÍTICA INTERNA
  // ==========================================
  {
    id: 'EVT_PANAMA_CANAL_EXTREME_DROUGHT',
    title: 'Crise Hídrica no Canal do Panamá: Restrições Severas de Calado',
    category: 'Comércio',
    urgency: 'Alta',
    description: 'Falta de chuvas obriga a administração do canal a cortar pela metade o número diário de navios transoceânicos.',
    lore: 'Filas de centenas de navios geram atrasos de semanas na costa oeste americana e nos portos asiáticos.',
    choices: [
      {
        id: 'CHOICE_PANAMA_INVEST_BIOOCEANIC',
        text: 'Acelerar a construção do Corredor Ferroviário Bioceânico através do continente',
        description: 'Investe $12B para criar rota terrestre alternativa permanente ligando o Atlântico ao Pacífico.',
        effects: {
          treasuryDelta: -12,
          gdpGrowthDelta: 1.0,
          stabilityDelta: 6,
          factionDelta: { oligarchs: 22, workers: 16 },
          newsHeadline: 'Megaprojeto ferroviário bioceânico promete desviar o comércio do Canal do Panamá.',
        },
      },
      {
        id: 'CHOICE_PANAMA_STOCKPILE',
        text: 'Aumentar compras spot e estocar produtos essenciais antes do encarecimento do frete',
        description: 'Garante que os armazéns nacionais não fiquem desabastecidos.',
        effects: {
          treasuryDelta: -4,
          stabilityDelta: 4,
          factionDelta: { workers: 8, oligarchs: 6 },
          newsHeadline: 'Governo faz compras antecipadas de insumos para blindar o mercado interno de desabastecimento.',
        },
      },
    ],
  },

  {
    id: 'EVT_MILITARY_COUP_ATTEMPT',
    title: 'Tentativa de Golpe Militar & Motim de Generais Dissidentes',
    category: 'Crise Interna',
    urgency: 'Crítica',
    description: 'Fações rebeldes das Forças Armadas cercam o Palácio Presidencial e tomam torres de transmissão exigindo a renúncia do Chefe de Estado.',
    lore: 'Regimentos leais ao governo e a população civil se mobilizam nas praças centrais em defesa da legalidade constitucional.',
    choices: [
      {
        id: 'CHOICE_COUP_CRUSH_REBELS',
        text: 'Convocar resistência civil popular e ordenar prisão imediata dos generais traidores por forças legalistas',
        description: 'Derrota o golpe militar restabelecendo a autoridade democrática de forma implacável.',
        effects: {
          stabilityDelta: 12,
          approvalDelta: 16,
          factionDelta: { workers: 24, youth: 22, military: -18, bureaucracy: 14 },
          newsHeadline: 'Tentativa de golpe militar é esmagada por forças legalistas e multidões populares nas ruas.',
        },
      },
      {
        id: 'CHOICE_COUP_NEGOTIATE_CABINET',
        text: 'Negociar com o Alto Comando e conceder ministérios estratégicos a generais moderados',
        description: 'Evita combate armado nas ruas concedendo influência institucional às Forças Armadas.',
        effects: {
          stabilityDelta: 4,
          approvalDelta: -8,
          factionDelta: { military: 22, conservatives: 14, youth: -20, workers: -12 },
          newsHeadline: 'Acordo de emergência incorpora cúpula militar no gabinete ministerial e encerra motim.',
        },
      },
    ],
  },

  {
    id: 'EVT_ELECTION_FOREIGN_MEDDLING',
    title: 'Guerra Cognitiva: Ataque Massivo de Desinformação e Deepfakes Eleitorais',
    category: 'Crise Interna',
    urgency: 'Alta',
    description: 'Na reta final das eleições, inteligências artificiais estrangeiras inundam redes sociais com vídeos hiper-realistas falsos e vazamentos forjados.',
    lore: 'O pânico político polariza a sociedade e questiona a legitimidade das urnas e dos tribunais eleitorais.',
    choices: [
      {
        id: 'CHOICE_ELECTION_DIGITAL_AUDIT',
        text: 'Convidar auditores internacionais da ONU e instituir checagem em tempo real de mídia sintética',
        description: 'Blindagem técnica do pleito assegurando credibilidade internacional.',
        effects: {
          stabilityDelta: 8,
          approvalDelta: 6,
          treasuryDelta: -2,
          factionDelta: { bureaucracy: 16, youth: 14 },
          newsHeadline: 'Auditoria internacional e IA de checagem garantem lisura total e transparência do processo eleitoral.',
        },
      },
      {
        id: 'CHOICE_ELECTION_BLOCK_PLATFORMS',
        text: 'Suspender temporariamente plataformas estrangeiras de redes sociais até a apuração dos votos',
        description: 'Corta a circulação de desinformação ao custo de protestos sobre liberdade de expressão.',
        effects: {
          stabilityDelta: 4,
          approvalDelta: -4,
          factionDelta: { conservatives: 12, military: 10, youth: -22 },
          newsHeadline: 'Tribunal Eleitoral suspende redes estrangeiras para conter onda de ataques digitais clandestinos.',
        },
      },
    ],
  },
];

