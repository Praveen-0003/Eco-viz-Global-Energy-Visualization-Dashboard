# EcoViz — Global Energy Dashboard

> Dark-first, 3D-powered energy visualization for 12 countries across 2018–2023.
> Works as a **Web App**, **PWA**, and **Android APK** from a single codebase.

![EcoViz Dashboard](./public/preview.png)

---

## ✨ Features

- 🌍 **3D Interactive Globe** — React Three Fiber + Three.js with country markers
- 📊 **7 Chart Types** — Donut, Line, Area, Bar, Radar, Scatter, Horizontal Bar
- 🗺️ **SVG Choropleth Map** — react-simple-maps with color-coded metrics
- 📱 **Mobile-First** — Responsive from 320px to 1920px
- 🌙 **Dark/Light Theme** — Persisted in localStorage
- 📄 **PDF Export** — One-click A4 report via jsPDF + html2canvas
- 📶 **PWA** — Offline shell, installable on Android/iOS
- 📦 **Android APK** — Via Capacitor (same codebase)
- ⚡ **Fast** — Code-split chunks, lazy-loaded heavy deps

---

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## 📱 Android APK

See [ANDROID_APK.md](./ANDROID_APK.md) for the full step-by-step guide.

```bash
npm run build
npx cap add android
npx cap sync
npx cap open android
# → Build APK in Android Studio
```

---

## 🗂️ Project Structure

```
ecoviz/
├── src/
│   ├── components/    # Layout, cards, charts, maps, providers
│   ├── pages/         # 6 routes: Dashboard, Explore, Countries, Renewables, Emissions, About
│   ├── lib/           # energyData.ts (12 countries × 6 years × 7 sources), utils
│   ├── types/         # TypeScript interfaces
│   └── styles/        # globals.css with design tokens
├── capacitor.config.ts
├── ANDROID_APK.md
└── README.md
```

---

## 🌐 Routes

| Route | Description |
|---|---|
| `/` | Dashboard — Globe, KPIs, Energy Mix, Trend |
| `/explore` | Multi-chart explorer (Area, Bar, Scatter) |
| `/countries` | Side-by-side comparison with Radar + Grouped Bar |
| `/renewables` | Solar/Wind/Hydro/Nuclear deep dive + podium |
| `/emissions` | CO₂ map, rankings, electricity access |
| `/about` | Stack docs, REST API reference, folder tree |

---

## 🎨 Design System

| Token | Value |
|---|---|
| `--background` | `#0a0f1a` deep space navy |
| `--primary` | `#00d97e` energy green |
| `--primary-glow` | `#00ff9d` neon glow |
| `--accent` | `#7c3aed` purple |
| Display font | Space Grotesk |
| Body font | Inter |

---

## 📊 Data

- **Source**: EcoViz Sample Dataset v1.0 (plausible realistic values, not official IEA figures)
- **Coverage**: 12 countries × 6 years (2018–2023) × 7 energy sources
- **Countries**: USA, IND, CHN, DEU, BRA, JPN, GBR, FRA, AUS, ZAF, RUS, CAN

---

## 🔌 REST API (client-side handlers)

```
GET /api/countries
GET /api/energy?country=USA&year=2023
GET /api/renewables?country=DEU
GET /api/emissions?year=2022
```

---

## 📜 License

MIT © EcoViz Contributors
