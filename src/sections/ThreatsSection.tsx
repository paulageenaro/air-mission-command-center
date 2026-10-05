import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RTooltip, ResponsiveContainer, Cell,
} from 'recharts';
import {
  ShieldAlert, Crosshair, Radio, Bot, Wifi, Cloud, AlertTriangle,
} from 'lucide-react';
import { AnimatedSection, StaggerContainer, staggerItem } from '../components/AnimatedSection';
import { StatusBadge } from '../components/StatusBadge';
import { useInView } from '../hooks/useUtils';
import type { Threat, ThreatType, ThreatSeverity } from '../types';

interface ThreatsProps {
  threats: Threat[];
}

const THREAT_ICONS: Record<ThreatType, typeof ShieldAlert> = {
  air_defense: ShieldAlert,
  hostile_fighters: Crosshair,
  electronic_interference: Radio,
  hostile_drones: Bot,
  cyber_threat: Wifi,
  weather: Cloud,
};

const SEVERITY_COLORS: Record<ThreatSeverity, string> = {
  critical: '#EF4444',
  high: '#F59E0B',
  medium: '#FB923C',
  low: '#22C55E',
};

const SEVERITY_ORDER: Record<ThreatSeverity, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

function ThreatCard({ threat }: { threat: Threat }) {
  const Icon = THREAT_ICONS[threat.type] || AlertTriangle;
  const severityColor = SEVERITY_COLORS[threat.severity];

  return (
    <motion.div variants={staggerItem}>
      <div className="glass-card hud-corners hud-corners-bottom p-4 h-full flex flex-col">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: `${severityColor}15`, color: severityColor }}
            >
              <Icon size={18} />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-[var(--color-text-primary)]">{threat.name}</h4>
              <p className="text-xs text-[var(--color-text-dim)]">{threat.category}</p>
            </div>
          </div>
          <StatusBadge status={threat.severity} />
        </div>

        <p className="text-xs text-[var(--color-text-secondary)] mb-3 flex-1 leading-relaxed">{threat.description}</p>

        <div className="grid grid-cols-2 gap-2 mb-3">
          <div className="bg-[var(--color-navy-800)]/50 rounded-lg p-2 text-center">
            <span className="text-xs text-[var(--color-text-dim)] block">Probabilidad</span>
            <span className="text-lg font-bold" style={{ fontFamily: 'var(--font-mono)', color: severityColor }}>
              {threat.probability}%
            </span>
          </div>
          <div className="bg-[var(--color-navy-800)]/50 rounded-lg p-2 text-center">
            <span className="text-xs text-[var(--color-text-dim)] block">Impacto</span>
            <span className="text-lg font-bold" style={{ fontFamily: 'var(--font-mono)', color: severityColor }}>
              {threat.impact}%
            </span>
          </div>
        </div>

        <div className="text-xs text-[var(--color-text-dim)]">
          <span className="uppercase tracking-wider">Zona:</span>{' '}
          <span className="text-[var(--color-text-secondary)]" style={{ fontFamily: 'var(--font-mono)' }}>{threat.zone}</span>
        </div>
      </div>
    </motion.div>
  );
}

