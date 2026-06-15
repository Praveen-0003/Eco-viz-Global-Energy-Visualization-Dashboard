import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, RadarChart, Radar, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, Cell,
} from 'recharts';
import { useFilters } from '../components/providers/FiltersContext';
import { getSummaryByCountryYear } from '../lib/energyData';
import { COUNTRY_CODES, COUNTRY_NAMES } from '../types/energy';
import type { CountryCode } from '../types/energy';
import { getCountryFlag } from '../lib/utils';

const PALETTE = ['#10b981', '#6366f1', '#f59e0b', '#f43f5e', '#4cc9f0'];

const ChartTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card px-3.5 py-2.5 pointer-events-none" style={{ minWidth: 140 }}>
      <p className="font-semibold mb-1.5 text-[12px]" style={{ color: 'var(--primary-light)', fontFamily: 'Space Grotesk' }}>{label}</p>
      {payload.map((e: any) => (
        <div key={e.dataKey} className="flex items-center gap-2 text-[11px] my-0.5">
          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: e.color ?? e.fill }} />
          <span style={{ color: 'var(--text-muted)' }}>
            {COUNTRY_NAMES[e.dataKey as CountryCode] ?? e.name}:
          </span>
          <span className="font-medium ml-auto" style={{ color: 'var(--text-primary)' }}>
            {typeof e.value === 'number' ? e.value.toFixed(1) : e.value}
          </span>
        </div>
      ))}
    </div>
  );
};

