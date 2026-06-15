import React, { useState } from 'react';
import { Menu, Search, Sun, Moon, Download, SlidersHorizontal, X, Zap } from 'lucide-react';
import { useTheme } from '../providers/ThemeProvider';
import { useFilters } from '../providers/FiltersContext';
import { COUNTRY_CODES, COUNTRY_NAMES, ENERGY_SOURCES, SOURCE_LABELS } from '../../types/energy';
import { YEARS } from '../../lib/energyData';

interface TopbarProps {
  onMenuClick: () => void;
  onExportPDF: () => void;
  isExporting: boolean;
}

export default function Topbar({ onMenuClick, onExportPDF, isExporting }: TopbarProps) {
  const { theme, toggleTheme } = useTheme();
  const { filters, setCountry, setYear, setSource, setSearch } = useFilters();
  const [showFilters, setShowFilters] = useState(false);

  return (
    <header className="topbar sticky top-0 z-30">
      <div className="flex items-center gap-2 px-4 h-14">

        {/* Mobile burger */}
        <button
          onClick={onMenuClick}
          className="icon-btn lg:hidden flex-shrink-0"
          aria-label="Open navigation menu"
          id="mobile-menu-btn"
        >
          <Menu className="w-4.5 h-4.5" />
        </button>

        {/* Desktop filters */}
        <div className="hidden md:flex items-center gap-2 ml-4">
          <select
            value={filters.country}
            onChange={e => setCountry(e.target.value as typeof filters.country)}
            className="filter-select"
            aria-label="Filter by country"
            id="country-filter"
          >
            <option value="ALL">🌍 All Countries</option>
            {COUNTRY_CODES.map(c => (
              <option key={c} value={c}>{COUNTRY_NAMES[c]}</option>
            ))}
          </select>

          <select
            value={filters.year}
            onChange={e => setYear(Number(e.target.value))}
            className="filter-select"
            aria-label="Filter by year"
            id="year-filter"
          >
            {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
          </select>

        </div>

        {/* Mobile filter toggle */}
        <button
          onClick={() => setShowFilters(v => !v)}
          className={`icon-btn md:hidden flex-shrink-0 ${showFilters ? 'border-[var(--primary)] text-[var(--primary)]' : ''}`}
          aria-label="Toggle filters"
          id="mobile-filter-btn"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>

        {/* Right actions */}
        <div className="ml-auto flex items-center gap-2 flex-shrink-0">
          {/* PDF Export */}
          <button
            onClick={onExportPDF}
            disabled={isExporting}
            id="pdf-export-btn"
            className="glow-button flex items-center gap-1.5 px-3.5 py-2"
            aria-label="Export dashboard as PDF"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {isExporting ? 'Generating…' : 'Export PDF'}
            </span>
          </button>

          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="icon-btn flex-shrink-0"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            id="theme-toggle-btn"
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark'
              ? <Sun className="w-4 h-4" style={{ color: 'var(--amber)' }} />
              : <Moon className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            }
          </button>
        </div>
      </div>

      {/* Mobile filter row */}
      {showFilters && (
        <div
          className="md:hidden flex flex-wrap gap-2 px-4 pb-3 pt-1 border-t"
          style={{ borderColor: 'var(--divider)' }}
        >
          <select
            value={filters.country}
            onChange={e => setCountry(e.target.value as typeof filters.country)}
            className="filter-select flex-1 min-w-[130px]"
          >
            <option value="ALL">🌍 All Countries</option>
            {COUNTRY_CODES.map(c => <option key={c} value={c}>{COUNTRY_NAMES[c]}</option>)}
          </select>
          <select
            value={filters.year}
            onChange={e => setYear(Number(e.target.value))}
            className="filter-select flex-1 min-w-[90px]"
          >
            {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      )}
    </header>
  );
}
