import { GameEvent } from '../types/events';

export const EVENTS_CATALOG: GameEvent[] = [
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
    id: 'EVT_SPACE_SATELLITE_ASAT_CRISIS',
    title: 'Incidente Orbital: Teste de Míssil Antissatélite em Órbita Baixa',
    category: 'Conflito',
    urgency: 'Crítica',
    description: 'Superpotência rival destrói satélite inativo no espaço, criando nuvem de destroços que ameaça estações e satélites GPS.',
    lore: 'O incidente eleva o risco da "Síndrome de Kessler" e militariza formalmente a órbita terrestre.',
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
];
