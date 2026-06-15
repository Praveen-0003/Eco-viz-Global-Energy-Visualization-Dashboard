/**
 * EcoViz Energy Dataset
 * 12 countries × 6 years (2018–2023) × 7 energy sources
 * Values are plausible/realistic sample data (not official IEA figures)
 * Source: "EcoViz Sample Dataset v1.0 — for demonstration purposes"
 */
import type { EnergyRecord, CountryYearSummary, CountryCode, EnergySource } from '../types/energy';
import { COUNTRY_NAMES, COUNTRY_COORDS } from '../types/energy';
import { getCountryFlag } from './utils';

// ─── Raw Energy Generation Data (TWh) ────────────────────────────────────────
const RAW_DATA: {
  country: CountryCode;
  year: number;
  solar: number; wind: number; hydro: number; nuclear: number;
  gas: number; coal: number; oil: number;
}[] = [
  // United States
  { country: 'USA', year: 2018, solar: 96,  wind: 275, hydro: 292, nuclear: 807, gas: 1468, coal: 1146, oil: 22 },
  { country: 'USA', year: 2019, solar: 113, wind: 300, hydro: 274, nuclear: 809, gas: 1617, coal: 966,  oil: 21 },
  { country: 'USA', year: 2020, solar: 131, wind: 338, hydro: 291, nuclear: 790, gas: 1624, coal: 774,  oil: 18 },
  { country: 'USA', year: 2021, solar: 164, wind: 380, hydro: 257, nuclear: 778, gas: 1628, coal: 899,  oil: 19 },
  { country: 'USA', year: 2022, solar: 214, wind: 435, hydro: 252, nuclear: 772, gas: 1687, coal: 891,  oil: 20 },
  { country: 'USA', year: 2023, solar: 238, wind: 425, hydro: 240, nuclear: 778, gas: 1800, coal: 710,  oil: 18 },
  // China
  { country: 'CHN', year: 2018, solar: 178, wind: 366, hydro: 1232, nuclear: 295, gas: 234,  coal: 4905, oil: 80 },
  { country: 'CHN', year: 2019, solar: 224, wind: 406, hydro: 1302, nuclear: 330, gas: 267,  coal: 5105, oil: 82 },
  { country: 'CHN', year: 2020, solar: 261, wind: 467, hydro: 1355, nuclear: 366, gas: 280,  coal: 5174, oil: 75 },
  { country: 'CHN', year: 2021, solar: 328, wind: 656, hydro: 1340, nuclear: 408, gas: 311,  coal: 5808, oil: 80 },
  { country: 'CHN', year: 2022, solar: 425, wind: 763, hydro: 1303, nuclear: 418, gas: 318,  coal: 6200, oil: 82 },
  { country: 'CHN', year: 2023, solar: 584, wind: 886, hydro: 1440, nuclear: 433, gas: 320,  coal: 6300, oil: 83 },
  // India
  { country: 'IND', year: 2018, solar: 26,  wind: 60,  hydro: 135, nuclear: 35, gas: 65,  coal: 1056, oil: 42 },
  { country: 'IND', year: 2019, solar: 38,  wind: 68,  hydro: 156, nuclear: 43, gas: 67,  coal: 1100, oil: 44 },
  { country: 'IND', year: 2020, solar: 52,  wind: 73,  hydro: 162, nuclear: 43, gas: 65,  coal: 1051, oil: 38 },
  { country: 'IND', year: 2021, solar: 70,  wind: 82,  hydro: 155, nuclear: 43, gas: 70,  coal: 1196, oil: 41 },
  { country: 'IND', year: 2022, solar: 101, wind: 96,  hydro: 168, nuclear: 44, gas: 72,  coal: 1324, oil: 43 },
  { country: 'IND', year: 2023, solar: 113, wind: 108, hydro: 160, nuclear: 48, gas: 75,  coal: 1400, oil: 44 },
  // Germany
  { country: 'DEU', year: 2018, solar: 46,  wind: 111, hydro: 14,  nuclear: 76,  gas: 90,  coal: 214, oil: 7 },
  { country: 'DEU', year: 2019, solar: 47,  wind: 127, hydro: 16,  nuclear: 75,  gas: 96,  coal: 155, oil: 6 },
  { country: 'DEU', year: 2020, solar: 51,  wind: 132, hydro: 16,  nuclear: 61,  gas: 96,  coal: 106, oil: 6 },
  { country: 'DEU', year: 2021, solar: 50,  wind: 114, hydro: 14,  nuclear: 65,  gas: 97,  coal: 120, oil: 5 },
  { country: 'DEU', year: 2022, solar: 62,  wind: 135, hydro: 13,  nuclear: 33,  gas: 97,  coal: 107, oil: 5 },
  { country: 'DEU', year: 2023, solar: 62,  wind: 139, hydro: 14,  nuclear: 6,   gas: 76,  coal: 72,  oil: 4 },
  // Brazil
  { country: 'BRA', year: 2018, solar: 3,   wind: 48,  hydro: 370, nuclear: 15, gas: 70,  coal: 22,  oil: 38 },
  { country: 'BRA', year: 2019, solar: 6,   wind: 57,  hydro: 400, nuclear: 15, gas: 73,  coal: 21,  oil: 40 },
  { country: 'BRA', year: 2020, solar: 8,   wind: 57,  hydro: 401, nuclear: 15, gas: 61,  coal: 14,  oil: 35 },
  { country: 'BRA', year: 2021, solar: 16,  wind: 72,  hydro: 360, nuclear: 15, gas: 92,  coal: 16,  oil: 38 },
  { country: 'BRA', year: 2022, solar: 24,  wind: 81,  hydro: 414, nuclear: 15, gas: 80,  coal: 16,  oil: 40 },
  { country: 'BRA', year: 2023, solar: 43,  wind: 96,  hydro: 420, nuclear: 16, gas: 84,  coal: 14,  oil: 40 },
  // Japan
  { country: 'JPN', year: 2018, solar: 67,  wind: 7,  hydro: 86,  nuclear: 49,  gas: 394, coal: 327, oil: 54 },
  { country: 'JPN', year: 2019, solar: 72,  wind: 8,  hydro: 87,  nuclear: 62,  gas: 381, coal: 306, oil: 50 },
  { country: 'JPN', year: 2020, solar: 80,  wind: 9,  hydro: 85,  nuclear: 44,  gas: 375, coal: 298, oil: 47 },
  { country: 'JPN', year: 2021, solar: 88,  wind: 10, hydro: 89,  nuclear: 61,  gas: 385, coal: 317, oil: 50 },
  { country: 'JPN', year: 2022, solar: 98,  wind: 10, hydro: 75,  nuclear: 58,  gas: 371, coal: 310, oil: 48 },
  { country: 'JPN', year: 2023, solar: 101, wind: 11, hydro: 77,  nuclear: 83,  gas: 360, coal: 290, oil: 45 },
  // UK
  { country: 'GBR', year: 2018, solar: 12, wind: 57,  hydro: 6,  nuclear: 65,  gas: 135, coal: 17, oil: 9 },
  { country: 'GBR', year: 2019, solar: 13, wind: 64,  hydro: 6,  nuclear: 56,  gas: 131, coal: 9,  oil: 9 },
  { country: 'GBR', year: 2020, solar: 13, wind: 75,  hydro: 5,  nuclear: 51,  gas: 117, coal: 4,  oil: 8 },
  { country: 'GBR', year: 2021, solar: 12, wind: 67,  hydro: 5,  nuclear: 47,  gas: 130, coal: 7,  oil: 8 },
  { country: 'GBR', year: 2022, solar: 13, wind: 82,  hydro: 5,  nuclear: 41,  gas: 125, coal: 7,  oil: 8 },
  { country: 'GBR', year: 2023, solar: 14, wind: 81,  hydro: 5,  nuclear: 15,  gas: 106, coal: 1,  oil: 7 },
  // France
  { country: 'FRA', year: 2018, solar: 10, wind: 26, hydro: 68, nuclear: 395, gas: 36, coal: 8,  oil: 8 },
  { country: 'FRA', year: 2019, solar: 12, wind: 34, hydro: 60, nuclear: 379, gas: 36, coal: 6,  oil: 7 },
  { country: 'FRA', year: 2020, solar: 14, wind: 40, hydro: 67, nuclear: 336, gas: 37, coal: 4,  oil: 6 },
  { country: 'FRA', year: 2021, solar: 15, wind: 37, hydro: 62, nuclear: 361, gas: 38, coal: 4,  oil: 6 },
  { country: 'FRA', year: 2022, solar: 18, wind: 38, hydro: 37, nuclear: 279, gas: 36, coal: 5,  oil: 6 },
  { country: 'FRA', year: 2023, solar: 22, wind: 50, hydro: 58, nuclear: 320, gas: 30, coal: 2,  oil: 5 },
  // Australia
  { country: 'AUS', year: 2018, solar: 10, wind: 19, hydro: 17, nuclear: 0, gas: 50, coal: 169, oil: 3 },
  { country: 'AUS', year: 2019, solar: 14, wind: 21, hydro: 14, nuclear: 0, gas: 51, coal: 162, oil: 3 },
  { country: 'AUS', year: 2020, solar: 19, wind: 23, hydro: 16, nuclear: 0, gas: 51, coal: 152, oil: 3 },
  { country: 'AUS', year: 2021, solar: 25, wind: 27, hydro: 17, nuclear: 0, gas: 53, coal: 153, oil: 3 },
  { country: 'AUS', year: 2022, solar: 33, wind: 31, hydro: 14, nuclear: 0, gas: 55, coal: 147, oil: 3 },
  { country: 'AUS', year: 2023, solar: 43, wind: 37, hydro: 16, nuclear: 0, gas: 53, coal: 136, oil: 3 },
  // South Africa
  { country: 'ZAF', year: 2018, solar: 2,  wind: 5,  hydro: 3, nuclear: 15, gas: 1,  coal: 215, oil: 3 },
  { country: 'ZAF', year: 2019, solar: 3,  wind: 6,  hydro: 3, nuclear: 14, gas: 1,  coal: 212, oil: 3 },
  { country: 'ZAF', year: 2020, solar: 4,  wind: 7,  hydro: 3, nuclear: 15, gas: 2,  coal: 194, oil: 3 },
  { country: 'ZAF', year: 2021, solar: 5,  wind: 8,  hydro: 2, nuclear: 14, gas: 2,  coal: 203, oil: 3 },
  { country: 'ZAF', year: 2022, solar: 6,  wind: 9,  hydro: 2, nuclear: 14, gas: 2,  coal: 198, oil: 3 },
  { country: 'ZAF', year: 2023, solar: 8,  wind: 11, hydro: 2, nuclear: 13, gas: 3,  coal: 192, oil: 3 },
  // Russia
  { country: 'RUS', year: 2018, solar: 1,  wind: 1,  hydro: 185, nuclear: 204, gas: 510, coal: 173, oil: 33 },
  { country: 'RUS', year: 2019, solar: 1,  wind: 1,  hydro: 191, nuclear: 209, gas: 517, coal: 175, oil: 33 },
  { country: 'RUS', year: 2020, solar: 2,  wind: 2,  hydro: 197, nuclear: 216, gas: 487, coal: 153, oil: 30 },
  { country: 'RUS', year: 2021, solar: 2,  wind: 2,  hydro: 199, nuclear: 222, gas: 529, coal: 178, oil: 32 },
  { country: 'RUS', year: 2022, solar: 3,  wind: 3,  hydro: 188, nuclear: 224, gas: 520, coal: 178, oil: 31 },
  { country: 'RUS', year: 2023, solar: 4,  wind: 4,  hydro: 195, nuclear: 228, gas: 530, coal: 180, oil: 30 },
  // Canada
  { country: 'CAN', year: 2018, solar: 4,  wind: 34, hydro: 380, nuclear: 98, gas: 71, coal: 48, oil: 9 },
  { country: 'CAN', year: 2019, solar: 5,  wind: 36, hydro: 391, nuclear: 98, gas: 72, coal: 42, oil: 9 },
  { country: 'CAN', year: 2020, solar: 5,  wind: 37, hydro: 390, nuclear: 93, gas: 70, coal: 35, oil: 8 },
  { country: 'CAN', year: 2021, solar: 6,  wind: 42, hydro: 381, nuclear: 96, gas: 75, coal: 37, oil: 9 },
  { country: 'CAN', year: 2022, solar: 7,  wind: 48, hydro: 392, nuclear: 97, gas: 77, coal: 34, oil: 9 },
  { country: 'CAN', year: 2023, solar: 9,  wind: 55, hydro: 395, nuclear: 97, gas: 78, coal: 30, oil: 9 },
];

