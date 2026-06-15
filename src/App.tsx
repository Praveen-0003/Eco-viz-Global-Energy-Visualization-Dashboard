import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { ThemeProvider } from './components/providers/ThemeProvider';
import { FiltersProvider } from './components/providers/FiltersContext';
import AppLayout from './components/layout/AppLayout';
import Dashboard from './pages/Dashboard';
import Explore from './pages/Explore';
import Countries from './pages/Countries';
import Renewables from './pages/Renewables';
import Emissions from './pages/Emissions';
import PowerPlant from './pages/PowerPlant';
import About from './pages/About';

export default function App() {
  return (
    <ThemeProvider>
      <FiltersProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<AppLayout />}>
              <Route index           element={<Dashboard />}  />
              <Route path="/explore"    element={<Explore />}    />
              <Route path="/countries"  element={<Countries />}  />
              <Route path="/renewables" element={<Renewables />} />
              <Route path="/emissions"  element={<Emissions />}  />
              <Route path="/powerplant" element={<PowerPlant />} />
              <Route path="/about"      element={<About />}      />
            </Route>
          </Routes>
        </BrowserRouter>
      </FiltersProvider>
    </ThemeProvider>
  );
}
