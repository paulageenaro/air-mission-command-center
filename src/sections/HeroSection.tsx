import { motion } from 'framer-motion';
import { ChevronDown, Radio } from 'lucide-react';
import { useLiveClock } from '../hooks/useUtils';
import type { Mission } from '../types';

interface HeroProps {
  mission: Mission;
}

function RadarSvg() {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
      <svg width="500" height="500" viewBox="0 0 500 500" className="max-w-full max-h-full">
        {/* Concentric circles */}
        {[80, 140, 200].map((r) => (
          <circle key={r} cx="250" cy="250" r={r} fill="none" stroke="var(--color-accent)" strokeWidth="0.5" opacity="0.4" />
        ))}
        {/* Cross lines */}
        <line x1="250" y1="50" x2="250" y2="450" stroke="var(--color-accent)" strokeWidth="0.5" opacity="0.3" />
        <line x1="50" y1="250" x2="450" y2="250" stroke="var(--color-accent)" strokeWidth="0.5" opacity="0.3" />
        {/* Sweep */}
        <g className="radar-sweep" style={{ transformOrigin: '250px 250px' }}>
          <defs>
            <linearGradient id="sweepGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--color-accent)" stopOpacity="0.3" />
              <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M250,250 L250,50 A200,200 0 0,1 390,110 Z" fill="url(#sweepGrad)" />
          <line x1="250" y1="250" x2="250" y2="50" stroke="var(--color-accent)" strokeWidth="1.5" opacity="0.6" />
        </g>
        {/* Blips */}
        <circle cx="310" cy="180" r="3" fill="var(--color-accent)" className="pulse-glow" />
        <circle cx="190" cy="300" r="3" fill="var(--color-accent)" className="pulse-glow" />
        <circle cx="350" cy="280" r="2" fill="var(--color-status-red)" className="pulse-glow" />
      </svg>
    </div>
  );
}

export function HeroSection({ mission }: HeroProps) {
  const liveTime = useLiveClock();
  const formattedTime = new Date(liveTime).toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZone: 'UTC',
  });
  const formattedDate = new Date(liveTime).toLocaleDateString('es-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });

  return (
    <section
      id="hero"
      className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden hud-grid"
      aria-label="Portada de la misión"
    >
      <RadarSvg />

      {/* Classification banner */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="absolute top-6 left-1/2 -translate-x-1/2"
      >
        <div className="flex items-center gap-2 px-4 py-1.5 border border-[var(--color-status-amber)] rounded text-[var(--color-status-amber)] text-xs font-semibold tracking-[0.2em] uppercase">
          <Radio size={12} />
          {mission.classification}
        </div>
      </motion.div>

      <div className="relative z-10 text-center px-4">
        {/* Command center */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-xs tracking-[0.3em] uppercase text-[var(--color-text-dim)] mb-4"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          {mission.commandCenter}
        </motion.p>

        {/* Mission name */}
        <motion.h1
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.6, ease: 'easeOut' }}
          className="text-4xl sm:text-5xl md:text-7xl font-extrabold tracking-tight mb-4 glow-text"
          style={{ color: 'var(--color-accent)' }}
        >
          {mission.codeName}
        </motion.h1>

        {/* Status */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.9 }}
          className="flex items-center justify-center gap-3 mb-6"
        >
          <span className="flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--color-status-green)]/10 border border-[var(--color-status-green)]/30 text-[var(--color-status-green)] text-sm font-semibold tracking-wider">
            <span className="w-2 h-2 rounded-full bg-[var(--color-status-green)] pulse-glow" />
            {mission.status}
          </span>
        </motion.div>

        {/* Date/Time */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 1.1 }}
          className="flex flex-col items-center gap-1 text-[var(--color-text-secondary)]"
        >
          <p className="text-sm capitalize">{formattedDate}</p>
          <p
            className="text-2xl md:text-3xl font-bold text-[var(--color-accent)]"
            style={{ fontFamily: 'var(--font-mono)' }}
            aria-label={`Hora UTC: ${formattedTime}`}
          >
            {formattedTime}
            <span className="text-sm font-normal text-[var(--color-text-dim)] ml-2">UTC</span>
          </p>
        </motion.div>

        {/* Operation area */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 1.3 }}
          className="mt-4 text-xs tracking-[0.2em] text-[var(--color-text-dim)]"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          ÁREA DE OPERACIONES: {mission.operationArea}
        </motion.p>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 1.6 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-[var(--color-text-dim)]"
      >
        <span className="text-xs tracking-widest uppercase">Desplazar</span>
        <ChevronDown size={20} className="scroll-bounce" />
      </motion.div>
    </section>
  );
}
