import React, { useMemo, Suspense } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { useFilters } from '../components/providers/FiltersContext';
import { getSummaryByCountryYear, YEARS } from '../lib/energyData';
import { COUNTRY_NAMES } from '../types/energy';
import type { CountryCode } from '../types/energy';
import { getCountryFlag } from '../lib/utils';
import WorldMap from '../components/map/WorldMap';

const ChartTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card px-3.5 py-2.5 pointer-events-none" style={{ minWidth: 140 }}>
      <p className="font-semibold mb-1.5 text-[12px]" style={{ color: 'var(--primary-light)', fontFamily: 'Space Grotesk' }}>{label}</p>
      {payload.map((e: any) => (
        <div key={e.dataKey} className="flex items-center gap-2 text-[11px] my-0.5">
          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: e.color ?? e.fill }} />
          <span style={{ color: 'var(--text-muted)' }}>{e.name}:</span>
          <span className="font-medium ml-auto" style={{ color: 'var(--text-primary)' }}>
            {typeof e.value === 'number' ? e.value.toFixed(2) : e.value}
          </span>
        </div>
      ))}
    </div>
  );
};

export default function Emissions() {
  const { filters } = useFilters();

  const yearSummaries = useMemo(() =>
    getSummaryByCountryYear(undefined, filters.year)
      .sort((a, b) => b.co2_emissions_mt - a.co2_emissions_mt),
    [filters.year]);

  const mapData = useMemo(() =>
    yearSummaries.map(s => ({ country: s.country, value: s.co2_per_capita })),
    [yearSummaries]);

  const trendData = useMemo(() =>
    YEARS.map(year => {
      const sums = getSummaryByCountryYear(undefined, year);
      return {
        year,
        total:     parseFloat((sums.reduce((s, r) => s + r.co2_emissions_mt, 0) / 1000).toFixed(2)),
        perCapita: parseFloat((sums.reduce((s, r) => s + r.co2_per_capita, 0) / sums.length).toFixed(2)),
      };
    }), []);

  const accessData = useMemo(() =>
    getSummaryByCountryYear(undefined, filters.year)
      .sort((a, b) => a.electricity_access_pct - b.electricity_access_pct)
      .map(s => ({
        name: COUNTRY_NAMES[s.country].slice(0, 3).toUpperCase(),
        access: s.electricity_access_pct,
        country: s.country,
        flag: getCountryFlag(s.country),
      })), [filters.year]);

  return (
    <div className="page-container space-y-6">
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
          Emissions <span className="gradient-text-accent">& Access</span>
        </h1>
        <p className="text-[13px] mt-1" style={{ color: 'var(--text-muted)' }}>
          CO₂ per capita, total emissions, electricity access
        </p>
      </motion.div>

      {/* Choropleth map */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="glass-card p-5"
      >
        <h2 className="section-title mb-1">CO₂ per Capita Map · {filters.year}</h2>
        <p className="text-[12px] mb-4" style={{ color: 'var(--text-muted)' }}>
          Darker = higher emissions per person
        </p>
        <div style={{ height: 320, minHeight: 320 }}>
          <Suspense fallback={<div className="h-full shimmer rounded-xl" />}>
            <WorldMap data={mapData} colorScale={['#1a2332', '#f43f5e']} />
          </Suspense>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Horizontal bar ranking */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="glass-card p-5"
        >
          <h2 className="section-title mb-1">Emissions Ranking</h2>
          <p className="text-[12px] mb-4" style={{ color: 'var(--text-muted)' }}>{filters.year} · MtCO₂</p>
          <div style={{ height: 280, minHeight: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={yearSummaries.map(s => ({
                  name: COUNTRY_NAMES[s.country].slice(0, 3).toUpperCase(),
                  emissions: s.co2_emissions_mt,
                }))}
                layout="vertical"
                margin={{ top: 0, right: 30, left: 30, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" unit=" Mt" tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={30} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="emissions" name="CO₂ (Mt)" radius={[0, 5, 5, 0]}>
                  {yearSummaries.map((s, i) => {
                    const t = 1 - i / yearSummaries.length;
                    const r = Math.round(220 + t * 24);
                    const g = Math.round(28 + t * 30);
                    const b = Math.round(60 + t * 20);
                    return <Cell key={s.country} fill={`rgba(${r},${g},${b},${0.55 + t * 0.45})`} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* CO2 trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="glass-card p-5"
        >
          <h2 className="section-title mb-1">Global CO₂ Trend</h2>
          <p className="text-[12px] mb-4" style={{ color: 'var(--text-muted)' }}>Total Gt & per capita avg</p>
          <div style={{ height: 280, minHeight: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 5, right: 8, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="left"  tick={{ fontSize: 10 }} unit=" Gt" />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10 }} unit=" t" />
                <Tooltip content={<ChartTooltip />} />
                <Line yAxisId="left"  type="monotone" dataKey="total"     name="Total (Gt)"   stroke="#f43f5e" strokeWidth={2.5} dot={{ r: 4, fill: '#f43f5e', strokeWidth: 0 }} />
                <Line yAxisId="right" type="monotone" dataKey="perCapita" name="Per cap (t)"   stroke="#f59e0b" strokeWidth={2} strokeDasharray="5 3" dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Electricity access */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="glass-card p-5 lg:col-span-2"
        >
          <h2 className="section-title mb-1">Electricity Access · {filters.year}</h2>
          <p className="text-[12px] mb-4" style={{ color: 'var(--text-muted)' }}>Population with electricity access</p>
          <div style={{ height: 220, minHeight: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={accessData} margin={{ top: 5, right: 8, left: -15, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 10 }} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="access" name="Access %" radius={[5, 5, 0, 0]} maxBarSize={40}>
                  {accessData.map(d => (
                    <Cell key={d.country}
                      fill={d.access < 100 ? '#f59e0b' : '#10b981'}
                      fillOpacity={0.8}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center gap-6 mt-3">
            <div className="flex items-center gap-2 text-[11px]" style={{ color: 'var(--text-muted)' }}>
              <div className="w-3 h-3 rounded-sm" style={{ background: '#10b981' }} /> Full access (100%)
            </div>
            <div className="flex items-center gap-2 text-[11px]" style={{ color: 'var(--text-muted)' }}>
              <div className="w-3 h-3 rounded-sm" style={{ background: '#f59e0b' }} /> Partial (&lt;100%)
            </div>
          </div>
        </motion.div>
      </div>

      {/* Rankings table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
        className="glass-card p-5"
      >
        <h2 className="section-title mb-4">Emissions Table · {filters.year}</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-[11px] uppercase tracking-widest text-left border-b"
                  style={{ borderColor: 'var(--divider)', color: 'var(--text-muted)' }}>
                <th className="pb-3 pr-2 font-semibold w-6">#</th>
                <th className="pb-3 pl-2 font-semibold">Country</th>
                <th className="pb-3 px-3 text-right font-semibold">CO₂ Total</th>
                <th className="pb-3 px-3 text-right font-semibold">CO₂/cap</th>
                <th className="pb-3 px-3 text-right font-semibold">Access</th>
                <th className="pb-3 pl-3 text-right font-semibold">Renewable</th>
              </tr>
            </thead>
            <tbody>
              {yearSummaries.map((s, i) => (
                <tr key={s.country} className="text-[13px] border-b transition-colors hover:bg-white/[0.02]"
                    style={{ borderColor: 'var(--divider)' }}>
                  <td className="py-3 pr-2 tabular-nums" style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                  <td className="py-3 pl-2">
                    <div className="flex items-center gap-2">
                      <span>{getCountryFlag(s.country)}</span>
                      <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{COUNTRY_NAMES[s.country]}</span>
                    </div>
                  </td>
                  <td className="text-right px-3" style={{ color: 'var(--danger)' }}>{s.co2_emissions_mt.toLocaleString()} Mt</td>
                  <td className="text-right px-3 font-semibold" style={{ color: '#f59e0b' }}>{s.co2_per_capita.toFixed(1)} t</td>
                  <td className="text-right px-3" style={{ color: s.electricity_access_pct < 100 ? 'var(--amber)' : 'var(--primary-light)' }}>
                    {s.electricity_access_pct}%
                  </td>
                  <td className="text-right pl-3 font-semibold" style={{ color: 'var(--primary-light)' }}>
                    {s.renewable_share_pct.toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
