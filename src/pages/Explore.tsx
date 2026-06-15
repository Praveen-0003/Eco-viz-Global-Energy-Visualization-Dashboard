import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, ScatterChart, Scatter, ZAxis, Cell,
} from 'recharts';
import { useFilters } from '../components/providers/FiltersContext';
import { energyRecords, getSummaryByCountryYear, YEARS } from '../lib/energyData';
import { COUNTRY_NAMES, SOURCE_COLORS, SOURCE_LABELS, ENERGY_SOURCES } from '../types/energy';
import type { CountryCode, EnergySource } from '../types/energy';
import { getCountryFlag } from '../lib/utils';

const ChartTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card px-3.5 py-2.5 pointer-events-none" style={{ minWidth: 140 }}>
      <p className="font-semibold mb-1.5 text-[12px]" style={{ color: 'var(--primary-light)', fontFamily: 'Space Grotesk' }}>{label}</p>
      {payload.map((e: any) => (
        <div key={e.dataKey} className="flex items-center gap-2 text-[11px] my-0.5">
          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: e.color }} />
          <span style={{ color: 'var(--text-muted)' }}>{e.name}:</span>
          <span className="font-medium ml-auto" style={{ color: 'var(--text-primary)' }}>
            {typeof e.value === 'number' ? e.value.toFixed(1) : e.value}
          </span>
        </div>
      ))}
    </div>
  );
};

export default function Explore() {
  const { filters } = useFilters();
  const [selectedSources, setSelectedSources] = useState<EnergySource[]>(['solar', 'wind', 'hydro', 'nuclear']);

  const toggleSource = (s: EnergySource) => {
    setSelectedSources(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);
  };

  const areaData = useMemo(() =>
    YEARS.map(year => {
      const records = energyRecords.filter(r =>
        r.year === year &&
        (filters.country === 'ALL' || r.country === filters.country)
      );
      const row: Record<string, number | string> = { year };
      ENERGY_SOURCES.forEach(src => {
        row[src] = records.filter(r => r.source === src).reduce((s, r) => s + r.generation_twh, 0);
      });
      return row;
    }), [filters.country]);

  const barData = useMemo(() =>
    getSummaryByCountryYear(undefined, filters.year)
      .sort((a, b) => b.total_consumption_twh - a.total_consumption_twh)
      .map(s => ({
        name: COUNTRY_NAMES[s.country].slice(0, 3).toUpperCase(),
        fullName: COUNTRY_NAMES[s.country],
        consumption: Math.round(s.total_consumption_twh),
        flag: getCountryFlag(s.country),
      })), [filters.year]);

  const scatterData = useMemo(() =>
    getSummaryByCountryYear(undefined, filters.year).map(s => ({
      x: s.renewable_share_pct,
      y: s.co2_per_capita,
      z: Math.max(s.total_consumption_twh / 80, 20),
      name: COUNTRY_NAMES[s.country],
      flag: getCountryFlag(s.country),
    })), [filters.year]);

  return (
    <div className="page-container space-y-6">
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
          Multi-Chart <span className="gradient-text">Explorer</span>
        </h1>
        <p className="text-[13px] mt-1" style={{ color: 'var(--text-muted)' }}>
          Interactive exploration of global energy data
        </p>
      </motion.div>

      {/* Stacked Area */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="glass-card p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
          <div>
            <h2 className="section-title">Energy Generation by Source</h2>
            <p className="text-[12px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
              {filters.country === 'ALL' ? 'All Countries' : COUNTRY_NAMES[filters.country as CountryCode]} · TWh per year
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {ENERGY_SOURCES.map(src => (
              <button
                key={src}
                onClick={() => toggleSource(src)}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium transition-all"
                style={selectedSources.includes(src)
                  ? { background: SOURCE_COLORS[src], color: '#fff', opacity: 1 }
                  : { background: 'var(--bg-overlay)', color: 'var(--text-muted)', border: '1px solid var(--divider)' }
                }
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: SOURCE_COLORS[src] }} />
                {SOURCE_LABELS[src]}
              </button>
            ))}
          </div>
        </div>
        <div style={{ height: 300, minHeight: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={areaData} margin={{ top: 5, right: 8, left: -15, bottom: 0 }}>
              <defs>
                {ENERGY_SOURCES.map(src => (
                  <linearGradient key={src} id={`ag-${src}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor={SOURCE_COLORS[src]} stopOpacity={0.5} />
                    <stop offset="95%" stopColor={SOURCE_COLORS[src]} stopOpacity={0.05} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="year" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip content={<ChartTooltip />} />
              {ENERGY_SOURCES.filter(s => selectedSources.includes(s)).map(src => (
                <Area key={src} type="monotone" dataKey={src} name={SOURCE_LABELS[src]}
                  stackId="1" stroke={SOURCE_COLORS[src]} strokeWidth={1.5}
                  fill={`url(#ag-${src})`} />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Consumption bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="glass-card p-5"
        >
          <h2 className="section-title mb-1">Consumption Ranking</h2>
          <p className="text-[12px] mb-4" style={{ color: 'var(--text-muted)' }}>{filters.year} · TWh</p>
          <div style={{ height: 280, minHeight: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 5, right: 8, left: -15, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="consumption" name="Consumption (TWh)" radius={[5, 5, 0, 0]}>
                  {barData.map((_, i) => {
                    const t = 1 - i / barData.length;
                    return <Cell key={i} fill={`rgba(${Math.round(16 + t * 20)}, ${Math.round(185 * t + 100 * (1-t))}, ${Math.round(129 * t + 200 * (1-t))}, ${0.5 + t * 0.5})`} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Scatter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="glass-card p-5"
        >
          <h2 className="section-title mb-1">CO₂ vs Renewable Share</h2>
          <p className="text-[12px] mb-4" style={{ color: 'var(--text-muted)' }}>
            Bubble size = energy consumption · {filters.year}
          </p>
          <div style={{ height: 280, minHeight: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 5, right: 8, left: -15, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="x" name="Renewable %" unit="%" tick={{ fontSize: 10 }} />
                <YAxis dataKey="y" name="CO₂/cap" unit=" t" tick={{ fontSize: 10 }} />
                <ZAxis dataKey="z" range={[30, 350]} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const d = payload[0]?.payload;
                    return (
                      <div className="glass-card px-3 py-2 text-[11px] pointer-events-none">
                        <p className="font-semibold mb-1" style={{ color: 'var(--text-primary)', fontFamily: 'Space Grotesk' }}>
                          {d.flag} {d.name}
                        </p>
                        <p style={{ color: 'var(--primary-light)' }}>Renewable: {d.x.toFixed(1)}%</p>
                        <p style={{ color: 'var(--danger)' }}>CO₂/cap: {d.y.toFixed(1)} t</p>
                      </div>
                    );
                  }}
                />
                <Scatter data={scatterData} fill="var(--primary)" fillOpacity={0.65} stroke="var(--primary-light)" strokeWidth={1} />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
