import React, { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, PieChart, Pie, LineChart, Line,
  Legend, ReferenceLine,
} from 'recharts';
import { Zap, MapPin, DollarSign, Home, Leaf, Clock, Briefcase,
  ChevronRight, RotateCcw, GitCompare, Sun, Wind, Droplets,
  Flame, Factory, Info } from 'lucide-react';
import { COUNTRY_NAMES, COUNTRY_CODES } from '../types/energy';
import type { CountryCode } from '../types/energy';
import { getCountryFlag } from '../lib/utils';

// ─── Plant Type Definitions ────────────────────────────────────
type PlantType = 'solar' | 'wind' | 'hydro' | 'biomass' | 'coal';

interface PlantSpec {
  id:            PlantType;
  name:          string;
  emoji:         string;
  icon:          React.FC<{ className?: string }>;
  color:         string;
  accentBg:      string;
  description:   string;
  landPerMW:     number;   // acres
  costPerMW:     number;   // USD
  householdsPerMW: number;
  co2AvoidedPerMW: number; // tons/year vs coal
  co2EmittedPerMW: number; // tons/year (for coal it emits)
  capacityFactor: number;  // 0–1 (efficiency)
  jobsConstPerMW: number;  // construction jobs
  jobsOpsPerMW:  number;   // O&M jobs
  paybackMultiplier: number;
  revenuePerMWh: number;   // INR per MWh
}

const PLANT_SPECS: Record<PlantType, PlantSpec> = {
  solar: {
    id: 'solar', name: 'Solar Farm', emoji: '☀️',
    icon: Sun,
    color: '#f59e0b', accentBg: 'rgba(245,158,11,0.1)',
    description: 'Photovoltaic panels converting sunlight to electricity. Best in sunny, low-latitude regions.',
    landPerMW: 5, costPerMW: 950_000 * 83.5, householdsPerMW: 200,
    co2AvoidedPerMW: 1_200, co2EmittedPerMW: 0,
    capacityFactor: 0.22, jobsConstPerMW: 5, jobsOpsPerMW: 0.3,
    paybackMultiplier: 1, revenuePerMWh: 55 * 83.5,
  },
  wind: {
    id: 'wind', name: 'Wind Farm', emoji: '💨',
    icon: Wind,
    color: '#4cc9f0', accentBg: 'rgba(76,201,240,0.1)',
    description: 'Wind turbines harvesting kinetic energy. Land between turbines can still be farmed.',
    landPerMW: 40, costPerMW: 1_350_000 * 83.5, householdsPerMW: 250,
    co2AvoidedPerMW: 1_500, co2EmittedPerMW: 0,
    capacityFactor: 0.35, jobsConstPerMW: 4, jobsOpsPerMW: 0.5,
    paybackMultiplier: 1.1, revenuePerMWh: 60 * 83.5,
  },
  hydro: {
    id: 'hydro', name: 'Hydro Plant', emoji: '💧',
    icon: Droplets,
    color: '#3b82f6', accentBg: 'rgba(59,130,246,0.1)',
    description: 'Dams or run-of-river systems. Highly reliable baseload power with long lifespans.',
    landPerMW: 120, costPerMW: 2_500_000 * 83.5, householdsPerMW: 400,
    co2AvoidedPerMW: 1_800, co2EmittedPerMW: 0,
    capacityFactor: 0.50, jobsConstPerMW: 8, jobsOpsPerMW: 1.0,
    paybackMultiplier: 1.5, revenuePerMWh: 45 * 83.5,
  },
  biomass: {
    id: 'biomass', name: 'Biomass Plant', emoji: '🌾',
    icon: Flame,
    color: '#10b981', accentBg: 'rgba(16,185,129,0.1)',
    description: 'Organic material burned or gasified. Dispatchable renewable, but land-intensive for fuel.',
    landPerMW: 2.5, costPerMW: 1_750_000 * 83.5, householdsPerMW: 180,
    co2AvoidedPerMW: 800, co2EmittedPerMW: 50,
    capacityFactor: 0.80, jobsConstPerMW: 6, jobsOpsPerMW: 2.0,
    paybackMultiplier: 1.3, revenuePerMWh: 65 * 83.5,
  },
  coal: {
    id: 'coal', name: 'Coal Plant', emoji: '🔥',
    icon: Factory,
    color: '#6b7280', accentBg: 'rgba(107,114,128,0.1)',
    description: 'Fossil-fuel baseline. High output but significant CO₂ emissions. Shown for comparison.',
    landPerMW: 1, costPerMW: 1_100_000 * 83.5, householdsPerMW: 300,
    co2AvoidedPerMW: 0, co2EmittedPerMW: 2_000,
    capacityFactor: 0.85, jobsConstPerMW: 3, jobsOpsPerMW: 0.6,
    paybackMultiplier: 0.9, revenuePerMWh: 70 * 83.5,
  },
};