function RiskMatrix({ threats }: { threats: Threat[] }) {
  const [ref, inView] = useInView(0.2);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Grid cells: 5x5
  const gridSize = 5;
  const cellSize = 60;
  const padding = 50;
  const svgW = gridSize * cellSize + padding + 20;
  const svgH = gridSize * cellSize + padding + 20;

  // Quadrant colors
  const getCellColor = (row: number, col: number) => {
    const sum = row + col;
    if (sum >= 7) return 'rgba(239, 68, 68, 0.12)';
    if (sum >= 5) return 'rgba(245, 158, 11, 0.08)';
    if (sum >= 3) return 'rgba(251, 146, 60, 0.05)';
    return 'rgba(34, 197, 94, 0.04)';
  };

  return (
    <div ref={ref} className="glass-card hud-corners hud-corners-bottom p-5">
      <h4 className="text-xs uppercase tracking-wider text-[var(--color-text-dim)] mb-4 flex items-center gap-2">
        <AlertTriangle size={12} className="text-[var(--color-accent)]" />
        Matriz de Riesgo — Probabilidad × Impacto
      </h4>
      <div className="overflow-x-auto">
        <svg
          width="100%"
          viewBox={`0 0 ${svgW} ${svgH}`}
          style={{ maxWidth: '500px', margin: '0 auto', display: 'block' }}
          role="img"
          aria-label="Matriz de riesgo con amenazas posicionadas por probabilidad e impacto"
        >
          {/* Grid cells */}
          {Array.from({ length: gridSize }, (_, row) =>
            Array.from({ length: gridSize }, (_, col) => (
              <rect
                key={`cell-${row}-${col}`}
                x={padding + col * cellSize}
                y={20 + (gridSize - 1 - row) * cellSize}
                width={cellSize}
                height={cellSize}
                fill={getCellColor(row + 1, col + 1)}
                stroke="var(--color-navy-600)"
                strokeWidth="0.5"
              />
            ))
          )}

          {/* X axis labels */}
          {['20', '40', '60', '80', '100'].map((label, i) => (
            <text
              key={`xl-${i}`}
              x={padding + i * cellSize + cellSize / 2}
              y={svgH - 5}
              textAnchor="middle"
              fill="var(--color-text-dim)"
              fontSize="9"
              fontFamily="var(--font-mono)"
            >
              {label}
            </text>
          ))}
          <text x={svgW / 2} y={svgH + 5} textAnchor="middle" fill="var(--color-text-secondary)" fontSize="10">
            Impacto →
          </text>

          {/* Y axis labels */}
          {['20', '40', '60', '80', '100'].map((label, i) => (
            <text
              key={`yl-${i}`}
              x={padding - 8}
              y={20 + (gridSize - 1 - i) * cellSize + cellSize / 2 + 3}
              textAnchor="end"
              fill="var(--color-text-dim)"
              fontSize="9"
              fontFamily="var(--font-mono)"
            >
              {label}
            </text>
          ))}
          <text x={10} y={svgH / 2} textAnchor="middle" fill="var(--color-text-secondary)" fontSize="10" transform={`rotate(-90, 10, ${svgH / 2})`}>
            Probabilidad →
          </text>

          {/* Threat points */}
          {threats.map((t) => {
            const cx = padding + (t.impact / 100) * (gridSize * cellSize);
            const cy = 20 + (1 - t.probability / 100) * (gridSize * cellSize);
            const isHovered = hoveredId === t.id;

            return (
              <g
                key={t.id}
                onMouseEnter={() => setHoveredId(t.id)}
                onMouseLeave={() => setHoveredId(null)}
                className="cursor-pointer"
              >
                {/* Glow ring */}
                {isHovered && (
                  <circle cx={cx} cy={cy} r="16" fill="none" stroke={SEVERITY_COLORS[t.severity]} strokeWidth="1" opacity="0.4" />
                )}
                <circle cx={cx} cy={cy} r="8" fill={SEVERITY_COLORS[t.severity]} opacity={isHovered ? 1 : 0.7} />
                <circle cx={cx} cy={cy} r="3" fill="white" opacity="0.8" />

                {/* Tooltip */}
                {isHovered && (
                  <g>
                    <rect
                      x={cx + 12}
                      y={cy - 28}
                      width={Math.max(t.name.length * 6.5, 120)}
                      height="40"
                      rx="4"
                      fill="var(--color-navy-800)"
                      stroke="var(--color-navy-600)"
                      strokeWidth="1"
                    />
                    <text x={cx + 18} y={cy - 12} fill="var(--color-text-primary)" fontSize="10" fontWeight="600">
                      {t.name}
                    </text>
                    <text x={cx + 18} y={cy + 4} fill="var(--color-text-dim)" fontSize="9" fontFamily="var(--font-mono)">
                      P:{t.probability}% I:{t.impact}%
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

function ThreatDistributionChart({ threats }: { threats: Threat[] }) {
  const [ref, inView] = useInView(0.2);

  const data = useMemo(() => {
    const byType: Record<string, { name: string; critical: number; high: number; medium: number; low: number }> = {};
    threats.forEach((t) => {
      if (!byType[t.category]) {
        byType[t.category] = { name: t.category, critical: 0, high: 0, medium: 0, low: 0 };
      }
      byType[t.category][t.severity]++;
    });
    return Object.values(byType);
  }, [threats]);

  const barData = useMemo(() => {
    return threats
      .map((t) => ({
        name: t.name.length > 15 ? t.name.substring(0, 15) + '…' : t.name,
        fullName: t.name,
        risk: Math.round((t.probability * t.impact) / 100),
        severity: t.severity,
      }))
      .sort((a, b) => b.risk - a.risk);
  }, [threats]);

  return (
    <div ref={ref} className="glass-card hud-corners hud-corners-bottom p-5">
      <h4 className="text-xs uppercase tracking-wider text-[var(--color-text-dim)] mb-4 flex items-center gap-2">
        <AlertTriangle size={12} className="text-[var(--color-accent)]" />
        Nivel de Riesgo por Amenaza
      </h4>
      <div style={{ height: 280 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={barData} layout="vertical" margin={{ left: 10, right: 20, top: 5, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-navy-600)" opacity={0.3} horizontal={false} />
            <XAxis
              type="number"
              domain={[0, 100]}
              tick={{ fill: 'var(--color-text-dim)', fontSize: 10 }}
              axisLine={{ stroke: 'var(--color-navy-600)' }}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={120}
              tick={{ fill: 'var(--color-text-secondary)', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />
            <RTooltip
              contentStyle={{
                backgroundColor: 'var(--color-navy-800)',
                border: '1px solid var(--color-navy-600)',
                borderRadius: '8px',
                color: 'var(--color-text-primary)',
                fontSize: '12px',
              }}
              formatter={(value: any, _name: any, entry: any) => [`Riesgo: ${value}%`, entry?.payload?.fullName ?? '']}
              cursor={{ fill: 'rgba(56, 189, 248, 0.05)' }}
            />
            <Bar dataKey="risk" radius={[0, 4, 4, 0]} maxBarSize={20}>
              {barData.map((entry, i) => (
                <Cell key={i} fill={SEVERITY_COLORS[entry.severity as ThreatSeverity]} opacity={0.8} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function ThreatsSection({ threats }: ThreatsProps) {
  const sorted = useMemo(
    () => [...threats].sort((a, b) => SEVERITY_ORDER[b.severity] - SEVERITY_ORDER[a.severity]),
    [threats]
  );

  return (
    <AnimatedSection
      id="threats"
      title="Amenazas Identificadas"
      subtitle="Evaluación de amenazas activas en el teatro de operaciones con análisis de riesgo."
    >
      {/* Threat cards */}
      <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
        {sorted.map((threat) => (
          <ThreatCard key={threat.id} threat={threat} />
        ))}
      </StaggerContainer>

      {/* Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RiskMatrix threats={threats} />
        <ThreatDistributionChart threats={threats} />
      </div>
    </AnimatedSection>
  );
}
