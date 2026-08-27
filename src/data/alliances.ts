import { Alliance } from '../types/diplomacy';

export const INITIAL_ALLIANCES: Record<string, Alliance> = {
  NATO: {
    id: 'NATO',
    name: 'Organização do Tratado do Atlântico Norte',
    acronym: 'OTAN',
    type: 'Militar',
    description: 'Aliança militar intergovernamental de defesa mútua (Artigo 5º) liderada pelos EUA e potências ocidentais.',
    members: ['USA', 'GBR', 'FRA', 'DEU', 'ITA', 'CAN', 'POL', 'TUR', 'ESP', 'NLD', 'NOR', 'SWE', 'FIN', 'ROU', 'BEL', 'PRT', 'GRC', 'DNK', 'CZE', 'HUN'],
    leaderId: 'USA',
    color: '#3b82f6', // Blue
    iconName: 'Shield',
  },
  BRICS: {
    id: 'BRICS',
    name: 'BRICS+',
    acronym: 'BRICS+',
    type: 'Econômico',
    description: 'Bloco de cooperação econômica e geopolítica do Sul Global focado em multipolaridade e desdolarização.',
    members: ['BRA', 'RUS', 'IND', 'CHN', 'ZAF', 'SAU', 'IRN', 'ARE', 'EGY', 'ETH'],
    leaderId: 'CHN',
    color: '#eab308', // Amber/Gold
    iconName: 'Globe',
  },
  EU: {
    id: 'EU',
    name: 'União Europeia',
    acronym: 'UE',
    type: 'Econômico',
    description: 'União política e econômica avançada com mercado comum, livre circulação e moeda unificada (Eurozona).',
    members: ['DEU', 'FRA', 'ITA', 'ESP', 'POL', 'NLD', 'BEL', 'SWE', 'AUT', 'PRT', 'GRC', 'DNK', 'FIN', 'IRL', 'CZE', 'ROU', 'HUN'],
    leaderId: 'DEU',
    color: '#6366f1', // Indigo
    iconName: 'Landmark',
  },
  CSTO: {
    id: 'CSTO',
    name: 'Org. do Tratado de Segurança Coletiva',
    acronym: 'OTSC',
    type: 'Militar',
    description: 'Pacto de defesa militar mútua pós-soviético liderado pela Federação Russa.',
    members: ['RUS', 'BLR', 'KAZ', 'KGZ', 'TJK', 'ARM'],
    leaderId: 'RUS',
    color: '#ef4444', // Red
    iconName: 'Sword',
  },
  QUAD: {
    id: 'QUAD',
    name: 'Diálogo de Segurança Quadrilateral',
    acronym: 'QUAD',
    type: 'Político',
    description: 'Parceria estratégica entre democracias do Indo-Pacífico para conter a expansão marítima chinesa.',
    members: ['USA', 'JPN', 'IND', 'AUS'],
    leaderId: 'USA',
    color: '#06b6d4', // Cyan
    iconName: 'Anchor',
  },
  OPEC: {
    id: 'OPEC',
    name: 'OPEP+ (Exportadores de Petróleo)',
    acronym: 'OPEP+',
    type: 'Energético',
    description: 'Cartel global de produtores de petróleo responsável por regular cotas de produção e estabilizar preços da energia.',
    members: ['SAU', 'RUS', 'ARE', 'IRQ', 'IRN', 'KWT', 'NGA', 'DZA', 'VEN', 'AGO', 'KAZ'],
    leaderId: 'SAU',
    color: '#10b981', // Emerald
    iconName: 'Flame',
  },
  MERCOSUR: {
    id: 'MERCOSUR',
    name: 'Mercosul',
    acronym: 'MERCOSUL',
    type: 'Econômico',
    description: 'Bloco de integração econômica e livre comércio da América do Sul.',
    members: ['BRA', 'ARG', 'PRY', 'URY', 'BOL'],
    leaderId: 'BRA',
    color: '#14b8a6', // Teal
    iconName: 'Layers',
  },
};