// ─── Flatten into EnergyRecord[] ──────────────────────────────────────────────
function buildRecords(): EnergyRecord[] {
  const records: EnergyRecord[] = [];
  const sources: EnergySource[] = ['solar', 'wind', 'hydro', 'nuclear', 'gas', 'coal', 'oil'];

  for (const row of RAW_DATA) {
    const totalGeneration = sources.reduce((sum, s) => sum + row[s], 0);
    for (const source of sources) {
      const gen = row[source];
      records.push({
        country: row.country,
        year: row.year,
        source,
        generation_twh: gen,
        share_pct: totalGeneration > 0 ? (gen / totalGeneration) * 100 : 0,
      });
    }
  }
  return records;
}

// ─── Country-Year Summaries ───────────────────────────────────────────────────
const SUMMARIES: CountryYearSummary[] = [
  // USA
  { country: 'USA', year: 2018, total_consumption_twh: 4106, renewable_share_pct: 17.6, co2_emissions_mt: 5269, co2_per_capita: 16.1, population_m: 327,  electricity_access_pct: 100, gdp_per_capita: 62855 },
  { country: 'USA', year: 2019, total_consumption_twh: 4100, renewable_share_pct: 18.5, co2_emissions_mt: 5130, co2_per_capita: 15.5, population_m: 329,  electricity_access_pct: 100, gdp_per_capita: 65118 },
  { country: 'USA', year: 2020, total_consumption_twh: 3966, renewable_share_pct: 21.1, co2_emissions_mt: 4714, co2_per_capita: 14.2, population_m: 331,  electricity_access_pct: 100, gdp_per_capita: 63531 },
  { country: 'USA', year: 2021, total_consumption_twh: 4125, renewable_share_pct: 21.1, co2_emissions_mt: 5033, co2_per_capita: 15.2, population_m: 332,  electricity_access_pct: 100, gdp_per_capita: 70249 },
  { country: 'USA', year: 2022, total_consumption_twh: 4264, renewable_share_pct: 22.5, co2_emissions_mt: 4979, co2_per_capita: 14.9, population_m: 333,  electricity_access_pct: 100, gdp_per_capita: 76330 },
  { country: 'USA', year: 2023, total_consumption_twh: 4209, renewable_share_pct: 23.9, co2_emissions_mt: 4900, co2_per_capita: 14.6, population_m: 335,  electricity_access_pct: 100, gdp_per_capita: 80035 },
  // China
  { country: 'CHN', year: 2018, total_consumption_twh: 6890, renewable_share_pct: 26.6, co2_emissions_mt: 9842, co2_per_capita: 7.05, population_m: 1395, electricity_access_pct: 100, gdp_per_capita: 9977  },
  { country: 'CHN', year: 2019, total_consumption_twh: 7167, renewable_share_pct: 27.6, co2_emissions_mt: 10174,co2_per_capita: 7.26, population_m: 1400, electricity_access_pct: 100, gdp_per_capita: 10262 },
  { country: 'CHN', year: 2020, total_consumption_twh: 7511, renewable_share_pct: 28.4, co2_emissions_mt: 10668,co2_per_capita: 7.59, population_m: 1411, electricity_access_pct: 100, gdp_per_capita: 10500 },
  { country: 'CHN', year: 2021, total_consumption_twh: 8312, renewable_share_pct: 29.3, co2_emissions_mt: 11472,co2_per_capita: 8.10, population_m: 1412, electricity_access_pct: 100, gdp_per_capita: 12556 },
  { country: 'CHN', year: 2022, total_consumption_twh: 8570, renewable_share_pct: 31.3, co2_emissions_mt: 11397,co2_per_capita: 8.08, population_m: 1412, electricity_access_pct: 100, gdp_per_capita: 12720 },
  { country: 'CHN', year: 2023, total_consumption_twh: 9200, renewable_share_pct: 33.5, co2_emissions_mt: 11600,co2_per_capita: 8.22, population_m: 1409, electricity_access_pct: 100, gdp_per_capita: 13300 },
  // India
  { country: 'IND', year: 2018, total_consumption_twh: 1417, renewable_share_pct: 20.5, co2_emissions_mt: 2299, co2_per_capita: 1.67, population_m: 1353, electricity_access_pct: 92,  gdp_per_capita: 2016  },
  { country: 'IND', year: 2019, total_consumption_twh: 1566, renewable_share_pct: 22.0, co2_emissions_mt: 2455, co2_per_capita: 1.76, population_m: 1367, electricity_access_pct: 95,  gdp_per_capita: 2100  },
  { country: 'IND', year: 2020, total_consumption_twh: 1476, renewable_share_pct: 23.7, co2_emissions_mt: 2228, co2_per_capita: 1.58, population_m: 1380, electricity_access_pct: 97,  gdp_per_capita: 1930  },
  { country: 'IND', year: 2021, total_consumption_twh: 1657, renewable_share_pct: 21.5, co2_emissions_mt: 2637, co2_per_capita: 1.86, population_m: 1393, electricity_access_pct: 99,  gdp_per_capita: 2277  },
  { country: 'IND', year: 2022, total_consumption_twh: 1808, renewable_share_pct: 22.5, co2_emissions_mt: 2830, co2_per_capita: 1.98, population_m: 1407, electricity_access_pct: 100, gdp_per_capita: 2388  },
  { country: 'IND', year: 2023, total_consumption_twh: 1900, renewable_share_pct: 22.8, co2_emissions_mt: 3000, co2_per_capita: 2.10, population_m: 1428, electricity_access_pct: 100, gdp_per_capita: 2500  },
  // Germany
  { country: 'DEU', year: 2018, total_consumption_twh: 558, renewable_share_pct: 39.4, co2_emissions_mt: 739, co2_per_capita: 8.93, population_m: 82.9, electricity_access_pct: 100, gdp_per_capita: 47603 },
  { country: 'DEU', year: 2019, total_consumption_twh: 546, renewable_share_pct: 44.3, co2_emissions_mt: 683, co2_per_capita: 8.21, population_m: 83.1, electricity_access_pct: 100, gdp_per_capita: 46468 },
  { country: 'DEU', year: 2020, total_consumption_twh: 511, renewable_share_pct: 47.9, co2_emissions_mt: 617, co2_per_capita: 7.38, population_m: 83.2, electricity_access_pct: 100, gdp_per_capita: 45723 },
  { country: 'DEU', year: 2021, total_consumption_twh: 519, renewable_share_pct: 43.6, co2_emissions_mt: 675, co2_per_capita: 8.06, population_m: 83.2, electricity_access_pct: 100, gdp_per_capita: 50791 },
  { country: 'DEU', year: 2022, total_consumption_twh: 500, renewable_share_pct: 47.7, co2_emissions_mt: 648, co2_per_capita: 7.73, population_m: 84.1, electricity_access_pct: 100, gdp_per_capita: 51203 },
  { country: 'DEU', year: 2023, total_consumption_twh: 456, renewable_share_pct: 59.5, co2_emissions_mt: 570, co2_per_capita: 6.77, population_m: 84.4, electricity_access_pct: 100, gdp_per_capita: 54308 },
  // Brazil
  { country: 'BRA', year: 2018, total_consumption_twh: 567, renewable_share_pct: 77.2, co2_emissions_mt: 427, co2_per_capita: 2.02, population_m: 209.5, electricity_access_pct: 99.5, gdp_per_capita: 8968  },
  { country: 'BRA', year: 2019, total_consumption_twh: 612, renewable_share_pct: 79.3, co2_emissions_mt: 450, co2_per_capita: 2.12, population_m: 211.8, electricity_access_pct: 99.7, gdp_per_capita: 8811  },
  { country: 'BRA', year: 2020, total_consumption_twh: 591, renewable_share_pct: 80.5, co2_emissions_mt: 413, co2_per_capita: 1.93, population_m: 213.2, electricity_access_pct: 99.8, gdp_per_capita: 7507  },
  { country: 'BRA', year: 2021, total_consumption_twh: 609, renewable_share_pct: 79.8, co2_emissions_mt: 487, co2_per_capita: 2.27, population_m: 214.3, electricity_access_pct: 99.9, gdp_per_capita: 7519  },
  { country: 'BRA', year: 2022, total_consumption_twh: 670, renewable_share_pct: 82.5, co2_emissions_mt: 478, co2_per_capita: 2.22, population_m: 215.3, electricity_access_pct: 100,  gdp_per_capita: 8918  },
  { country: 'BRA', year: 2023, total_consumption_twh: 713, renewable_share_pct: 87.0, co2_emissions_mt: 490, co2_per_capita: 2.27, population_m: 216.0, electricity_access_pct: 100,  gdp_per_capita: 9000  },
  // Japan
  { country: 'JPN', year: 2018, total_consumption_twh: 984, renewable_share_pct: 24.6, co2_emissions_mt: 1086, co2_per_capita: 8.59, population_m: 126.4, electricity_access_pct: 100, gdp_per_capita: 39307 },
  { country: 'JPN', year: 2019, total_consumption_twh: 963, renewable_share_pct: 25.2, co2_emissions_mt: 1073, co2_per_capita: 8.51, population_m: 126.2, electricity_access_pct: 100, gdp_per_capita: 40247 },
  { country: 'JPN', year: 2020, total_consumption_twh: 917, renewable_share_pct: 27.2, co2_emissions_mt: 1028, co2_per_capita: 8.18, population_m: 125.7, electricity_access_pct: 100, gdp_per_capita: 40146 },
  { country: 'JPN', year: 2021, total_consumption_twh: 1010, renewable_share_pct: 24.6, co2_emissions_mt: 1063, co2_per_capita: 8.49, population_m: 125.5, electricity_access_pct: 100, gdp_per_capita: 39340 },
  { country: 'JPN', year: 2022, total_consumption_twh: 998,  renewable_share_pct: 23.9, co2_emissions_mt: 1060, co2_per_capita: 8.50, population_m: 124.9, electricity_access_pct: 100, gdp_per_capita: 33815 },
  { country: 'JPN', year: 2023, total_consumption_twh: 967,  renewable_share_pct: 24.3, co2_emissions_mt: 1000, co2_per_capita: 8.05, population_m: 124.5, electricity_access_pct: 100, gdp_per_capita: 33815 },
  // UK
  { country: 'GBR', year: 2018, total_consumption_twh: 301, renewable_share_pct: 37.6, co2_emissions_mt: 370, co2_per_capita: 5.57, population_m: 66.4, electricity_access_pct: 100, gdp_per_capita: 42944 },
  { country: 'GBR', year: 2019, total_consumption_twh: 288, renewable_share_pct: 43.8, co2_emissions_mt: 355, co2_per_capita: 5.31, population_m: 66.8, electricity_access_pct: 100, gdp_per_capita: 42354 },
  { country: 'GBR', year: 2020, total_consumption_twh: 267, renewable_share_pct: 48.2, co2_emissions_mt: 318, co2_per_capita: 4.74, population_m: 67.1, electricity_access_pct: 100, gdp_per_capita: 40284 },
  { country: 'GBR', year: 2021, total_consumption_twh: 276, renewable_share_pct: 43.2, co2_emissions_mt: 340, co2_per_capita: 5.05, population_m: 67.2, electricity_access_pct: 100, gdp_per_capita: 46510 },
  { country: 'GBR', year: 2022, total_consumption_twh: 270, renewable_share_pct: 51.0, co2_emissions_mt: 333, co2_per_capita: 4.93, population_m: 67.6, electricity_access_pct: 100, gdp_per_capita: 45850 },
  { country: 'GBR', year: 2023, total_consumption_twh: 245, renewable_share_pct: 50.0, co2_emissions_mt: 293, co2_per_capita: 4.32, population_m: 67.7, electricity_access_pct: 100, gdp_per_capita: 46125 },
  // France
  { country: 'FRA', year: 2018, total_consumption_twh: 551, renewable_share_pct: 21.8, co2_emissions_mt: 327, co2_per_capita: 4.87, population_m: 67.2, electricity_access_pct: 100, gdp_per_capita: 41463 },
  { country: 'FRA', year: 2019, total_consumption_twh: 534, renewable_share_pct: 25.0, co2_emissions_mt: 323, co2_per_capita: 4.80, population_m: 67.4, electricity_access_pct: 100, gdp_per_capita: 40494 },
  { country: 'FRA', year: 2020, total_consumption_twh: 504, renewable_share_pct: 27.7, co2_emissions_mt: 288, co2_per_capita: 4.27, population_m: 67.5, electricity_access_pct: 100, gdp_per_capita: 38625 },
  { country: 'FRA', year: 2021, total_consumption_twh: 523, renewable_share_pct: 24.5, co2_emissions_mt: 308, co2_per_capita: 4.56, population_m: 67.7, electricity_access_pct: 100, gdp_per_capita: 43518 },
  { country: 'FRA', year: 2022, total_consumption_twh: 468, renewable_share_pct: 27.2, co2_emissions_mt: 296, co2_per_capita: 4.37, population_m: 67.9, electricity_access_pct: 100, gdp_per_capita: 40886 },
  { country: 'FRA', year: 2023, total_consumption_twh: 487, renewable_share_pct: 31.2, co2_emissions_mt: 284, co2_per_capita: 4.18, population_m: 68.0, electricity_access_pct: 100, gdp_per_capita: 43700 },
  // Australia
  { country: 'AUS', year: 2018, total_consumption_twh: 268, renewable_share_pct: 17.2, co2_emissions_mt: 419, co2_per_capita: 16.7, population_m: 25.1, electricity_access_pct: 100, gdp_per_capita: 57374 },
  { country: 'AUS', year: 2019, total_consumption_twh: 265, renewable_share_pct: 18.7, co2_emissions_mt: 407, co2_per_capita: 16.0, population_m: 25.4, electricity_access_pct: 100, gdp_per_capita: 54907 },
  { country: 'AUS', year: 2020, total_consumption_twh: 264, renewable_share_pct: 21.9, co2_emissions_mt: 393, co2_per_capita: 15.3, population_m: 25.7, electricity_access_pct: 100, gdp_per_capita: 52835 },
  { country: 'AUS', year: 2021, total_consumption_twh: 278, renewable_share_pct: 24.8, co2_emissions_mt: 398, co2_per_capita: 15.4, population_m: 25.8, electricity_access_pct: 100, gdp_per_capita: 60443 },
  { country: 'AUS', year: 2022, total_consumption_twh: 283, renewable_share_pct: 27.6, co2_emissions_mt: 395, co2_per_capita: 15.2, population_m: 26.1, electricity_access_pct: 100, gdp_per_capita: 65099 },
  { country: 'AUS', year: 2023, total_consumption_twh: 288, renewable_share_pct: 32.9, co2_emissions_mt: 390, co2_per_capita: 14.8, population_m: 26.5, electricity_access_pct: 100, gdp_per_capita: 64700 },
  // South Africa
  { country: 'ZAF', year: 2018, total_consumption_twh: 244, renewable_share_pct: 10.2, co2_emissions_mt: 429, co2_per_capita: 7.36, population_m: 57.8, electricity_access_pct: 84.2, gdp_per_capita: 6374  },
  { country: 'ZAF', year: 2019, total_consumption_twh: 238, renewable_share_pct: 11.0, co2_emissions_mt: 418, co2_per_capita: 7.10, population_m: 58.6, electricity_access_pct: 85.3, gdp_per_capita: 6001  },
  { country: 'ZAF', year: 2020, total_consumption_twh: 221, renewable_share_pct: 13.2, co2_emissions_mt: 368, co2_per_capita: 6.17, population_m: 59.3, electricity_access_pct: 86.0, gdp_per_capita: 5090  },
  { country: 'ZAF', year: 2021, total_consumption_twh: 232, renewable_share_pct: 13.5, co2_emissions_mt: 392, co2_per_capita: 6.53, population_m: 59.8, electricity_access_pct: 86.5, gdp_per_capita: 7055  },
  { country: 'ZAF', year: 2022, total_consumption_twh: 233, renewable_share_pct: 13.8, co2_emissions_mt: 388, co2_per_capita: 6.42, population_m: 60.4, electricity_access_pct: 87.0, gdp_per_capita: 6740  },
  { country: 'ZAF', year: 2023, total_consumption_twh: 228, renewable_share_pct: 14.5, co2_emissions_mt: 375, co2_per_capita: 6.17, population_m: 60.9, electricity_access_pct: 88.0, gdp_per_capita: 6800  },
  // Russia
  { country: 'RUS', year: 2018, total_consumption_twh: 1107, renewable_share_pct: 17.8, co2_emissions_mt: 1587, co2_per_capita: 10.9, population_m: 144.5, electricity_access_pct: 100, gdp_per_capita: 11289 },
  { country: 'RUS', year: 2019, total_consumption_twh: 1117, renewable_share_pct: 18.2, co2_emissions_mt: 1611, co2_per_capita: 11.1, population_m: 144.4, electricity_access_pct: 100, gdp_per_capita: 11585 },
  { country: 'RUS', year: 2020, total_consumption_twh: 1087, renewable_share_pct: 19.1, co2_emissions_mt: 1534, co2_per_capita: 10.6, population_m: 144.1, electricity_access_pct: 100, gdp_per_capita: 10127 },
  { country: 'RUS', year: 2021, total_consumption_twh: 1162, renewable_share_pct: 18.5, co2_emissions_mt: 1672, co2_per_capita: 11.6, population_m: 145.5, electricity_access_pct: 100, gdp_per_capita: 12195 },
  { country: 'RUS', year: 2022, total_consumption_twh: 1145, renewable_share_pct: 18.0, co2_emissions_mt: 1620, co2_per_capita: 11.3, population_m: 144.7, electricity_access_pct: 100, gdp_per_capita: 12260 },
  { country: 'RUS', year: 2023, total_consumption_twh: 1171, renewable_share_pct: 18.5, co2_emissions_mt: 1640, co2_per_capita: 11.4, population_m: 144.4, electricity_access_pct: 100, gdp_per_capita: 12650 },
  // Canada
  { country: 'CAN', year: 2018, total_consumption_twh: 644, renewable_share_pct: 81.0, co2_emissions_mt: 573, co2_per_capita: 15.6, population_m: 37.1, electricity_access_pct: 100, gdp_per_capita: 46213 },
  { country: 'CAN', year: 2019, total_consumption_twh: 653, renewable_share_pct: 82.0, co2_emissions_mt: 580, co2_per_capita: 15.7, population_m: 37.6, electricity_access_pct: 100, gdp_per_capita: 46195 },
  { country: 'CAN', year: 2020, total_consumption_twh: 603, renewable_share_pct: 84.0, co2_emissions_mt: 524, co2_per_capita: 14.0, population_m: 37.7, electricity_access_pct: 100, gdp_per_capita: 43242 },
  { country: 'CAN', year: 2021, total_consumption_twh: 641, renewable_share_pct: 83.0, co2_emissions_mt: 565, co2_per_capita: 14.9, population_m: 38.2, electricity_access_pct: 100, gdp_per_capita: 52051 },
  { country: 'CAN', year: 2022, total_consumption_twh: 657, renewable_share_pct: 84.0, co2_emissions_mt: 573, co2_per_capita: 14.9, population_m: 38.9, electricity_access_pct: 100, gdp_per_capita: 55658 },
  { country: 'CAN', year: 2023, total_consumption_twh: 673, renewable_share_pct: 84.5, co2_emissions_mt: 562, co2_per_capita: 14.5, population_m: 40.1, electricity_access_pct: 100, gdp_per_capita: 54000 },
];

