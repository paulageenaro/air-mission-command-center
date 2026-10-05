import { useAnimatedCounter, useInView } from '../hooks/useUtils';
import { motion } from 'framer-motion';
import React from 'react';

interface KpiCardProps {
  label: string;
  value: number;
  suffix?: string;
  icon: React.ReactNode;
  color?: string;
}

export function KpiCard({ label, value, suffix = '', icon, color = 'var(--color-accent)' }: KpiCardProps) {
  const [ref, inView] = useInView(0.3);
  const animatedValue = useAnimatedCounter(value, 1800, inView);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={inView ? { opacity: 1, scale: 1 } : {}}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="glass-card hud-corners hud-corners-bottom p-5 flex flex-col gap-3"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-widest text-[var(--color-text-dim)] font-medium">
          {label}
        </span>
        <div style={{ color }} className="opacity-70">
          {icon}
        </div>
      </div>
      <div className="flex items-baseline gap-1">
        <span
          className="text-3xl md:text-4xl font-bold font-[var(--font-mono)]"
          style={{ color, fontFamily: 'var(--font-mono)' }}
        >
          {animatedValue}
        </span>
        {suffix && (
          <span className="text-lg text-[var(--color-text-secondary)]" style={{ fontFamily: 'var(--font-mono)' }}>
            {suffix}
          </span>
        )}
      </div>
      <div
        className="h-[2px] w-full rounded-full opacity-30"
        style={{ background: `linear-gradient(90deg, ${color}, transparent)` }}
      />
    </motion.div>
  );
}