// Location efficiency modifiers (solar hours / wind class / hydro availability)
const LOCATION_MODS: Record<string, { solar: number; wind: number; hydro: number; label: string }> = {
  IND: { solar: 1.30, wind: 0.90, hydro: 1.10, label: '🇮🇳 India — High solar irradiance' },
  CHN: { solar: 1.10, wind: 1.20, hydro: 1.40, label: '🇨🇳 China — Diverse resources' },
  USA: { solar: 1.05, wind: 1.25, hydro: 1.00, label: '🇺🇸 USA — Wind corridor' },
  DEU: { solar: 0.80, wind: 1.15, hydro: 0.80, label: '🇩🇪 Germany — Moderate' },
  BRA: { solar: 1.20, wind: 1.00, hydro: 1.60, label: '🇧🇷 Brazil — Hydro powerhouse' },
  JPN: { solar: 0.90, wind: 0.80, hydro: 0.90, label: '🇯🇵 Japan — Island limitations' },
  GBR: { solar: 0.70, wind: 1.40, hydro: 0.75, label: '🇬🇧 UK — Excellent wind' },
  FRA: { solar: 0.95, wind: 1.05, hydro: 1.00, label: '🇫🇷 France — Mixed' },
  AUS: { solar: 1.35, wind: 1.20, hydro: 0.80, label: '🇦🇺 Australia — Solar leader' },
  ZAF: { solar: 1.25, wind: 0.95, hydro: 0.60, label: '🇿🇦 South Africa — Strong solar' },
  RUS: { solar: 0.65, wind: 0.85, hydro: 1.30, label: '🇷🇺 Russia — Siberian hydro' },
  CAN: { solar: 0.80, wind: 1.10, hydro: 1.50, label: '🇨🇦 Canada — Hydro giant' },
};

// ─── Calculation Engine ────────────────────────────────────────
function calcPlant(spec: PlantSpec, capacityMW: number, country: CountryCode | null) {
  const locMod   = country ? LOCATION_MODS[country] : { solar: 1, wind: 1, hydro: 1 };
  const effMod   =
    spec.id === 'solar'  ? (locMod?.solar ?? 1) :
    spec.id === 'wind'   ? (locMod?.wind  ?? 1) :
    spec.id === 'hydro'  ? (locMod?.hydro ?? 1) : 1;

  const capacityFactor = Math.min(spec.capacityFactor * effMod, 0.95);
  const annualMWh      = capacityMW * capacityFactor * 8760;
  const annualRevenue  = annualMWh * spec.revenuePerMWh;
  const totalCost      = capacityMW * spec.costPerMW;
  const opexPerYear    = totalCost * 0.018;
  const netRevPerYear  = annualRevenue - opexPerYear;
  const paybackYears   = netRevPerYear > 0 ? totalCost / netRevPerYear : 999;

  return {
    capacityMW,
    totalCost,
    landAcres:      capacityMW * spec.landPerMW,
    landKm2:        capacityMW * spec.landPerMW * 0.00405,
    households:     Math.round(capacityMW * spec.householdsPerMW * effMod),
    co2Avoided:     Math.round(capacityMW * spec.co2AvoidedPerMW * effMod),
    co2Emitted:     Math.round(capacityMW * spec.co2EmittedPerMW),
    paybackYears:   Math.min(paybackYears, 100),
    annualMWh,
    annualRevenue,
    jobsConst:      Math.round(capacityMW * spec.jobsConstPerMW),
    jobsOps:        Math.max(1, Math.round(capacityMW * spec.jobsOpsPerMW)),
    capacityFactor,
  };
}

