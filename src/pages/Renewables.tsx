import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts';
import { useFilters } from '../components/providers/FiltersContext';
import { energyRecords, YEARS } from '../lib/energyData';
import { COUNTRY_NAMES, SOURCE_COLORS, SOURCE_LABELS } from '../types/energy';
import type { CountryCode } from '../types/energy';
import { getCountryFlag } from '../lib/utils';

const RENEWABLES = ['solar', 'wind', 'hydro', 'nuclear'] as const;
type RenSource = typeof RENEWABLES[number];

const ChartTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card px-3.5 py-2.5 pointer-events-none" style={{ minWidth: 140 }}>
      <p className="font-semibold mb-1.5 text-[12px]" style={{ color: 'var(--primary-light)', fontFamily: 'Space Grotesk' }}>{label}</p>
      {payload.map((e: any) => (
        <div key={e.dataKey} className="flex items-center gap-2 text-[11px] my-0.5">
          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: e.color }} />
          <span style={{ color: 'var(--text-muted)' }}>{SOURCE_LABELS[e.dataKey as RenSource] ?? e.name}:</span>
          <span className="font-medium ml-auto" style={{ color: 'var(--text-primary)' }}>
            {typeof e.value === 'number' ? e.value.toFixed(0) : e.value} TWh
          </span>
        </div>
      ))}
    </div>
  );
};

export default function Renewables() {
  const { filters } = useFilters();

  const trendData = useMemo(() =>
    YEARS.map(year => {
      const records = energyRecords.filter(r =>
        r.year === year &&
        (filters.country === 'ALL' || r.country === filters.country) &&
        (RENEWABLES as readonly string[]).includes(r.source)
      );
      const row: Record<string, number | string> = { year };
      RENEWABLES.forEach(src => {
        row[src] = records.filter(r => r.source === src).reduce((s, r) => s + r.generation_twh, 0);
      });
      return row;
    }), [filters.country]);

  const topAdopters = useMemo(() =>
    RENEWABLES.map(src => {
      const data = energyRecords
        .filter(r => r.year === filters.year && r.source === src)
        .sort((a, b) => b.generation_twh - a.generation_twh)
        .slice(0, 5);
      return { source: src, data };
    }), [filters.year]);

  const podium = useMemo(() => {
    const totals: Record<string, number> = {};
    energyRecords
      .filter(r => r.year === filters.year && (RENEWABLES as readonly string[]).includes(r.source))
      .forEach(r => { totals[r.country] = (totals[r.country] ?? 0) + r.generation_twh; });
    return Object.entries(totals)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([country, total]) => ({ country: country as CountryCode, total }));
  }, [filters.year]);

  const MEDALS = [
    { emoji: '🥇', label: '1st', color: '#f59e0b', height: 'h-28', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.3)' },
    { emoji: '🥈', label: '2nd', color: '#94a3b8', height: 'h-20', bg: 'rgba(148,163,184,0.06)', border: 'rgba(148,163,184,0.2)' },
    { emoji: '🥉', label: '3rd', color: '#cd7f32', height: 'h-16', bg: 'rgba(205,127,50,0.06)', border: 'rgba(205,127,50,0.2)' },
  ];
  const podiumOrder = [1, 0, 2]; // Silver · Gold · Bronze display order

  return (
    <div className="page-container space-y-6">
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
          Renewables <span className="gradient-text">Deep Dive</span>
        </h1>
        <p className="text-[13px] mt-1" style={{ color: 'var(--text-muted)' }}>
          Solar · Wind · Hydro · Nuclear generation trends
        </p>
      </motion.div>

      {/* Podium */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="glass-card p-6"
      >
        <h2 className="section-title text-center mb-8">🏆 Top Renewable Producers · {filters.year}</h2>
        <div className="flex items-end justify-center gap-6 pb-2">
          {podiumOrder.map((dataIdx, displayIdx) => {
            const entry = podium[dataIdx];
            if (!entry) return null;
            const m = MEDALS[dataIdx];
            return (
              <motion.div
                key={entry.country}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + displayIdx * 0.1 }}
                className="flex flex-col items-center gap-2 flex-1 max-w-[140px]"
              >
                <span className="text-4xl">{getCountryFlag(entry.country)}</span>
                <p className="font-display font-bold text-sm text-center" style={{ color: 'var(--text-primary)' }}>
                  {COUNTRY_NAMES[entry.country]}
                </p>
                <p className="text-[11px] font-semibold" style={{ color: m.color }}>
                  {Math.round(entry.total).toLocaleString()} TWh
                </p>
                <div
                  className={`w-full ${m.height} rounded-t-2xl flex items-center justify-center`}
                  style={{ background: m.bg, border: `1px solid ${m.border}`, borderBottom: 'none' }}
                >
                  <span className="text-2xl">{m.emoji}</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Trend */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="glass-card p-5"
      >
        <h2 className="section-title mb-1">Generation Trend by Source</h2>
        <p className="text-[12px] mb-4" style={{ color: 'var(--text-muted)' }}>
          {filters.country === 'ALL' ? 'Global total' : COUNTRY_NAMES[filters.country as CountryCode]} · TWh
        </p>
        <div style={{ height: 290, minHeight: 290 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData} margin={{ top: 5, right: 8, left: -15, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="year" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip content={<ChartTooltip />} />
              <Legend iconType="circle" iconSize={8}
                formatter={(v: string) => (
                  <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>
                    {SOURCE_LABELS[v as RenSource] ?? v}
                  </span>
                )} />
              {RENEWABLES.map(src => (
                <Line key={src} type="monotone" dataKey={src} name={src}
                  stroke={SOURCE_COLORS[src]} strokeWidth={2.5}
                  dot={{ r: 4, fill: SOURCE_COLORS[src], strokeWidth: 0 }}
                  activeDot={{ r: 6, fill: SOURCE_COLORS[src], stroke: 'var(--bg-base)', strokeWidth: 2 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Leaders grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {topAdopters.map(({ source, data }, i) => (
          <motion.div
            key={source}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.08 }}
            className="glass-card p-4"
          >
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: SOURCE_COLORS[source] }} />
              <p className="font-display font-bold text-[13px]" style={{ color: 'var(--text-primary)' }}>
                {SOURCE_LABELS[source]}
              </p>
            </div>
            <div className="space-y-2.5">
              {data.map((r, rank) => (
                <div key={r.country} className="flex items-center gap-2">
                  <span className="text-[10px] w-3 tabular-nums" style={{ color: 'var(--text-muted)' }}>{rank + 1}</span>
                  <span className="text-sm">{getCountryFlag(r.country as CountryCode)}</span>
                  <span className="text-[11px] flex-1 truncate" style={{ color: 'var(--text-secondary)' }}>
                    {COUNTRY_NAMES[r.country as CountryCode]}
                  </span>
                  <span className="text-[11px] font-semibold" style={{ color: SOURCE_COLORS[source] }}>
                    {Math.round(r.generation_twh)}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
