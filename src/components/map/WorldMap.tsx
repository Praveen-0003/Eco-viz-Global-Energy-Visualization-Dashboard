import React, { useState } from 'react';
import {
  ComposableMap, Geographies, Geography, Marker,
} from 'react-simple-maps';
import type { CountryCode } from '../../types/energy';
import { COUNTRY_NAMES, COUNTRY_COORDS } from '../../types/energy';
import { getCountryFlag } from '../../lib/utils';

const GEO_URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';

// ISO3166-1 numeric codes mapped to country codes
const ISO_TO_CODE: Record<string, CountryCode> = {
  '840': 'USA', '356': 'IND', '156': 'CHN', '276': 'DEU', '076': 'BRA',
  '392': 'JPN', '826': 'GBR', '250': 'FRA', '036': 'AUS', '710': 'ZAF',
  '643': 'RUS', '124': 'CAN',
};

interface WorldMapProps {
  data: Array<{ country: CountryCode; value: number; label?: string }>;
  onCountryClick?: (c: CountryCode) => void;
  selectedCountry?: CountryCode | null;
  colorScale?: [string, string];
}

export default function WorldMap({
  data,
  onCountryClick,
  selectedCountry = null,
  colorScale = ['#1a2332', '#00d97e'],
}: WorldMapProps) {
  const [tooltip, setTooltip] = useState<{ country: CountryCode; value: number; x: number; y: number } | null>(null);

  const maxValue = Math.max(...data.map(d => d.value), 1);
  const dataMap = new Map(data.map(d => [d.country, d.value]));

  function getColor(code: CountryCode | undefined): string {
    if (!code) return '#1a2332';
    const val = dataMap.get(code);
    if (val === undefined) return '#1a2332';
    const t = val / maxValue;
    return interpolateColor(colorScale[0], colorScale[1], t);
  }

  return (
    <div className="relative w-full h-full">
      <ComposableMap
        projection="geoNaturalEarth1"
        style={{ width: '100%', height: '100%' }}
      >
        <Geographies geography={GEO_URL}>
          {({ geographies }) =>
            geographies.map(geo => {
              const numericId = geo.id?.toString().padStart(3, '0');
              const code = ISO_TO_CODE[numericId ?? ''] as CountryCode | undefined;
              const isSelected = code === selectedCountry;
              const hasData = code && dataMap.has(code);

              return (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  fill={isSelected ? '#00ff9d' : getColor(code)}
                  stroke="#0a0f1a"
                  strokeWidth={0.5}
                  style={{
                    default: { outline: 'none', cursor: hasData ? 'pointer' : 'default' },
                    hover: { fill: hasData ? '#00d97e' : '#1e2d42', outline: 'none' },
                    pressed: { outline: 'none' },
                  }}
                  onClick={() => code && hasData && onCountryClick?.(code)}
                  onMouseEnter={e => {
                    if (code && hasData) {
                      setTooltip({ country: code, value: dataMap.get(code)!, x: 0, y: 0 });
                    }
                  }}
                  onMouseLeave={() => setTooltip(null)}
                />
              );
            })
          }
        </Geographies>

        {/* Country markers */}
        {data.map(({ country, value }) => {
          const coords = COUNTRY_COORDS[country];
          return (
            <Marker key={country} coordinates={coords}>
              <circle
                r={Math.max(4, (value / maxValue) * 14)}
                fill={selectedCountry === country ? '#00ff9d' : '#00d97e'}
                fillOpacity={0.8}
                stroke="#0a0f1a"
                strokeWidth={1}
                style={{ cursor: 'pointer' }}
                onClick={() => onCountryClick?.(country)}
                onMouseEnter={() => setTooltip({ country, value, x: 0, y: 0 })}
                onMouseLeave={() => setTooltip(null)}
              />
            </Marker>
          );
        })}
      </ComposableMap>

      {/* Tooltip */}
      {tooltip && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 glass-card px-4 py-2 pointer-events-none z-10">
          <p className="text-sm font-semibold text-white">
            {getCountryFlag(tooltip.country)} {COUNTRY_NAMES[tooltip.country]}
          </p>
          <p className="text-xs text-[var(--primary)]">{tooltip.value.toFixed(1)}</p>
        </div>
      )}
    </div>
  );
}

// Hex color interpolation
function interpolateColor(hex1: string, hex2: string, t: number): string {
  const r1 = parseInt(hex1.slice(1, 3), 16);
  const g1 = parseInt(hex1.slice(3, 5), 16);
  const b1 = parseInt(hex1.slice(5, 7), 16);
  const r2 = parseInt(hex2.slice(1, 3), 16);
  const g2 = parseInt(hex2.slice(3, 5), 16);
  const b2 = parseInt(hex2.slice(5, 7), 16);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);
  return `rgb(${r},${g},${b})`;
}
