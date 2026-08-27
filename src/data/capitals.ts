export interface CapitalCity {
  countryId: string;
  name: string;
  lat: number;
  lng: number;
  importance: 'Primary' | 'Secondary';
}

export const MAJOR_CAPITALS: CapitalCity[] = [
  { countryId: 'BRA', name: 'Brasília', lat: -15.7975, lng: -47.8919, importance: 'Primary' },
  { countryId: 'USA', name: 'Washington, D.C.', lat: 38.9072, lng: -77.0369, importance: 'Primary' },
  { countryId: 'CHN', name: 'Pequim', lat: 39.9042, lng: 116.4074, importance: 'Primary' },
  { countryId: 'RUS', name: 'Moscou', lat: 55.7558, lng: 37.6173, importance: 'Primary' },
  { countryId: 'DEU', name: 'Berlim', lat: 52.5200, lng: 13.4050, importance: 'Primary' },
  { countryId: 'GBR', name: 'Londres', lat: 51.5074, lng: -0.1278, importance: 'Primary' },
  { countryId: 'FRA', name: 'Paris', lat: 48.8566, lng: 2.3522, importance: 'Primary' },
  { countryId: 'IND', name: 'Nova Déli', lat: 28.6139, lng: 77.2090, importance: 'Primary' },
  { countryId: 'JPN', name: 'Tóquio', lat: 35.6762, lng: 139.6503, importance: 'Primary' },
  { countryId: 'SAU', name: 'Riad', lat: 24.7136, lng: 46.6753, importance: 'Primary' },
  { countryId: 'IRN', name: 'Teerã', lat: 35.6892, lng: 51.3890, importance: 'Primary' },
  { countryId: 'ISR', name: 'Jerusalém', lat: 31.7683, lng: 35.2137, importance: 'Primary' },
  { countryId: 'UKR', name: 'Kiev', lat: 50.4501, lng: 30.5234, importance: 'Primary' },
  { countryId: 'ARG', name: 'Buenos Aires', lat: -34.6037, lng: -58.3816, importance: 'Primary' },
  { countryId: 'TUR', name: 'Ancara', lat: 39.9334, lng: 32.8597, importance: 'Primary' },
  { countryId: 'ZAF', name: 'Pretória', lat: -25.7479, lng: 28.2293, importance: 'Primary' },
  { countryId: 'CAN', name: 'Ottawa', lat: 45.4215, lng: -75.6972, importance: 'Primary' },
  { countryId: 'AUS', name: 'Camberra', lat: -35.2809, lng: 149.1300, importance: 'Primary' },
  { countryId: 'EGY', name: 'Cairo', lat: 30.0444, lng: 31.2357, importance: 'Primary' },
  { countryId: 'IDN', name: 'Jacarta', lat: -6.2088, lng: 106.8456, importance: 'Primary' },
  { countryId: 'KOR', name: 'Seul', lat: 37.5665, lng: 126.9780, importance: 'Primary' },
  { countryId: 'MEX', name: 'Cidade do México', lat: 19.4326, lng: -99.1332, importance: 'Primary' },
  { countryId: 'NGA', name: 'Abuja', lat: 9.0765, lng: 7.3986, importance: 'Primary' },
  { countryId: 'POL', name: 'Varsóvia', lat: 52.2297, lng: 21.0122, importance: 'Primary' },
  { countryId: 'ITA', name: 'Roma', lat: 41.9028, lng: 12.4964, importance: 'Primary' },
];
