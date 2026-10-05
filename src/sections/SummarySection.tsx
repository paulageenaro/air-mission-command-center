import { motion } from 'framer-motion';
import { Shield, AlertTriangle, Gauge, Radar, Target, Plane, Clock, MapPin } from 'lucide-react';
import { AnimatedSection } from '../components/AnimatedSection';
import { KpiCard } from '../components/KpiCard';
import { useInView } from '../hooks/useUtils';
import type { Mission, Asset, Threat } from '../types';

interface SummaryProps {
  mission: Mission;
  assets: Asset[];
  threats: Threat[];
}

function PhaseTimeline({ phases }: { phases: Mission['phases'] }) {
  const [ref, inView] = useInView(0.3);

  const statusColors: Record<string, string> = {
    completed: 'var(--color-status-green)',
    active: 'var(--color-accent)',
    pending: 'var(--color-text-dim)',
  };

  return (
    <div ref={ref} className="w-full overflow-x-auto pb-4">
      <div className="flex items-center justify-between min-w-[600px] relative px-4">
        {/* Background line */}
        <div className="absolute top-5 left-8 right-8 h-[2px] bg-[var(--color-navy-600)]" />

        {phases.map((phase, i) => (
          <motion.div
            key={phase.id}
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: i * 0.15 }}
            className="relative flex flex-col items-center gap-2 z-10"
          >
            {/* Node */}
            <div
              className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all ${
                phase.status === 'active' ? 'glow-accent' : ''
              }`}
              style={{
                borderColor: statusColors[phase.status],
                backgroundColor: phase.status === 'completed' ? statusColors[phase.status] : 'var(--color-navy-950)',
              }}
            >
              {phase.status === 'completed' ? (
                <svg width="14" height="14" viewBox="0 0 14 14" fill="white">
                  <path d="M5.5 9.5L2.5 6.5L3.5 5.5L5.5 7.5L10.5 2.5L11.5 3.5L5.5 9.5Z" />
                </svg>
              ) : phase.status === 'active' ? (
                <div className="w-3 h-3 rounded-full pulse-glow" style={{ backgroundColor: statusColors[phase.status] }} />
              ) : (
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: statusColors[phase.status], opacity: 0.3 }} />
              )}
            </div>

            {/* Label */}
            <span
              className="text-xs font-medium text-center whitespace-nowrap"
              style={{ color: statusColors[phase.status] }}
            >
              {phase.name}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function TacticalMap({ assets, threats }: { assets: Asset[]; threats: Threat[] }) {
  return (
    <div className="glass-card hud-corners hud-corners-bottom p-4 overflow-hidden" role="img" aria-label="Mapa táctico del área de operaciones">
      <div className="flex items-center gap-2 mb-3">
        <MapPin size={14} className="text-[var(--color-accent)]" />
        <span className="text-xs uppercase tracking-widest text-[var(--color-text-dim)]">Mapa Táctico — Sector Norte-7</span>
      </div>
      <svg viewBox="0 0 800 500" className="w-full" style={{ maxHeight: '350px' }}>
        {/* Grid */}
        {Array.from({ length: 20 }, (_, i) => (
          <line key={`gv${i}`} x1={i * 40} y1="0" x2={i * 40} y2="500" stroke="var(--color-navy-600)" strokeWidth="0.5" opacity="0.3" />
        ))}
        {Array.from({ length: 13 }, (_, i) => (
          <line key={`gh${i}`} x1="0" y1={i * 40} x2="800" y2="500" stroke="var(--color-navy-600)" strokeWidth="0.5" opacity="0.3" />
        ))}

        {/* Operation zone */}
        <polygon
          points="280,80 620,60 680,200 650,380 350,400 240,280"
          className="tactical-zone"
          opacity="0.6"
        />
        <text x="440" y="240" textAnchor="middle" fill="var(--color-accent)" fontSize="12" opacity="0.5" fontFamily="var(--font-mono)">
          ZONA DE OPERACIONES
        </text>

        {/* Friendly zone */}
        <rect x="40" y="300" width="200" height="160" rx="4" fill="rgba(34, 197, 94, 0.05)" stroke="var(--color-status-green)" strokeWidth="1" strokeDasharray="6 3" opacity="0.5" />
        <text x="140" y="330" textAnchor="middle" fill="var(--color-status-green)" fontSize="10" opacity="0.6" fontFamily="var(--font-mono)">
          ZONA ALIADA
        </text>

        {/* Threat zones */}
        <ellipse cx="560" cy="150" rx="100" ry="70" fill="rgba(239, 68, 68, 0.06)" stroke="var(--color-status-red)" strokeWidth="1" strokeDasharray="4 3" opacity="0.5" />
        <text x="560" y="155" textAnchor="middle" fill="var(--color-status-red)" fontSize="9" opacity="0.6" fontFamily="var(--font-mono)">
          SAM HOSTIL
        </text>

        <ellipse cx="500" cy="340" rx="80" ry="50" fill="rgba(245, 158, 11, 0.06)" stroke="var(--color-status-amber)" strokeWidth="1" strokeDasharray="4 3" opacity="0.5" />
        <text x="500" y="345" textAnchor="middle" fill="var(--color-status-amber)" fontSize="9" opacity="0.6" fontFamily="var(--font-mono)">
          BATERÍAS COSTERAS
        </text>

        {/* Routes */}
        <path d="M140,380 Q200,350 300,300 Q400,250 450,200" className="tactical-route" />
        <path d="M140,400 Q250,380 400,350 Q500,320 550,250" className="tactical-route" opacity="0.4" />

        {/* Asset positions */}
        {assets.map((asset) => {
          const cx = (asset.position.x / 100) * 800;
          const cy = (asset.position.y / 100) * 500;
          const color = asset.status === 'operative' ? 'var(--color-status-green)' : 'var(--color-status-amber)';
          return (
            <g key={asset.id}>
              <circle cx={cx} cy={cy} r="6" fill={color} opacity="0.3" />
              <circle cx={cx} cy={cy} r="3" fill={color} />
              <text x={cx + 10} y={cy + 4} fill="var(--color-text-secondary)" fontSize="8" fontFamily="var(--font-mono)">
                {asset.name}
              </text>
            </g>
          );
        })}

        {/* Compass */}
        <g transform="translate(750, 460)">
          <circle cx="0" cy="0" r="18" fill="none" stroke="var(--color-navy-600)" strokeWidth="1" />
          <text x="0" y="-8" textAnchor="middle" fill="var(--color-accent)" fontSize="10" fontFamily="var(--font-mono)" fontWeight="bold">N</text>
          <line x1="0" y1="-4" x2="0" y2="4" stroke="var(--color-accent)" strokeWidth="1.5" />
        </g>

        {/* Scale */}
        <g transform="translate(40, 480)">
          <line x1="0" y1="0" x2="80" y2="0" stroke="var(--color-text-dim)" strokeWidth="1" />
          <line x1="0" y1="-4" x2="0" y2="4" stroke="var(--color-text-dim)" strokeWidth="1" />
          <line x1="80" y1="-4" x2="80" y2="4" stroke="var(--color-text-dim)" strokeWidth="1" />
          <text x="40" y="-6" textAnchor="middle" fill="var(--color-text-dim)" fontSize="8" fontFamily="var(--font-mono)">REF: 50u</text>
        </g>
      </svg>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mt-3 text-xs text-[var(--color-text-dim)]">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[var(--color-status-green)]" /> Activos aliados
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[var(--color-status-red)]" /> Zona hostil
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-4 h-[1px] border-t border-dashed border-[var(--color-accent)]" /> Ruta
        </span>
      </div>
    </div>
  );
}

export function SummarySection({ mission, assets, threats }: SummaryProps) {
  return (
    <AnimatedSection
      id="summary"
      title="Resumen de la Misión"
      subtitle="Visión general del estado operativo, fases y métricas clave de la misión."
    >
      {/* Objective */}
      <div className="glass-card hud-corners hud-corners-bottom p-5 mb-8">
        <div className="flex items-start gap-3">
          <Target size={18} className="text-[var(--color-accent)] mt-0.5 shrink-0" />
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--color-accent)] mb-2">Objetivo</h3>
            <p className="text-[var(--color-text-secondary)] text-sm leading-relaxed">{mission.objective}</p>
          </div>
        </div>
      </div>

      {/* Phase timeline */}
      <div className="mb-10">
        <div className="flex items-center gap-2 mb-4">
          <Clock size={14} className="text-[var(--color-accent)]" />
          <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--color-text-dim)]">Fases de la misión</h3>
        </div>
        <PhaseTimeline phases={mission.phases} />
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <KpiCard
          label="Activos Desplegados"
          value={mission.kpis.totalAssets}
          icon={<Shield size={20} />}
          color="var(--color-accent)"
        />
        <KpiCard
          label="Amenazas Identificadas"
          value={mission.kpis.totalThreats}
          icon={<AlertTriangle size={20} />}
          color="var(--color-status-amber)"
        />
        <KpiCard
          label="Nivel de Riesgo"
          value={mission.kpis.globalRiskLevel}
          suffix="%"
          icon={<Gauge size={20} />}
          color="var(--color-status-red)"
        />
        <KpiCard
          label="Cobertura"
          value={mission.kpis.coveragePercent}
          suffix="%"
          icon={<Radar size={20} />}
          color="var(--color-status-green)"
        />
      </div>

      {/* Tactical Map */}
      <TacticalMap assets={assets} threats={threats} />
    </AnimatedSection>
  );
}
