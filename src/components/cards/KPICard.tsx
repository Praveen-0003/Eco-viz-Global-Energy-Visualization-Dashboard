import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: number;
  unit: string;
  previousValue?: number;
  icon: React.ReactNode;
  accentColor: string;
  accentGlow: string;
  delay?: number;
  format?: (v: number) => string;
  subtitle?: string;
}

function useCountUp(target: number, duration = 1000) {
  const [current, setCurrent] = useState(0);
  const rafRef = useRef(0);
  const startRef = useRef<number | null>(null);
  const fromRef = useRef(0);

  useEffect(() => {
    fromRef.current = current;
    startRef.current = null;

    const animate = (ts: number) => {
      if (!startRef.current) startRef.current = ts;
      const elapsed = ts - startRef.current;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCurrent(fromRef.current + (target - fromRef.current) * eased);
      if (progress < 1) rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  return current;
}

export default function KPICard({
  title, value, unit, previousValue, icon,
  accentColor, accentGlow, delay = 0, format, subtitle,
}: KPICardProps) {
  const animated = useCountUp(value);
  const displayVal = format ? format(animated) : animated.toFixed(1);

  const pctChange = previousValue && previousValue !== 0
    ? ((value - previousValue) / Math.abs(previousValue)) * 100
    : null;
  const isUp   = pctChange !== null && pctChange > 0.05;
  const isDown = pctChange !== null && pctChange < -0.05;

  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: [0.16, 1, 0.3, 1] }}
      className="glass-card p-5 flex flex-col gap-4 cursor-default"
      whileHover={{ scale: 1.02, y: -3 }}
      style={{
        background: `linear-gradient(135deg, var(--card-bg), color-mix(in srgb, ${accentColor} 4%, var(--card-bg)))`,
      }}
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        {/* Icon */}
        <div
          className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0"
          style={{
            background: `color-mix(in srgb, ${accentColor} 12%, transparent)`,
            border: `1px solid color-mix(in srgb, ${accentColor} 22%, transparent)`,
            color: accentColor,
            boxShadow: `0 0 16px color-mix(in srgb, ${accentColor} 15%, transparent)`,
          }}
        >
          {icon}
        </div>

        {/* Trend badge */}
        {pctChange !== null && (
          <span
            className="flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-full"
            style={
              isDown
                ? { background: 'var(--primary-subtle)', color: 'var(--primary-light)', border: '1px solid rgba(16,185,129,0.2)' }
                : isUp
                  ? { background: 'var(--danger-subtle)', color: 'var(--danger)', border: '1px solid rgba(244,63,94,0.2)' }
                  : { background: 'var(--bg-overlay)', color: 'var(--text-muted)', border: '1px solid var(--divider)' }
            }
          >
            {isUp ? <TrendingUp className="w-2.5 h-2.5" /> : isDown ? <TrendingDown className="w-2.5 h-2.5" /> : <Minus className="w-2.5 h-2.5" />}
            {Math.abs(pctChange).toFixed(1)}%
          </span>
        )}
      </div>

      {/* Value */}
      <div>
        <div className="flex items-baseline gap-1.5">
          <span
            className="font-display text-3xl font-bold leading-none tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            {displayVal}
          </span>
          <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>{unit}</span>
        </div>
        <p className="mt-1.5 text-[0.8125rem]" style={{ color: 'var(--text-muted)' }}>{title}</p>
        {subtitle && (
          <p className="mt-0.5 text-[10px]" style={{ color: 'var(--text-muted)', opacity: 0.7 }}>{subtitle}</p>
        )}
      </div>

      {/* Bottom color bar */}
      <div
        className="absolute bottom-0 left-0 right-0 h-[2px] rounded-b-[18px] opacity-0 group-hover:opacity-100 transition-opacity"
        style={{ background: `linear-gradient(90deg, ${accentColor}, transparent)` }}
      />
    </motion.div>
  );
}