// ─── Public API ───────────────────────────────────────────────────────────────
export const energyRecords: EnergyRecord[] = buildRecords();
export const countrySummaries: CountryYearSummary[] = SUMMARIES;

export const YEARS = [2018, 2019, 2020, 2021, 2022, 2023] as const;
export type Year = typeof YEARS[number];

export function getCountryInfo() {
  return (Object.entries(COUNTRY_NAMES) as [CountryCode, string][]).map(([code, name]) => ({
    code,
    name,
    flag: getCountryFlag(code),
    coords: COUNTRY_COORDS[code],
  }));
}

export function getEnergyByCountryYear(
  country?: string,
  year?: number
): EnergyRecord[] {
  return energyRecords.filter(r =>
    (!country || country === 'ALL' || r.country === country) &&
    (!year || r.year === year)
  );
}

export function getSummaryByCountryYear(
  country?: string,
  year?: number
): CountryYearSummary[] {
  return countrySummaries.filter(s =>
    (!country || country === 'ALL' || s.country === country) &&
    (!year || s.year === year)
  );
}

export function getRenewablesByCountry(country?: string): EnergyRecord[] {
  const renewableSources: EnergySource[] = ['solar', 'wind', 'hydro', 'nuclear'];
  return energyRecords.filter(r =>
    (!country || country === 'ALL' || r.country === country) &&
    renewableSources.includes(r.source)
  );
}

export function getEmissionsByYear(year?: number): CountryYearSummary[] {
  return countrySummaries.filter(s => !year || s.year === year);
}

export function getLatestSummary(country: CountryCode): CountryYearSummary | undefined {
  return countrySummaries
    .filter(s => s.country === country)
    .sort((a, b) => b.year - a.year)[0];
}

export function getGlobalKPIs(year: number) {
  const summaries = getSummaryByCountryYear(undefined, year);
  const totalConsumption = summaries.reduce((s, r) => s + r.total_consumption_twh, 0);
  const totalEmissions = summaries.reduce((s, r) => s + r.co2_emissions_mt, 0);
  const avgRenewable = summaries.reduce((s, r) => s + r.renewable_share_pct, 0) / summaries.length;
  const avgAccess = summaries.reduce((s, r) => s + r.electricity_access_pct, 0) / summaries.length;
  return { totalConsumption, totalEmissions, avgRenewable, avgAccess };
}
