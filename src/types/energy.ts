// ─── Country Codes ───────────────────────────────────────────────────────────
export type CountryCode =
  | 'USA' | 'IND' | 'CHN' | 'DEU' | 'BRA'
  | 'JPN' | 'GBR' | 'FRA' | 'AUS' | 'ZAF' | 'RUS' | 'CAN';

export const COUNTRY_CODES: CountryCode[] = [
  'USA', 'IND', 'CHN', 'DEU', 'BRA',
  'JPN', 'GBR', 'FRA', 'AUS', 'ZAF', 'RUS', 'CAN'
];

export const COUNTRY_NAMES: Record<CountryCode, string> = {
  USA: 'United States', IND: 'India', CHN: 'China', DEU: 'Germany',
  BRA: 'Brazil', JPN: 'Japan', GBR: 'United Kingdom', FRA: 'France',
  AUS: 'Australia', ZAF: 'South Africa', RUS: 'Russia', CAN: 'Canada',
};

export const COUNTRY_COORDS: Record<CountryCode, [number, number]> = {
  USA: [-100, 38], IND: [78, 22], CHN: [105, 35], DEU: [10, 51],
  BRA: [-53, -14], JPN: [138, 36], GBR: [-2, 54], FRA: [2, 46],
  AUS: [134, -25], ZAF: [25, -29], RUS: [100, 60], CAN: [-96, 56],
};

// ─── Energy Sources ───────────────────────────────────────────────────────────
export type EnergySource = 'solar' | 'wind' | 'hydro' | 'nuclear' | 'gas' | 'coal' | 'oil';
export const ENERGY_SOURCES: EnergySource[] = ['solar', 'wind', 'hydro', 'nuclear', 'gas', 'coal', 'oil'];

export const SOURCE_COLORS: Record<EnergySource, string> = {
  solar:   '#FFD93D',
  wind:    '#00D97E',
  hydro:   '#4CC9F0',
  nuclear: '#7C3AED',
  gas:     '#FF8C42',
  coal:    '#6B7280',
  oil:     '#EF4444',
};

export const SOURCE_LABELS: Record<EnergySource, string> = {
  solar: 'Solar', wind: 'Wind', hydro: 'Hydro',
  nuclear: 'Nuclear', gas: 'Natural Gas', coal: 'Coal', oil: 'Oil',
};

// ─── Core Data Types ──────────────────────────────────────────────────────────
export interface EnergyRecord {
  country: CountryCode;
  year: number;
  source: EnergySource;
  /** Energy generation in TWh */
  generation_twh: number;
  /** Share of total energy mix 0–100 */
  share_pct: number;
}

export interface CountryYearSummary {
  country: CountryCode;
  year: number;
  /** Total energy consumption in TWh */
  total_consumption_twh: number;
  /** Renewable share as percentage */
  renewable_share_pct: number;
  /** CO₂ emissions in MtCO₂ */
  co2_emissions_mt: number;
  /** CO₂ per capita in tCO₂/person */
  co2_per_capita: number;
  /** Population in millions */
  population_m: number;
  /** Electricity access percentage */
  electricity_access_pct: number;
  /** GDP per capita USD */
  gdp_per_capita: number;
}

export interface CountryInfo {
  code: CountryCode;
  name: string;
  flag: string;
  coords: [number, number];
}

// ─── Filter Types ─────────────────────────────────────────────────────────────
export type FilterCountry = 'ALL' | CountryCode;
export type FilterSource = 'ALL' | EnergySource;

export interface Filters {
  country: FilterCountry;
  year: number;
  source: FilterSource;
  search: string;
  compareCountries: CountryCode[];
}

// ─── API Response Types ───────────────────────────────────────────────────────
export interface ApiEnergyResponse {
  data: EnergyRecord[];
  meta: { country?: string; year?: number; total: number };
}

export interface ApiCountriesResponse {
  data: CountryInfo[];
  meta: { total: number };
}

export interface ApiEmissionsResponse {
  data: CountryYearSummary[];
  meta: { year?: number; total: number };
}

export interface ApiRenewablesResponse {
  data: EnergyRecord[];
  meta: { country?: string; sources: EnergySource[] };
}
