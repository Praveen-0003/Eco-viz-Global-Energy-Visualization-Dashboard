import React, { Suspense, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Zap, Wind, Leaf, Globe, RefreshCw, BarChart2, ArrowRight } from 'lucide-react';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Area, AreaChart,
} from 'recharts';
import KPICard from '../components/cards/KPICard';
import Globe3D from '../components/map/Globe3D';
import WorldMap from '../components/map/WorldMap';
import { useFilters } from '../components/providers/FiltersContext';
import {
  getGlobalKPIs, getSummaryByCountryYear, getEnergyByCountryYear, YEARS,
} from '../lib/energyData';
import { COUNTRY_NAMES, SOURCE_COLORS, SOURCE_LABELS } from '../types/energy';
import type { CountryCode } from '../types/energy';
import { formatTWh, formatMt, getCountryFlag } from '../lib/utils';

/* ─── Custom Tooltip ─────────────────────────────────────────── */
const ChartTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card px-3.5 py-2.5 text-sm pointer-events-none" style={{ minWidth: 140 }}>
      <p className="font-semibold mb-1.5 text-[12px]" style={{ color: 'var(--primary-light)', fontFamily: 'Space Grotesk' }}>{label}</p>
      {payload.map((e: any) => (
        <div key={e.dataKey} className="flex items-center gap-2 text-[11px]">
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

/* ─── Shimmer placeholder ───────────────────────────────────── */
const ChartSkeleton = () => (
  <div className="w-full h-full shimmer rounded-xl" />
);

export default function Dashboard() {
  const { filters, setCountry } = useFilters();
  const selectedCountry = filters.country === 'ALL' ? null : (filters.country as CountryCode);
  const handleCountrySelect = (c: CountryCode | null) => setCountry(c || 'ALL');
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');

  const kpis     = useMemo(() => getGlobalKPIs(filters.year),        [filters.year]);
  const prevKpis = useMemo(() => getGlobalKPIs(filters.year - 1),    [filters.year]);

  const mapData = useMemo(() => {
    return getSummaryByCountryYear(undefined, filters.year).map(s => ({
      country: s.country,
      value: s.renewable_share_pct,
    }));
  }, [filters.year]);

  const donutData = useMemo(() => {
    const records = getEnergyByCountryYear(
      filters.country === 'ALL' ? undefined : filters.country,
      filters.year
    );
    const totals: Record<string, number> = {};
    records.forEach(r => { totals[r.source] = (totals[r.source] ?? 0) + r.generation_twh; });
    return Object.entries(totals)
      .sort(([, a], [, b]) => b - a)
      .map(([source, value]) => ({
        name: SOURCE_LABELS[source as keyof typeof SOURCE_LABELS],
        value: Math.round(value),
        source,
      }));
  }, [filters.country, filters.year]);

  const trendData = useMemo(() =>
    YEARS.map(year => {
      const k = getGlobalKPIs(year);
      return { year, renewable: parseFloat(k.avgRenewable.toFixed(1)) };
    }), []);

  const countryDetail = useMemo(() => {
    if (!selectedCountry) return null;
    return getSummaryByCountryYear(selectedCountry, filters.year)[0] ?? null;
  }, [selectedCountry, filters.year]);

  const leaderboard = useMemo(() =>
    mapData.sort((a, b) => b.value - a.value).slice(0, 5),
    [mapData]);

  return (
    <div id="dashboard-capture" className="page-container space-y-6">
      {/* ── Page Header ── */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xl">🌍</span>
          <h1 className="font-display text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            Global Energy <span className="gradient-text">Dashboard</span>
          </h1>
        </div>
        <p className="text-[13px]" style={{ color: 'var(--text-muted)' }}>
          Real-time overview across 12 countries · Year: <strong style={{ color: 'var(--primary-light)' }}>{filters.year}</strong>
        </p>
      </motion.div>

      {/* ── KPI Grid ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Global Consumption"
          value={kpis.totalConsumption}
          previousValue={prevKpis.totalConsumption}
          unit="TWh"
          icon={<Zap className="w-[18px] h-[18px]" />}
          accentColor="#10b981"
          accentGlow="rgba(16,185,129,0.25)"
          delay={0}
          format={v => `${(v / 1000).toFixed(1)}K`}
          subtitle="12 countries combined"
        />
        <KPICard
          title="CO₂ Emissions"
          value={kpis.totalEmissions}
          previousValue={prevKpis.totalEmissions}
          unit="MtCO₂"
          icon={<Wind className="w-[18px] h-[18px]" />}
          accentColor="#f43f5e"
          accentGlow="rgba(244,63,94,0.2)"
          delay={0.08}
          format={v => `${(v / 1000).toFixed(2)}Gt`}
          subtitle="Lower is better"
        />
        <KPICard
          title="Avg Renewable Share"
          value={kpis.avgRenewable}
          previousValue={prevKpis.avgRenewable}
          unit="%"
          icon={<Leaf className="w-[18px] h-[18px]" />}
          accentColor="#34d399"
          accentGlow="rgba(52,211,153,0.2)"
          delay={0.16}
          format={v => v.toFixed(1)}
          subtitle="All sources avg."
        />
        <KPICard
          title="Electricity Access"
          value={kpis.avgAccess}
          previousValue={prevKpis.avgAccess}
          unit="%"
          icon={<Globe className="w-[18px] h-[18px]" />}
          accentColor="#6366f1"
          accentGlow="rgba(99,102,241,0.2)"
          delay={0.24}
          format={v => v.toFixed(1)}
          subtitle="Population coverage"
        />
      </div>

      {/* ── Globe + Panel ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.5 }}
        className="glass-card p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="section-title">Renewable Share by Country</h2>
            <p className="text-[12px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
              Tap a marker to explore country data
            </p>
          </div>
          <div className="flex items-center p-0.5 rounded-xl gap-0.5"
               style={{ background: 'var(--bg-overlay)', border: '1px solid var(--divider)' }}>
            {(['3d', '2d'] as const).map(mode => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className="px-3 py-1.5 rounded-[10px] text-xs font-semibold transition-all"
                style={viewMode === mode
                  ? { background: 'var(--grad-primary)', color: '#fff', boxShadow: 'var(--shadow-glow-sm)' }
                  : { color: 'var(--text-muted)' }
                }
              >
                {mode === '3d' ? '🌐 3D Globe' : '🗺️ 2D Map'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Globe/Map */}
          <div className="lg:col-span-2 h-72 lg:h-[400px] rounded-2xl overflow-hidden"
               style={{ background: 'var(--bg-elevated)', border: '1px solid var(--divider)' }}>
            <Suspense fallback={<ChartSkeleton />}>
              {viewMode === '3d' ? (
                <Globe3D data={mapData} onCountryClick={handleCountrySelect} selectedCountry={selectedCountry} />
              ) : (
                <WorldMap data={mapData} onCountryClick={handleCountrySelect} selectedCountry={selectedCountry} />
              )}
            </Suspense>
          </div>

          {/* Right panel */}
          <div className="flex flex-col gap-3">
            {/* Country detail */}
            {countryDetail && selectedCountry ? (
              <motion.div
                key={selectedCountry}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass-card p-4 flex-1"
              >
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-3xl">{getCountryFlag(selectedCountry)}</span>
                  <div>
                    <p className="font-display font-bold text-base" style={{ color: 'var(--text-primary)' }}>
                      {COUNTRY_NAMES[selectedCountry]}
                    </p>
                    <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Energy profile · {filters.year}</p>
                  </div>
                </div>
                <div className="space-y-0">
                  {[
                    { label: 'Renewable Share', value: `${countryDetail.renewable_share_pct.toFixed(1)}%`, color: 'var(--primary-light)' },
                    { label: 'Consumption',     value: formatTWh(countryDetail.total_consumption_twh), color: '#4cc9f0' },
                    { label: 'CO₂ Emissions',   value: formatMt(countryDetail.co2_emissions_mt),       color: 'var(--danger)' },
                    { label: 'CO₂ per Capita',  value: `${countryDetail.co2_per_capita.toFixed(1)} t`, color: '#f59e0b' },
                    { label: 'Elec. Access',    value: `${countryDetail.electricity_access_pct}%`,     color: 'var(--accent-light)' },
                  ].map(row => (
                    <div key={row.label} className="stat-row">
                      <span className="stat-label">{row.label}</span>
                      <span className="font-semibold text-[13px]" style={{ color: row.color }}>{row.value}</span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => handleCountrySelect(null)}
                  className="mt-3 text-[11px] flex items-center gap-1 transition-opacity hover:opacity-60"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <RefreshCw className="w-3 h-3" /> Clear selection
                </button>
              </motion.div>
            ) : (
              <div className="glass-card p-5 flex-1 flex flex-col items-center justify-center text-center gap-3">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
                     style={{ background: 'var(--primary-subtle)', color: 'var(--primary-light)' }}>
                  <Globe className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Select a Country</p>
                  <p className="text-[12px] mt-1" style={{ color: 'var(--text-muted)' }}>
                    Click a marker on the {viewMode === '3d' ? 'globe' : 'map'} to view its energy profile
                  </p>
                </div>
              </div>
            )}

            {/* Leaderboard */}
            <div className="glass-card p-4">
              <p className="text-[11px] font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--text-muted)' }}>
                🏆 Top Renewable
              </p>
              <div className="space-y-2.5">
                {leaderboard.map((d, i) => (
                  <div
                    key={d.country}
                    className="flex items-center gap-2.5 cursor-pointer group"
                    onClick={() => handleCountrySelect(d.country)}
                  >
                    <span className="text-[11px] w-4 tabular-nums" style={{ color: 'var(--text-muted)' }}>
                      {i + 1}
                    </span>
                    <div
                      className="h-5 rounded-full flex-1 relative overflow-hidden"
                      style={{ background: 'var(--bg-overlay)' }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${d.value}%`,
                          background: `linear-gradient(90deg, var(--emerald-600), var(--emerald-400))`,
                          opacity: 0.8,
                        }}
                      />
                      <div className="absolute inset-0 flex items-center px-2 gap-1.5">
                        <span className="text-[10px]">{getCountryFlag(d.country)}</span>
                        <span className="text-[10px] font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                          {COUNTRY_NAMES[d.country]}
                        </span>
                        <span className="text-[10px] font-bold ml-auto" style={{ color: 'var(--primary-light)' }}>
                          {d.value.toFixed(0)}%
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── Chart Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Energy Mix Donut */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="section-title">Energy Mix</h2>
              <p className="text-[12px]" style={{ color: 'var(--text-muted)' }}>
                {filters.country !== 'ALL' ? COUNTRY_NAMES[filters.country as CountryCode] : 'All countries'} · {filters.year}
              </p>
            </div>
            <BarChart2 className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
          </div>
          <div className="export-chart bg-[var(--bg-elevated)] rounded-xl" data-export-title="Energy Mix Breakdown" style={{ height: 260, minHeight: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  cx="42%"
                  cy="50%"
                  innerRadius={68}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                  animationDuration={800}
                  animationEasing="ease-out"
                >
                  {donutData.map(entry => (
                    <Cell
                      key={entry.source}
                      fill={SOURCE_COLORS[entry.source as keyof typeof SOURCE_COLORS] ?? '#666'}
                      stroke="transparent"
                    />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
                <Legend
                  layout="vertical"
                  align="right"
                  verticalAlign="middle"
                  iconType="circle"
                  iconSize={8}
                  formatter={(value) => (
                    <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Renewables Area Trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="glass-card p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="section-title">Renewable Trend</h2>
              <p className="text-[12px]" style={{ color: 'var(--text-muted)' }}>Global average · 2018–2023</p>
            </div>
            <ArrowRight className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
          </div>
          <div className="export-chart bg-[var(--bg-elevated)] rounded-xl p-2" data-export-title="Global Renewable Trend" style={{ height: 260, minHeight: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 5, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="renewGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                <YAxis unit="%" tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
                <Tooltip content={<ChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="renewable"
                  name="Renewable %"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  fill="url(#renewGrad)"
                  dot={{ r: 4, fill: '#10b981', strokeWidth: 0 }}
                  activeDot={{ r: 6, fill: '#34d399', stroke: 'var(--bg-base)', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