export default function Countries() {
  const { filters, toggleCompareCountry } = useFilters();
  const { compareCountries } = filters;

  const summaries = useMemo(() => getSummaryByCountryYear(undefined, filters.year), [filters.year]);
  const compareData = useMemo(() => summaries.filter(s => compareCountries.includes(s.country)), [summaries, compareCountries]);

  const barData = [
    { metric: 'Renewable %', ...Object.fromEntries(compareData.map(s => [s.country, s.renewable_share_pct])) },
    { metric: 'CO₂/cap (t)',  ...Object.fromEntries(compareData.map(s => [s.country, s.co2_per_capita])) },
    { metric: 'Access %',     ...Object.fromEntries(compareData.map(s => [s.country, s.electricity_access_pct])) },
  ];

  const radarData = ['Renewable', 'Elec. Access', 'Low CO₂', 'Consumption', 'GDP'].map(metric => {
    const maxConsumption = Math.max(...summaries.map(s => s.total_consumption_twh));
    const maxGDP  = Math.max(...summaries.map(s => s.gdp_per_capita));
    const maxCO2  = Math.max(...summaries.map(s => s.co2_per_capita));
    const obj: Record<string, number | string> = { metric };
    compareData.forEach(s => {
      const map: Record<string, number> = {
        'Renewable':   s.renewable_share_pct,
        'Elec. Access': s.electricity_access_pct,
        'Low CO₂':     100 - (s.co2_per_capita / maxCO2) * 100,
        'Consumption': (s.total_consumption_twh / maxConsumption) * 100,
        'GDP':         (s.gdp_per_capita / maxGDP) * 100,
      };
      obj[s.country] = map[metric];
    });
    return obj;
  });

  return (
    <div className="page-container space-y-6">
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
          Country <span className="gradient-text">Comparison</span>
        </h1>
        <p className="text-[13px] mt-1" style={{ color: 'var(--text-muted)' }}>
          Select up to 5 countries to compare side-by-side
        </p>
      </motion.div>

      {/* Selector */}
      <motion.div
        initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="glass-card p-4"
      >
        <p className="text-[11px] font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--text-muted)' }}>
          Select Countries ({compareCountries.length}/5)
        </p>
        <div className="flex flex-wrap gap-2">
          {COUNTRY_CODES.map(code => {
            const selected = compareCountries.includes(code);
            const idx = compareCountries.indexOf(code);
            return (
              <button
                key={code}
                onClick={() => toggleCompareCountry(code)}
                disabled={!selected && compareCountries.length >= 5}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium transition-all"
                style={selected
                  ? { background: PALETTE[idx] ?? PALETTE[0], color: '#fff', boxShadow: `0 2px 8px ${PALETTE[idx] ?? PALETTE[0]}40` }
                  : { background: 'var(--bg-overlay)', color: 'var(--text-muted)', border: '1px solid var(--divider)' }
                }
              >
                {getCountryFlag(code)} {COUNTRY_NAMES[code]}
              </button>
            );
          })}
        </div>
      </motion.div>

      {compareCountries.length === 0 ? (
        <div className="glass-card p-12 text-center" style={{ color: 'var(--text-muted)' }}>
          <p className="text-2xl mb-3">🌐</p>
          <p className="text-sm">Select at least one country to start comparing</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Grouped bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="glass-card p-5"
          >
            <h2 className="section-title mb-1">Key Metrics</h2>
            <p className="text-[12px] mb-4" style={{ color: 'var(--text-muted)' }}>{filters.year}</p>
            <div style={{ height: 280, minHeight: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} margin={{ top: 5, right: 8, left: -15, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="metric" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip content={<ChartTooltip />} />
                  <Legend
                    iconType="circle" iconSize={8}
                    formatter={(v: string) => (
                      <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>
                        {getCountryFlag(v as CountryCode)} {COUNTRY_NAMES[v as CountryCode] ?? v}
                      </span>
                    )}
                  />
                  {compareData.map((s, i) => (
                    <Bar key={s.country} dataKey={s.country} fill={PALETTE[i]} radius={[4, 4, 0, 0]} maxBarSize={28} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Radar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="glass-card p-5"
          >
            <h2 className="section-title mb-1">Multi-Dimension Radar</h2>
            <p className="text-[12px] mb-4" style={{ color: 'var(--text-muted)' }}>Normalized scores · {filters.year}</p>
            <div style={{ height: 280, minHeight: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="var(--divider)" />
                  <PolarAngleAxis dataKey="metric" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                  {compareData.map((s, i) => (
                    <Radar key={s.country} name={COUNTRY_NAMES[s.country]}
                      dataKey={s.country} stroke={PALETTE[i]} fill={PALETTE[i]} fillOpacity={0.12} strokeWidth={2} />
                  ))}
                  <Legend iconType="circle" iconSize={8}
                    formatter={(v: string) => <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>{v}</span>} />
                  <Tooltip content={<ChartTooltip />} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
            className="glass-card p-5 lg:col-span-2"
          >
            <h2 className="section-title mb-4">Full Stats · {filters.year}</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-[11px] uppercase tracking-widest text-left"
                      style={{ borderColor: 'var(--divider)', color: 'var(--text-muted)' }}>
                    <th className="pb-3 pr-4 font-semibold">Country</th>
                    <th className="pb-3 px-3 text-right font-semibold">Consumption</th>
                    <th className="pb-3 px-3 text-right font-semibold">Renewable %</th>
                    <th className="pb-3 px-3 text-right font-semibold">CO₂ Total</th>
                    <th className="pb-3 px-3 text-right font-semibold">CO₂/cap</th>
                    <th className="pb-3 px-3 text-right font-semibold">Access</th>
                    <th className="pb-3 pl-3 text-right font-semibold">GDP/cap</th>
                  </tr>
                </thead>
                <tbody>
                  {compareData.map((s, i) => (
                    <tr key={s.country} className="text-[13px] border-b transition-colors hover:bg-white/[0.02]"
                        style={{ borderColor: 'var(--divider)' }}>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: PALETTE[i] }} />
                          <span>{getCountryFlag(s.country)}</span>
                          <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{COUNTRY_NAMES[s.country]}</span>
                        </div>
                      </td>
                      <td className="text-right px-3" style={{ color: 'var(--text-muted)' }}>{s.total_consumption_twh.toLocaleString()} TWh</td>
                      <td className="text-right px-3 font-semibold" style={{ color: PALETTE[i] }}>{s.renewable_share_pct.toFixed(1)}%</td>
                      <td className="text-right px-3" style={{ color: 'var(--text-muted)' }}>{s.co2_emissions_mt.toLocaleString()} Mt</td>
                      <td className="text-right px-3" style={{ color: 'var(--danger)' }}>{s.co2_per_capita.toFixed(1)} t</td>
                      <td className="text-right px-3" style={{ color: s.electricity_access_pct < 100 ? 'var(--amber)' : 'var(--primary-light)' }}>
                        {s.electricity_access_pct}%
                      </td>
                      <td className="text-right pl-3" style={{ color: 'var(--text-muted)' }}>${s.gdp_per_capita.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
