import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Globe2, BarChart3, Zap, Wind, Leaf,
  Info, X, TrendingUp, Factory,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const navItems = [
  { path: '/',            label: 'Dashboard',   icon: LayoutDashboard, desc: 'Overview' },
  { path: '/explore',     label: 'Explore',      icon: TrendingUp,      desc: 'Multi-chart' },
  { path: '/countries',   label: 'Countries',    icon: Globe2,          desc: 'Compare nations' },
  { path: '/renewables',  label: 'Renewables',   icon: Leaf,            desc: 'Clean energy' },
  { path: '/emissions',   label: 'Emissions',    icon: Wind,            desc: 'CO₂ & access' },
  { path: '/powerplant',  label: 'Power Plant',  icon: Factory,         desc: 'Build simulator', badge: 'NEW' },
  { path: '/about',       label: 'About',        icon: Info,            desc: 'Stack & API' },
];

interface AppSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

function SidebarContent({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center justify-between px-5 pt-5 pb-4">
        <div className="flex items-center gap-3">
          <div className="relative w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
               style={{ background: 'var(--grad-primary)', boxShadow: 'var(--shadow-glow-sm)' }}>
            <Zap className="w-[18px] h-[18px] text-white" strokeWidth={2.5} />
          </div>
          <div>
            <p className="font-display font-bold text-[1.05rem] gradient-text tracking-tight leading-none">EcoViz</p>
            <p className="text-[10px] mt-0.5" style={{ color: 'var(--text-muted)' }}>Global Energy · 2018–2023</p>
          </div>
        </div>
        <button onClick={onClose} className="lg:hidden icon-btn" aria-label="Close menu">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Divider */}
      <div className="mx-5 h-px mb-4" style={{ background: 'var(--divider)' }} />

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
        <p className="text-[10px] font-semibold uppercase tracking-widest px-3 pb-2" style={{ color: 'var(--text-muted)' }}>
          Navigation
        </p>
        {navItems.map(({ path, label, icon: Icon, desc, badge }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={() => { if (window.innerWidth < 1024) onClose(); }}
          >
            <Icon className="w-[17px] h-[17px] flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="leading-none">{label}</p>
              <p className="text-[10px] mt-0.5 leading-none opacity-60 truncate">{desc}</p>
            </div>
            {badge && (
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full"
                    style={{ background: 'var(--grad-primary)', color: '#fff', letterSpacing: '0.05em' }}>
                {badge}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer badge */}
      <div className="mx-4 mb-5 mt-4">
        <div className="p-3 rounded-xl" style={{ background: 'var(--bg-overlay)', border: '1px solid var(--divider)' }}>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: 'var(--primary)' }} />
            <p className="text-[11px] font-semibold" style={{ color: 'var(--primary-light)' }}>Live Preview Mode</p>
          </div>
          <p className="text-[10px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            12 countries · 6 years · 7 sources
          </p>
          <p className="text-[10px] mt-1 font-medium" style={{ color: 'var(--text-muted)' }}>EcoViz v1.1.0</p>
        </div>
      </div>
    </div>
  );
}

export default function AppSidebar({ isOpen, onClose }: AppSidebarProps) {
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="sidebar hidden lg:flex flex-col w-60 min-h-screen flex-shrink-0">
        <SidebarContent onClose={onClose} />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 lg:hidden"
              style={{ background: 'rgba(5,13,24,0.7)', backdropFilter: 'blur(4px)' }}
              onClick={onClose}
            />
            <motion.aside
              initial={{ x: -264, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -264, opacity: 0 }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="sidebar fixed inset-y-0 left-0 z-50 w-64 flex flex-col lg:hidden"
              style={{ boxShadow: '4px 0 32px rgba(0,0,0,0.4)' }}
            >
              <SidebarContent onClose={onClose} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