// ─── Custom Tooltip ────────────────────────────────────────────
const ChartTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card px-3 py-2 text-[11px] pointer-events-none">
      <p className="font-semibold mb-1" style={{ color: 'var(--primary-light)', fontFamily: 'Space Grotesk' }}>{label}</p>
      {payload.map((e: any) => (
        <div key={e.name} className="flex items-center gap-2 my-0.5">
          <span className="w-2 h-2 rounded-full" style={{ background: e.color ?? e.fill }} />
          <span style={{ color: 'var(--text-muted)' }}>{e.name}:</span>
          <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
            {typeof e.value === 'number' ? e.value.toLocaleString() : e.value}
          </span>
        </div>
      ))}
    </div>
  );
};

// ─── Stat Card ─────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, color, delay = 0 }: {
  icon: React.FC<{ className?: string }>;
  label: string; value: string; sub?: string;
  color: string; delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="glass-card p-4 flex flex-col gap-3"
    >
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-xl flex items-center justify-center"
             style={{ background: `${color}18`, border: `1px solid ${color}30`, color }}>
          <Icon className="w-4 h-4" />
        </div>
        <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>{label}</p>
      </div>
      <div>
        <p className="font-display font-bold text-xl leading-none" style={{ color: 'var(--text-primary)' }}>{value}</p>
        {sub && <p className="text-[10px] mt-1" style={{ color: 'var(--text-muted)' }}>{sub}</p>}
      </div>
    </motion.div>
  );
}

