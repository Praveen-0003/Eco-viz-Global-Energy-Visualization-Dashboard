import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import type { FilterCountry, FilterSource, CountryCode, Filters } from '../../types/energy';

interface FiltersContextValue {
  filters: Filters;
  setCountry: (c: FilterCountry) => void;
  setYear: (y: number) => void;
  setSource: (s: FilterSource) => void;
  setSearch: (s: string) => void;
  toggleCompareCountry: (c: CountryCode) => void;
  resetFilters: () => void;
}

const DEFAULT_FILTERS: Filters = {
  country: 'ALL',
  year: 2023,
  source: 'ALL',
  search: '',
  compareCountries: ['USA', 'CHN', 'IND'],
};

const FiltersContext = createContext<FiltersContextValue>({
  filters: DEFAULT_FILTERS,
  setCountry: () => {},
  setYear: () => {},
  setSource: () => {},
  setSearch: () => {},
  toggleCompareCountry: () => {},
  resetFilters: () => {},
});

export function FiltersProvider({ children }: { children: React.ReactNode }) {
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);

  const setCountry = useCallback((country: FilterCountry) => {
    setFilters(f => ({ ...f, country }));
  }, []);

  const setYear = useCallback((year: number) => {
    setFilters(f => ({ ...f, year }));
  }, []);

  const setSource = useCallback((source: FilterSource) => {
    setFilters(f => ({ ...f, source }));
  }, []);

  const setSearch = useCallback((search: string) => {
    setFilters(f => ({ ...f, search }));
  }, []);

  const toggleCompareCountry = useCallback((c: CountryCode) => {
    setFilters(f => {
      const existing = f.compareCountries;
      if (existing.includes(c)) {
        return { ...f, compareCountries: existing.filter(x => x !== c) };
      }
      if (existing.length >= 5) return f;
      return { ...f, compareCountries: [...existing, c] };
    });
  }, []);

  const resetFilters = useCallback(() => setFilters(DEFAULT_FILTERS), []);

  const value = useMemo(() => ({
    filters, setCountry, setYear, setSource, setSearch, toggleCompareCountry, resetFilters,
  }), [filters, setCountry, setYear, setSource, setSearch, toggleCompareCountry, resetFilters]);

  return (
    <FiltersContext.Provider value={value}>
      {children}
    </FiltersContext.Provider>
  );
}

export const useFilters = () => useContext(FiltersContext);
