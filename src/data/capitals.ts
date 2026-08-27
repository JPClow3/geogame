export interface CapitalCity {
  countryId: string;
  name: string;
  lat: number;
  lng: number;
  importance: 'Primary' | 'Secondary';
}

export const MAJOR_CAPITALS: CapitalCity[] = [
  // Américas
  { countryId: 'BRA', name: 'Brasília', lat: -15.7975, lng: -47.8919, importance: 'Primary' },
  { countryId: 'USA', name: 'Washington, D.C.', lat: 38.9072, lng: -77.0369, importance: 'Primary' },
  { countryId: 'CAN', name: 'Ottawa', lat: 45.4215, lng: -75.6972, importance: 'Primary' },
  { countryId: 'MEX', name: 'Cidade do México', lat: 19.4326, lng: -99.1332, importance: 'Primary' },
  { countryId: 'ARG', name: 'Buenos Aires', lat: -34.6037, lng: -58.3816, importance: 'Primary' },
  { countryId: 'CHL', name: 'Santiago', lat: -33.4489, lng: -70.6693, importance: 'Primary' },
  { countryId: 'COL', name: 'Bogotá', lat: 4.7110, lng: -74.0721, importance: 'Primary' },
  { countryId: 'VEN', name: 'Caracas', lat: 10.4806, lng: -66.9036, importance: 'Primary' },
  { countryId: 'PER', name: 'Lima', lat: -12.0464, lng: -77.0428, importance: 'Secondary' },
  { countryId: 'BOL', name: 'La Paz', lat: -16.5000, lng: -68.1500, importance: 'Secondary' },
  { countryId: 'PRY', name: 'Assunção', lat: -25.2637, lng: -57.5759, importance: 'Secondary' },
  { countryId: 'URY', name: 'Montevidéu', lat: -34.9011, lng: -56.1645, importance: 'Secondary' },
  { countryId: 'CUB', name: 'Havana', lat: 23.1136, lng: -82.3666, importance: 'Secondary' },

  // Europa
  { countryId: 'GBR', name: 'Londres', lat: 51.5074, lng: -0.1278, importance: 'Primary' },
  { countryId: 'FRA', name: 'Paris', lat: 48.8566, lng: 2.3522, importance: 'Primary' },
  { countryId: 'DEU', name: 'Berlim', lat: 52.5200, lng: 13.4050, importance: 'Primary' },
  { countryId: 'ITA', name: 'Roma', lat: 41.9028, lng: 12.4964, importance: 'Primary' },
  { countryId: 'ESP', name: 'Madri', lat: 40.4168, lng: -3.7038, importance: 'Primary' },
  { countryId: 'POL', name: 'Varsóvia', lat: 52.2297, lng: 21.0122, importance: 'Primary' },
  { countryId: 'UKR', name: 'Kiev', lat: 50.4501, lng: 30.5234, importance: 'Primary' },
  { countryId: 'RUS', name: 'Moscou', lat: 55.7558, lng: 37.6173, importance: 'Primary' },
  { countryId: 'NLD', name: 'Amsterdã', lat: 52.3676, lng: 4.9041, importance: 'Primary' },
  { countryId: 'SWE', name: 'Estocolmo', lat: 59.3293, lng: 18.0686, importance: 'Primary' },
  { countryId: 'NOR', name: 'Oslo', lat: 59.9139, lng: 10.7522, importance: 'Primary' },
  { countryId: 'CHE', name: 'Berna', lat: 46.9480, lng: 7.4474, importance: 'Primary' },
  { countryId: 'BEL', name: 'Bruxelas', lat: 50.8503, lng: 4.3517, importance: 'Secondary' },
  { countryId: 'AUT', name: 'Viena', lat: 48.2082, lng: 16.3738, importance: 'Secondary' },
  { countryId: 'PRT', name: 'Lisboa', lat: 38.7223, lng: -9.1393, importance: 'Secondary' },
  { countryId: 'GRC', name: 'Atenas', lat: 37.9838, lng: 23.7275, importance: 'Secondary' },
  { countryId: 'FIN', name: 'Helsinque', lat: 60.1699, lng: 24.9384, importance: 'Secondary' },
  { countryId: 'DNK', name: 'Copenhague', lat: 55.6761, lng: 12.5683, importance: 'Secondary' },
  { countryId: 'IRL', name: 'Dublin', lat: 53.3498, lng: -6.2603, importance: 'Secondary' },
  { countryId: 'CZE', name: 'Praga', lat: 50.0755, lng: 14.4378, importance: 'Secondary' },
  { countryId: 'HUN', name: 'Budapeste', lat: 47.4979, lng: 19.0402, importance: 'Secondary' },
  { countryId: 'ROU', name: 'Bucareste', lat: 44.4268, lng: 26.1025, importance: 'Secondary' },

  // Ásia & Oriente Médio
  { countryId: 'CHN', name: 'Pequim', lat: 39.9042, lng: 116.4074, importance: 'Primary' },
  { countryId: 'JPN', name: 'Tóquio', lat: 35.6762, lng: 139.6503, importance: 'Primary' },
  { countryId: 'IND', name: 'Nova Déli', lat: 28.6139, lng: 77.2090, importance: 'Primary' },
  { countryId: 'TWN', name: 'Taipé', lat: 25.0330, lng: 121.5654, importance: 'Primary' },
  { countryId: 'KOR', name: 'Seul', lat: 37.5665, lng: 126.9780, importance: 'Primary' },
  { countryId: 'PRK', name: 'Pyongyang', lat: 39.0392, lng: 125.7625, importance: 'Primary' },
  { countryId: 'IDN', name: 'Jacarta', lat: -6.2088, lng: 106.8456, importance: 'Primary' },
  { countryId: 'SAU', name: 'Riad', lat: 24.7136, lng: 46.6753, importance: 'Primary' },
  { countryId: 'IRN', name: 'Teerã', lat: 35.6892, lng: 51.3890, importance: 'Primary' },
  { countryId: 'ISR', name: 'Jerusalém', lat: 31.7683, lng: 35.2137, importance: 'Primary' },
  { countryId: 'TUR', name: 'Ancara', lat: 39.9334, lng: 32.8597, importance: 'Primary' },
  { countryId: 'PAK', name: 'Islamabad', lat: 33.6844, lng: 73.0479, importance: 'Primary' },
  { countryId: 'ARE', name: 'Abu Dhabi', lat: 24.4539, lng: 54.3773, importance: 'Primary' },
  { countryId: 'SGP', name: 'Cingapura', lat: 1.3521, lng: 103.8198, importance: 'Primary' },
  { countryId: 'PHL', name: 'Manila', lat: 14.5995, lng: 120.9842, importance: 'Primary' },
  { countryId: 'VNM', name: 'Hanói', lat: 21.0285, lng: 105.8542, importance: 'Primary' },
  { countryId: 'KAZ', name: 'Astana', lat: 51.1694, lng: 71.4491, importance: 'Primary' },
  { countryId: 'THA', name: 'Bangcoc', lat: 13.7563, lng: 100.5018, importance: 'Secondary' },
  { countryId: 'MYS', name: 'Kuala Lumpur', lat: 3.1390, lng: 101.6869, importance: 'Secondary' },
  { countryId: 'IRQ', name: 'Bagdá', lat: 33.3152, lng: 44.3661, importance: 'Secondary' },
  { countryId: 'QAT', name: 'Doha', lat: 25.2854, lng: 51.5310, importance: 'Secondary' },
  { countryId: 'KWT', name: 'Cidade do Kuwait', lat: 29.3759, lng: 47.9774, importance: 'Secondary' },

  // África
  { countryId: 'EGY', name: 'Cairo', lat: 30.0444, lng: 31.2357, importance: 'Primary' },
  { countryId: 'ZAF', name: 'Pretória', lat: -25.7479, lng: 28.2293, importance: 'Primary' },
  { countryId: 'NGA', name: 'Abuja', lat: 9.0765, lng: 7.3986, importance: 'Primary' },
  { countryId: 'ETH', name: 'Adis Abeba', lat: 9.0320, lng: 38.7423, importance: 'Primary' },
  { countryId: 'DZA', name: 'Argel', lat: 36.7538, lng: 3.0588, importance: 'Secondary' },
  { countryId: 'MAR', name: 'Rabat', lat: 34.0209, lng: -6.8416, importance: 'Secondary' },
  { countryId: 'KEN', name: 'Nairóbi', lat: -1.2921, lng: 36.8219, importance: 'Secondary' },
  { countryId: 'COD', name: 'Kinshasa', lat: -4.4419, lng: 15.2663, importance: 'Secondary' },

  // Oceania
  { countryId: 'AUS', name: 'Camberra', lat: -35.2809, lng: 149.1300, importance: 'Primary' },
  { countryId: 'NZL', name: 'Wellington', lat: -41.2865, lng: 174.7762, importance: 'Secondary' },
];

export const CAPITALS_BY_COUNTRY: Record<string, CapitalCity> = Object.fromEntries(
  MAJOR_CAPITALS.map(cap => [cap.countryId, cap])
);

export function getCapitalForCountry(countryId: string): CapitalCity | undefined {
  return CAPITALS_BY_COUNTRY[countryId];
}
