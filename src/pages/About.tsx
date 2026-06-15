import React from 'react';
import { motion } from 'framer-motion';
import { Code2, Database, Globe, Terminal, Layers, Zap } from 'lucide-react';

const STACK = [
  { name: 'React 19',          desc: 'UI framework',           color: '#61dafb', bg: 'rgba(97,218,251,0.1)' },
  { name: 'Vite 6',            desc: 'Build tool',             color: '#bd34fe', bg: 'rgba(189,52,254,0.1)' },
  { name: 'TypeScript 5',      desc: 'Type safety',            color: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
  { name: 'Tailwind CSS v3',   desc: 'Utility styling',        color: '#38bdf8', bg: 'rgba(56,189,248,0.1)' },
  { name: 'Three.js / R3F',    desc: '3D engine',              color: '#ffffff', bg: 'rgba(255,255,255,0.07)' },
  { name: 'Recharts',          desc: '2D charts',              color: '#f43f5e', bg: 'rgba(244,63,94,0.1)' },
  { name: 'Framer Motion',     desc: 'Animations',             color: '#ff0055', bg: 'rgba(255,0,85,0.1)' },
  { name: 'react-simple-maps', desc: 'SVG choropleth',         color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
  { name: 'jsPDF + html2canvas',desc: 'PDF export',            color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
  { name: 'Capacitor',         desc: 'Android APK',            color: '#119eff', bg: 'rgba(17,158,255,0.1)' },
  { name: 'React Router v6',   desc: 'Client routing',         color: '#e11d48', bg: 'rgba(225,29,72,0.1)' },
  { name: 'lucide-react',      desc: 'Icon library',           color: '#8b5cf6', bg: 'rgba(139,92,246,0.1)' },
];

const API_ROUTES = [
  { method: 'GET', path: '/api/countries',  desc: 'All 12 country codes + metadata',           params: '' },
  { method: 'GET', path: '/api/energy',     desc: 'Generation by source for country/year',     params: '?country=USA&year=2023&source=solar' },
  { method: 'GET', path: '/api/renewables', desc: 'Renewable records for a country',           params: '?country=DEU' },
  { method: 'GET', path: '/api/emissions',  desc: 'Emissions & access data for a year',        params: '?year=2022' },
];

const SETUP_CMDS = [
  { cmd: 'npm install',            comment: '# install deps' },
  { cmd: 'npm run dev',            comment: '# start dev server' },
  { cmd: 'npm run build',          comment: '# production build' },
  { cmd: 'npx cap add android',    comment: '# add android platform' },
  { cmd: 'npx cap sync',           comment: '# sync web → native' },
  { cmd: 'npx cap open android',   comment: '# open Android Studio' },
];

const FOLDER_TREE = `ecoviz/
├── public/               # manifest.json, sw.js, icons/
├── src/
│   ├── components/
│   │   ├── layout/       # AppSidebar, Topbar, AppLayout
│   │   ├── cards/        # KPICard
│   │   ├── map/          # Globe3D, WorldMap
│   │   └── providers/    # ThemeProvider, FiltersContext
│   ├── pages/            # Dashboard, Explore, Countries,
│   │                     # Renewables, Emissions, About
│   ├── lib/              # energyData.ts, utils.ts
│   ├── types/            # energy.ts
│   └── styles/           # globals.css (design system)
├── capacitor.config.ts
├── vite.config.ts
├── tailwind.config.ts
├── README.md
└── ANDROID_APK.md`;

export default function About() {
  return (
    <div className="page-container space-y-8 pb-12">
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center"
               style={{ background: 'var(--grad-primary)' }}>
            <Zap className="w-5 h-5 text-white" />
          </div>
          <h1 className="font-display text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            About <span className="gradient-text">EcoViz</span>
          </h1>
        </div>
        <p className="text-[13px] leading-relaxed max-w-2xl" style={{ color: 'var(--text-muted)' }}>
          An open-source global energy dashboard visualizing consumption, renewable share, carbon emissions,
          and electricity access for 12 countries across 2018–2023 — with a 3D globe, interactive charts,
          PDF export, and Android APK support from a single codebase.
        </p>
      </motion.div>

      {/* Tech stack grid */}
      <motion.section
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="glass-card p-6"
      >
        <div className="flex items-center gap-2 mb-5">
          <Code2 className="w-4.5 h-4.5" style={{ color: 'var(--primary-light)' }} />
          <h2 className="section-title">Technology Stack</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
          {STACK.map((item, i) => (
            <motion.div
              key={item.name}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.12 + i * 0.03 }}
              className="p-3.5 rounded-xl transition-all hover:scale-[1.02]"
              style={{ background: item.bg, border: `1px solid ${item.color}20` }}
            >
              <div className="flex items-center gap-2 mb-1.5">
                <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: item.color }} />
                <p className="text-[13px] font-semibold" style={{ color: 'var(--text-primary)' }}>{item.name}</p>
              </div>
              <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* REST API */}
      <motion.section
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="glass-card p-6"
      >
        <div className="flex items-center gap-2 mb-2">
          <Database className="w-4.5 h-4.5" style={{ color: 'var(--accent-light)' }} />
          <h2 className="section-title">REST API Reference</h2>
        </div>
        <p className="text-[12px] mb-5" style={{ color: 'var(--text-muted)' }}>
          Client-side handlers backed by bundled static dataset. Swap{' '}
          <code className="text-[11px] px-1.5 py-0.5 rounded" style={{ background: 'var(--primary-subtle)', color: 'var(--primary-light)' }}>
            src/lib/energyData.ts
          </code>{' '}
          to connect to a live source (IEA / Our World in Data) without changing the UI.
        </p>
        <div className="space-y-2.5">
          {API_ROUTES.map(route => (
            <div key={route.path} className="p-4 rounded-xl" style={{ background: 'var(--bg-overlay)', border: '1px solid var(--divider)' }}>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="px-2 py-0.5 rounded text-[11px] font-bold"
                      style={{ background: 'var(--grad-primary)', color: '#fff' }}>
                  {route.method}
                </span>
                <code className="text-[13px] font-mono" style={{ color: 'var(--text-primary)' }}>{route.path}</code>
                {route.params && (
                  <code className="text-[11px] font-mono" style={{ color: 'var(--text-muted)' }}>{route.params}</code>
                )}
              </div>
              <p className="text-[12px]" style={{ color: 'var(--text-muted)' }}>{route.desc}</p>
            </div>
          ))}
        </div>
      </motion.section>

      {/* Folder tree + Setup - side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <motion.section
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="glass-card p-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <Layers className="w-4.5 h-4.5" style={{ color: 'var(--amber)' }} />
            <h2 className="section-title">Project Structure</h2>
          </div>
          <pre className="text-[11px] font-mono leading-relaxed overflow-x-auto p-4 rounded-xl"
               style={{ background: 'var(--bg-overlay)', color: 'var(--text-muted)', border: '1px solid var(--divider)' }}>
            {FOLDER_TREE}
          </pre>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="glass-card p-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <Terminal className="w-4.5 h-4.5" style={{ color: 'var(--primary-light)' }} />
            <h2 className="section-title">Setup Commands</h2>
          </div>
          <div className="space-y-2">
            {SETUP_CMDS.map(({ cmd, comment }) => (
              <div key={cmd} className="flex items-center gap-3 px-4 py-2.5 rounded-xl font-mono text-[12px]"
                   style={{ background: 'var(--bg-overlay)', border: '1px solid var(--divider)' }}>
                <span style={{ color: 'var(--primary)' }}>$</span>
                <code className="flex-1" style={{ color: 'var(--text-primary)' }}>{cmd}</code>
                <span className="hidden sm:block text-[10px]" style={{ color: 'var(--text-muted)' }}>{comment}</span>
              </div>
            ))}
          </div>
        </motion.section>
      </div>

      {/* Footer note */}
      <motion.p
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }}
        className="text-center text-[12px] pb-4"
        style={{ color: 'var(--text-muted)' }}
      >
        📊 EcoViz Sample Dataset v1.0 — plausible values for demonstration. Not official IEA data.
        <br />Built with ❤️ using React 19 + Three.js
      </motion.p>
    </div>
  );
}
