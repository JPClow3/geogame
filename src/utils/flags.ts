// Mapeamento ISO-3 para ISO-2 e Bandeiras Oficiais
export const ISO3_TO_ISO2: Record<string, string> = {
  AFG: 'af', ALB: 'al', DZA: 'dz', AND: 'ad', AGO: 'ao', ARG: 'ar', ARM: 'am', AUS: 'au',
  AUT: 'at', AZE: 'az', BHS: 'bs', BHR: 'bh', BGD: 'bd', BRB: 'bb', BLR: 'by', BEL: 'be',
  BLZ: 'bz', BEN: 'bj', BTN: 'bt', BOL: 'bo', BIH: 'ba', BWA: 'bw', BRA: 'br', BRN: 'bn',
  BGR: 'bg', BFA: 'bf', BDI: 'bi', CPV: 'cv', KHM: 'kh', CMR: 'cm', CAN: 'ca', CAF: 'cf',
  TCD: 'td', CHL: 'cl', CHN: 'cn', COL: 'co', COM: 'km', COG: 'cg', COD: 'cd', CRI: 'cr',
  CIV: 'ci', HRV: 'hr', CUB: 'cu', CYP: 'cy', CZE: 'cz', DNK: 'dk', DJI: 'dj', DOM: 'do',
  ECU: 'ec', EGY: 'eg', SLV: 'sv', GNQ: 'gq', ERI: 'er', EST: 'ee', ETH: 'et', FJI: 'fj',
  FIN: 'fi', FRA: 'fr', GAB: 'ga', GMB: 'gm', GEO: 'ge', DEU: 'de', GHA: 'gh', GRC: 'gr',
  GTM: 'gt', GIN: 'gn', GNB: 'gw', GUY: 'gy', HTI: 'ht', HND: 'hn', HUN: 'hu', ISL: 'is',
  IND: 'in', IDN: 'id', IRN: 'ir', IRQ: 'iq', IRL: 'ie', ISR: 'il', ITA: 'it', JAM: 'jm',
  JPN: 'jp', JOR: 'jo', KAZ: 'kz', KEN: 'ke', PRK: 'kp', KOR: 'kr', KWT: 'kw', KGZ: 'kg',
  LAO: 'la', LVA: 'lv', LBN: 'lb', LSO: 'ls', LBR: 'lr', LBY: 'ly', LIE: 'li', LTU: 'lt',
  LUX: 'lu', MDG: 'mg', MWI: 'mw', MYS: 'my', MDV: 'mv', MLI: 'ml', MLT: 'mt', MRT: 'mr',
  MUS: 'mu', MEX: 'mx', MDA: 'md', MCO: 'mc', MNG: 'mn', MNE: 'me', MAR: 'ma', MOZ: 'mz',
  MMR: 'mm', NAM: 'na', NPL: 'np', NLD: 'nl', NZL: 'nz', NIC: 'ni', NER: 'ne', NGA: 'ng',
  MKD: 'mk', NOR: 'no', OMN: 'om', PAK: 'pk', PAN: 'pa', PNG: 'pg', PRY: 'py', PER: 'pe',
  PHL: 'ph', POL: 'pl', PRT: 'pt', QAT: 'qa', ROU: 'ro', RUS: 'ru', RWA: 'rw', SAU: 'sa',
  SEN: 'sn', SRB: 'rs', SYC: 'sc', SLE: 'sl', SGP: 'sg', SVK: 'sk', SVN: 'si', SOM: 'so',
  ZAF: 'za', SSD: 'ss', ESP: 'es', LKA: 'lk', SDN: 'sd', SUR: 'sr', SWE: 'se', CHE: 'ch',
  SYR: 'sy', TWN: 'tw', TJK: 'tj', TZA: 'tz', THA: 'th', TLS: 'tl', TGO: 'tg', TTO: 'tt',
  TUN: 'tn', TUR: 'tr', TKM: 'tm', UGA: 'ug', UKR: 'ua', ARE: 'ae', GBR: 'gb', USA: 'us',
  URY: 'uy', UZB: 'uz', VEN: 've', VNM: 'vn', YEM: 'ye', ZMB: 'zm', ZWE: 'zw', KOS: 'xk',
  CYN: 'cy', SOL: 'so'
};

export function getCountryFlagUrl(iso3: string, size: '20' | '40' | '80' = '40'): string {
  const iso2 = ISO3_TO_ISO2[iso3?.toUpperCase()];
  if (!iso2) return '';
  return `https://flagcdn.com/w${size}/${iso2.toLowerCase()}.png`;
}

export function getCountryEmoji(iso3: string): string {
  const iso2 = ISO3_TO_ISO2[iso3?.toUpperCase()];
  if (!iso2 || iso2.length !== 2) return '🌐';
  const codePoints = iso2
    .toUpperCase()
    .split('')
    .map(char => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}
