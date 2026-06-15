import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { CountryCode, EnergySource } from '../types/energy';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTWh(value: number): string {
  if (value >= 1000) return `${(value / 1000).toFixed(1)}k TWh`;
  return `${value.toFixed(0)} TWh`;
}

export function formatMt(value: number): string {
  return `${value.toFixed(0)} MtCO₂`;
}

export function formatPct(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function formatNumber(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return value.toFixed(0);
}

export function getCountryFlag(code: CountryCode): string {
  const flags: Record<CountryCode, string> = {
    USA: '🇺🇸', IND: '🇮🇳', CHN: '🇨🇳', DEU: '🇩🇪', BRA: '🇧🇷',
    JPN: '🇯🇵', GBR: '🇬🇧', FRA: '🇫🇷', AUS: '🇦🇺', ZAF: '🇿🇦',
    RUS: '🇷🇺', CAN: '🇨🇦',
  };
  return flags[code] ?? '🌍';
}

export function getSourceIcon(source: EnergySource): string {
  const icons: Record<EnergySource, string> = {
    solar: '☀️', wind: '💨', hydro: '💧', nuclear: '⚛️',
    gas: '🔥', coal: '⛏️', oil: '🛢️',
  };
  return icons[source];
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
