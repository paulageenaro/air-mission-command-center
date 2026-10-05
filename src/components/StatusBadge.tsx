import { AssetStatus, ThreatSeverity } from '../types';

export function StatusBadge({ status }: { status: AssetStatus | ThreatSeverity }) {
  const labels: Record<string, string> = {
    operative: 'OPERATIVO',
    limited: 'LIMITADO',
    inactive: 'INACTIVO',
    critical: 'CRÍTICO',
    high: 'ALTO',
    medium: 'MEDIO',
    low: 'BAJO',
  };

  const colors: Record<string, string> = {
    operative: 'bg-[var(--color-status-green)]',
    limited: 'bg-[var(--color-status-amber)]',
    inactive: 'bg-[var(--color-status-red)]',
    critical: 'bg-[var(--color-status-red)]',
    high: 'bg-[var(--color-status-amber)]',
    medium: 'bg-[var(--color-status-amber)]',
    low: 'bg-[var(--color-status-green)]',
  };

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider">
      <span className={`w-2 h-2 rounded-full ${colors[status]} ${status === 'operative' || status === 'critical' ? 'pulse-glow' : ''}`} />
      <span className="text-[var(--color-text-secondary)]">{labels[status] || status}</span>
    </span>
  );
}

export function AvailabilityBar({ value }: { value: number }) {
  const color = value >= 80 ? 'var(--color-status-green)' : value >= 50 ? 'var(--color-status-amber)' : 'var(--color-status-red)';

  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-[var(--color-navy-600)] rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{ width: `${value}%`, backgroundColor: color }}
        />
      </div>
      <span className="text-xs font-mono text-[var(--color-text-dim)]" style={{ fontFamily: 'var(--font-mono)' }}>
        {value}%
      </span>
    </div>
  );
}
