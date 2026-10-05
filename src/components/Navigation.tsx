import { useScrollProgress, useActiveSection } from '../hooks/useUtils';
import {
  Crosshair, BarChart3, Shield, AlertTriangle, GitBranch, FileCheck,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'hero', label: 'Inicio', icon: Crosshair },
  { id: 'summary', label: 'Resumen', icon: BarChart3 },
  { id: 'assets', label: 'Activos', icon: Shield },
  { id: 'threats', label: 'Amenazas', icon: AlertTriangle },
  { id: 'relations', label: 'Relaciones', icon: GitBranch },
  { id: 'closing', label: 'Cierre', icon: FileCheck },
];

const SECTION_IDS = NAV_ITEMS.map((n) => n.id);

export function Navigation() {
  const progress = useScrollProgress();
  const activeId = useActiveSection(SECTION_IDS);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {/* Progress bar */}
      <div className="fixed top-0 left-0 w-full h-[2px] z-50 bg-[var(--color-navy-800)]" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}>
        <div className="progress-bar h-full" style={{ width: `${progress}%` }} />
      </div>

      {/* Side nav - hidden on mobile */}
      <nav
        className="fixed left-0 top-1/2 -translate-y-1/2 z-40 hidden lg:flex flex-col gap-1 pl-3"
        aria-label="Navegación de secciones"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeId === item.id;
          return (
            <button
              key={item.id}
              onClick={() => scrollTo(item.id)}
              aria-label={`Ir a ${item.label}`}
              aria-current={isActive ? 'true' : undefined}
              className={`group flex items-center gap-2 py-2 pl-3 pr-4 border-l-2 transition-all duration-300 text-left ${
                isActive
                  ? 'border-l-[var(--color-accent)] text-[var(--color-accent)]'
                  : 'border-l-transparent text-[var(--color-text-dim)] hover:text-[var(--color-text-secondary)] hover:border-l-[var(--color-navy-600)]'
              }`}
            >
              <Icon size={14} />
              <span className={`text-xs font-medium tracking-wide transition-all duration-300 ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'} whitespace-nowrap`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