// ─── Main Component ────────────────────────────────────────────
export default function PowerPlant() {
  const [plant,    setPlant]    = useState<PlantType>('solar');
  const [capacity, setCapacity] = useState(50);
  const [country,  setCountry]  = useState<CountryCode | null>('IND');
  const [compareMode, setCompareMode] = useState(false);
  const [comparePlant, setComparePlant] = useState<PlantType>('coal');

  const spec    = PLANT_SPECS[plant];
  const cmpSpec = PLANT_SPECS[comparePlant];

  const results  = useMemo(() => calcPlant(spec,    capacity, country), [spec,    capacity, country]);
  const cmpResults = useMemo(() => calcPlant(cmpSpec, capacity, country), [cmpSpec, capacity, country]);

  const costBreakdown = useMemo(() => [
    { name: 'Equipment',    value: Math.round(results.totalCost * 0.52 / 1000), fill: spec.color },
    { name: 'Construction', value: Math.round(results.totalCost * 0.28 / 1000), fill: '#6366f1' },
    { name: 'Land',         value: Math.round(results.totalCost * 0.08 / 1000), fill: '#f59e0b' },
    { name: 'Grid & other', value: Math.round(results.totalCost * 0.12 / 1000), fill: '#8b5cf6' },
  ], [results.totalCost, spec.color]);

  const paybackCurve = useMemo(() => {
    const pts = [];
    const yearlyRevenue = results.annualRevenue;
    const opex          = results.totalCost * 0.018;
    for (let y = 0; y <= 30; y++) {
      pts.push({
        year: y,
        cumulative: Math.round(((yearlyRevenue - opex) * y - results.totalCost) / 1_000_000),
      });
    }
    return pts;
  }, [results]);

  const co2Compare = useMemo(() => [
    {
      name: spec.name,
      emitted: results.co2Emitted,
      avoided: results.co2Avoided,
      fill:    spec.color,
    },
    {
      name:    'Coal equiv.',
      emitted: Math.round(capacity * 2000),
      avoided: 0,
      fill:    '#6b7280',
    },
    ...(compareMode ? [{
      name:    cmpSpec.name,
      emitted: cmpResults.co2Emitted,
      avoided: cmpResults.co2Avoided,
      fill:    cmpSpec.color,
    }] : []),
  ], [spec, cmpSpec, results, cmpResults, capacity, compareMode]);

  const footballFields = Math.round(results.landAcres / 1.32);

  const fmt = (n: number, unit?: string) =>
    n >= 1_000_000
      ? `${(n / 1_000_000).toFixed(1)}M${unit ?? ''}`
      : n >= 1000
        ? `${(n / 1000).toFixed(0)}K${unit ?? ''}`
        : `${n.toLocaleString()}${unit ?? ''}`;

  return (
    <div className="page-container space-y-6 pb-10">
      {/* ── Header ── */}
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
              🏭 Build Your Own <span className="gradient-text">Power Plant</span>
            </h1>
            <p className="text-[13px] mt-1" style={{ color: 'var(--text-muted)' }}>
              Configure a plant · see real-world outputs instantly · compare technologies
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setCompareMode(v => !v)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-[12px] font-semibold transition-all"
              style={compareMode
                ? { background: 'var(--accent-subtle)', color: 'var(--accent-light)', border: '1px solid var(--accent)' }
                : { background: 'var(--bg-overlay)', color: 'var(--text-muted)', border: '1px solid var(--divider)' }
              }
            >
              <GitCompare className="w-3.5 h-3.5" />
              Compare Mode
            </button>
            <button
              onClick={() => { setCapacity(50); setPlant('solar'); setCountry('IND'); setCompareMode(false); }}
              className="icon-btn"
              aria-label="Reset"
              title="Reset to defaults"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* ── Step 1: Plant Type ── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}
        className="glass-card p-5"
      >
        <div className="flex items-center gap-2 mb-4">
          <span className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold"
                style={{ background: 'var(--grad-primary)', color: '#fff' }}>1</span>
          <h2 className="section-title">Choose Plant Type</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {(Object.values(PLANT_SPECS) as PlantSpec[]).map(p => {
            const selected = plant === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setPlant(p.id)}
                className="flex flex-col items-center gap-2.5 p-4 rounded-2xl transition-all text-center"
                style={selected
                  ? { background: p.accentBg, border: `2px solid ${p.color}`, boxShadow: `0 0 20px ${p.color}20` }
                  : { background: 'var(--bg-overlay)', border: '1px solid var(--divider)' }
                }
              >
                <span className="text-3xl">{p.emoji}</span>
                <div>
                  <p className="text-[12px] font-bold" style={{ color: selected ? p.color : 'var(--text-primary)' }}>
                    {p.name}
                  </p>
                  <p className="text-[10px] mt-0.5 leading-tight hidden sm:block" style={{ color: 'var(--text-muted)' }}>
                    ₹{(p.costPerMW / 1_000_000).toFixed(1)}M/MW
                  </p>
                </div>
              </button>
            );
          })}
        </div>
        {/* Description */}
        <div className="mt-4 p-3 rounded-xl flex items-start gap-3"
             style={{ background: spec.accentBg, border: `1px solid ${spec.color}25` }}>
          <Info className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: spec.color }} />
          <p className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>{spec.description}</p>
        </div>
      </motion.div>

      {/* ── Step 2: Parameters ── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
        className="glass-card p-5"
      >
        <div className="flex items-center gap-2 mb-5">
          <span className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold"
                style={{ background: 'var(--grad-primary)', color: '#fff' }}>2</span>
          <h2 className="section-title">Configure Parameters</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Capacity slider */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-[13px] font-semibold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                <Zap className="w-4 h-4" style={{ color: spec.color }} />
                Capacity
              </label>
              <div className="flex items-baseline gap-1">
                <span className="font-display font-bold text-2xl" style={{ color: spec.color }}>{capacity}</span>
                <span className="text-[12px]" style={{ color: 'var(--text-muted)' }}>MW</span>
              </div>
            </div>
            <div className="relative">
              <input
                type="range"
                min={1} max={500} step={1}
                value={capacity}
                onChange={e => setCapacity(Number(e.target.value))}
                className="w-full h-2 rounded-full appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(90deg, ${spec.color} ${(capacity / 500) * 100}%, var(--bg-overlay) 0)`,
                  accentColor: spec.color,
                }}
              />
              <div className="flex justify-between text-[10px] mt-1.5" style={{ color: 'var(--text-muted)' }}>
                <span>1 MW</span>
                <span>250 MW</span>
                <span>500 MW</span>
              </div>
            </div>
            <div className="flex gap-2 mt-3">
              {[10, 50, 100, 250, 500].map(v => (
                <button key={v} onClick={() => setCapacity(v)}
                  className="flex-1 py-1.5 rounded-lg text-[10px] font-semibold transition-all"
                  style={capacity === v
                    ? { background: spec.color, color: '#fff' }
                    : { background: 'var(--bg-overlay)', color: 'var(--text-muted)', border: '1px solid var(--divider)' }
                  }
                >{v} MW</button>
              ))}
            </div>
          </div>

          {/* Location */}
          <div>
            <label className="text-[13px] font-semibold flex items-center gap-2 mb-3" style={{ color: 'var(--text-primary)' }}>
              <MapPin className="w-4 h-4" style={{ color: 'var(--accent-light)' }} />
              Location / Country
            </label>
            <div className="grid grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-1">
              {COUNTRY_CODES.map(code => {
                const mod  = LOCATION_MODS[code];
                const sel  = country === code;
                const eff  = spec.id === 'solar' ? mod.solar : spec.id === 'wind' ? mod.wind : spec.id === 'hydro' ? mod.hydro : 1;
                return (
                  <button key={code} onClick={() => setCountry(code)}
                    className="flex items-center gap-2 p-2.5 rounded-xl text-left transition-all"
                    style={sel
                      ? { background: 'var(--accent-subtle)', border: '1px solid var(--accent)' }
                      : { background: 'var(--bg-overlay)', border: '1px solid var(--divider)' }
                    }
                  >
                    <span className="text-base">{getCountryFlag(code)}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-medium truncate" style={{ color: sel ? 'var(--accent-light)' : 'var(--text-primary)' }}>
                        {COUNTRY_NAMES[code]}
                      </p>
                      <p className="text-[9px]" style={{ color: eff >= 1.1 ? 'var(--primary-light)' : eff <= 0.8 ? 'var(--text-muted)' : 'var(--text-muted)' }}>
                        eff ×{eff.toFixed(2)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Compare mode — second plant */}
        <AnimatePresence>
          {compareMode && (
            <motion.div
              initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              className="mt-5 pt-5 border-t"
              style={{ borderColor: 'var(--divider)' }}
            >
              <p className="text-[12px] font-semibold mb-3" style={{ color: 'var(--accent-light)' }}>
                🆚 Compare Against:
              </p>
              <div className="flex flex-wrap gap-2">
                {(Object.values(PLANT_SPECS) as PlantSpec[]).filter(p => p.id !== plant).map(p => (
                  <button key={p.id} onClick={() => setComparePlant(p.id)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-[12px] font-medium transition-all"
                    style={comparePlant === p.id
                      ? { background: p.accentBg, border: `2px solid ${p.color}`, color: p.color }
                      : { background: 'var(--bg-overlay)', border: '1px solid var(--divider)', color: 'var(--text-muted)' }
                    }
                  >
                    {p.emoji} {p.name}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* ── Step 3: Results ── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22 }}
      >
        <div className="flex items-center gap-2 mb-4">
          <span className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold"
                style={{ background: 'var(--grad-primary)', color: '#fff' }}>3</span>
          <h2 className="section-title">Your Plant Output — Instant Results</h2>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 mb-5">
          <StatCard icon={DollarSign} label="Total Cost"
            value={`₹${(results.totalCost / 1_000_000).toFixed(1)}M`}
            sub={`₹${(spec.costPerMW / 1_000_000).toFixed(1)}M/MW`}
            color={spec.color} delay={0} />
          <StatCard icon={Home} label="Households Powered"
            value={fmt(results.households)}
            sub={`${capacity}MW × ${spec.householdsPerMW} HH/MW`}
            color="#6366f1" delay={0.05} />
          <StatCard icon={Leaf} label="CO₂ Avoided / yr"
            value={spec.id === 'coal' ? '⚠️ Emits' : fmt(results.co2Avoided, ' t')}
            sub={spec.id === 'coal' ? `${fmt(results.co2Emitted, ' t')} CO₂/yr` : 'vs coal baseline'}
            color={spec.id === 'coal' ? '#f43f5e' : '#10b981'} delay={0.1} />
          <StatCard icon={Clock} label="Payback Period"
            value={results.paybackYears > 50 ? '50+ yrs' : `${results.paybackYears.toFixed(1)} yrs`}
            sub={`₹${(results.annualRevenue / 1_000_000).toFixed(2)}M/yr revenue`}
            color="#f59e0b" delay={0.15} />
          <StatCard icon={MapPin} label="Land Required"
            value={`${results.landAcres.toLocaleString()} ac`}
            sub={`≈ ${footballFields} football fields`}
            color="#4cc9f0" delay={0.2} />
          <StatCard icon={Briefcase} label="Jobs Created"
            value={`${(results.jobsConst + results.jobsOps).toLocaleString()}`}
            sub={`${results.jobsConst} const · ${results.jobsOps} O&M`}
            color="#a78bfa" delay={0.25} />
        </div>

        {/* Charts grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">

          {/* CO2 comparison */}
          <div className="glass-card p-5">
            <h3 className="section-title text-[14px] mb-1">CO₂ Impact vs Coal</h3>
            <p className="text-[11px] mb-4" style={{ color: 'var(--text-muted)' }}>
              Tons CO₂/year · {capacity} MW
            </p>
            <div style={{ height: 220, minHeight: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={co2Compare} margin={{ top: 5, right: 8, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="emitted" name="CO₂ emitted" radius={[5, 5, 0, 0]}>
                    {co2Compare.map(d => <Cell key={d.name} fill={d.name.includes('Coal') ? '#f43f5e' : d.fill} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Cost breakdown pie */}
          <div className="glass-card p-5">
            <h3 className="section-title text-[14px] mb-1">Cost Breakdown</h3>
            <p className="text-[11px] mb-4" style={{ color: 'var(--text-muted)' }}>
              Total: ₹{(results.totalCost / 1_000_000).toFixed(1)}M
            </p>
            <div style={{ height: 220, minHeight: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={costBreakdown} cx="45%" cy="50%"
                    innerRadius={55} outerRadius={85}
                    dataKey="value" paddingAngle={2}
                    animationDuration={800}
                  >
                    {costBreakdown.map(entry => (
                      <Cell key={entry.name} fill={entry.fill} stroke="transparent" />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                  <Legend iconType="circle" iconSize={7}
                    formatter={(v: string) => <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>{v}</span>} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 30-yr payback curve */}
          <div className="glass-card p-5 lg:col-span-2 xl:col-span-1">
            <h3 className="section-title text-[14px] mb-1">30-Year Investment Return</h3>
            <p className="text-[11px] mb-4" style={{ color: 'var(--text-muted)' }}>
              Cumulative net profit (₹M) · payback at 0-line
            </p>
            <div style={{ height: 220, minHeight: 220 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={paybackCurve} margin={{ top: 5, right: 8, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="paybackGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor={spec.color} stopOpacity={0.25} />
                      <stop offset="95%" stopColor={spec.color} stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="year" tick={{ fontSize: 10 }} label={{ value: 'Year', position: 'insideBottom', offset: -1, fontSize: 9, fill: 'var(--text-muted)' }} />
                  <YAxis tick={{ fontSize: 10 }} unit="M" />
                  <ReferenceLine y={0} stroke="rgba(255,255,255,0.3)" strokeDasharray="4 3" label={{ value: 'Break-even', fill: 'var(--text-muted)', fontSize: 9 }} />
                  <Tooltip content={<ChartTooltip />} />
                  <Line type="monotone" dataKey="cumulative" name="Net (₹M)"
                    stroke={spec.color} strokeWidth={2.5}
                    fill="url(#paybackGrad)"
                    dot={false}
                    activeDot={{ r: 5, fill: spec.color, stroke: 'var(--bg-base)', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Side-by-side compare table */}
          {compareMode && (
            <motion.div
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              className="glass-card p-5 lg:col-span-2 xl:col-span-3"
            >
              <h3 className="section-title text-[14px] mb-4">
                {spec.emoji} {spec.name} vs {cmpSpec.emoji} {cmpSpec.name} — {capacity} MW
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-[12px]">
                  <thead>
                    <tr className="border-b text-[10px] uppercase tracking-widest"
                        style={{ borderColor: 'var(--divider)', color: 'var(--text-muted)' }}>
                      <th className="pb-2 text-left pr-4">Metric</th>
                      <th className="pb-2 text-right px-4" style={{ color: spec.color }}>
                        {spec.emoji} {spec.name}
                      </th>
                      <th className="pb-2 text-right pl-4" style={{ color: cmpSpec.color }}>
                        {cmpSpec.emoji} {cmpSpec.name}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { label: 'Total Cost',       a: `₹${(results.totalCost/1e6).toFixed(1)}M`,     b: `₹${(cmpResults.totalCost/1e6).toFixed(1)}M` },
                      { label: 'Households',        a: results.households.toLocaleString(),            b: cmpResults.households.toLocaleString() },
                      { label: 'CO₂ Avoided/yr',   a: results.co2Avoided > 0 ? `${fmt(results.co2Avoided)} t` : '—',   b: cmpResults.co2Avoided > 0 ? `${fmt(cmpResults.co2Avoided)} t` : '—' },
                      { label: 'CO₂ Emitted/yr',   a: results.co2Emitted > 0 ? `${fmt(results.co2Emitted)} t` : '✅ Zero', b: cmpResults.co2Emitted > 0 ? `${fmt(cmpResults.co2Emitted)} t` : '✅ Zero' },
                      { label: 'Land Required',     a: `${results.landAcres.toLocaleString()} ac`,    b: `${cmpResults.landAcres.toLocaleString()} ac` },
                      { label: 'Payback Period',    a: `${results.paybackYears > 50 ? '50+' : results.paybackYears.toFixed(1)} yrs`, b: `${cmpResults.paybackYears > 50 ? '50+' : cmpResults.paybackYears.toFixed(1)} yrs` },
                      { label: 'Jobs (const+ops)',  a: `${results.jobsConst + results.jobsOps}`,      b: `${cmpResults.jobsConst + cmpResults.jobsOps}` },
                    ].map(row => (
                      <tr key={row.label} className="border-b transition-colors hover:bg-white/[0.02]"
                          style={{ borderColor: 'var(--divider)' }}>
                        <td className="py-2.5 pr-4" style={{ color: 'var(--text-muted)' }}>{row.label}</td>
                        <td className="text-right px-4 font-medium" style={{ color: spec.color }}>{row.a}</td>
                        <td className="text-right pl-4 font-medium" style={{ color: cmpSpec.color }}>{row.b}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* ── Scale-up CTA ── */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
        className="glass-card p-5 flex flex-wrap items-center justify-between gap-4"
        style={{ background: `linear-gradient(135deg, ${spec.accentBg}, var(--card-bg))`, borderColor: `${spec.color}30` }}
      >
        <div>
          <p className="font-display font-bold text-base" style={{ color: 'var(--text-primary)' }}>
            💡 What if you scaled up?
          </p>
          <p className="text-[12px] mt-1" style={{ color: 'var(--text-muted)' }}>
            Double the capacity → {fmt(results.households * 2)} households · ₹{((results.totalCost * 2) / 1e6).toFixed(1)}M investment
          </p>
        </div>
        <button
          onClick={() => setCapacity(c => Math.min(c * 2, 500))}
          className="glow-button flex items-center gap-2 px-4 py-2.5"
        >
          <Zap className="w-3.5 h-3.5" />
          Double Capacity
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </motion.div>
    </div>
  );
}
