import { useScrollProgress, useActiveSection } from '../hooks/useUtils';
import { CHAPTERS } from '../story/timeline';

const NAV_ITEMS = [
  { id: 'cover', label: 'Portada', short: 'P' },
  ...CHAPTERS.map((c) => ({ id: c.id, label: c.label, short: c.short })),
  { id: 'debrief', label: 'Informe', short: 'I' },
  { id: 'annex', label: 'Anexos', short: 'A' },
];

const SECTION_IDS = NAV_ITEMS.map((n) => n.id);

/** Binder index tabs down the left edge, plus a pencil-line reading progress bar. */
export function Navigation() {
  const progress = useScrollProgress();
  const activeId = useActiveSection(SECTION_IDS);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <div
        className="fixed top-0 left-0 w-full h-[3px] z-50"
        role="progressbar"
        aria-label="Progreso de lectura"
        aria-valuenow={Math.round(progress)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="h-full bg-hostile/80" style={{ width: `${progress}%` }} />
      </div>

      <nav className="fixed left-0 top-1/2 -translate-y-1/2 z-40 hidden lg:flex flex-col gap-1" aria-label="Índice del expediente">
        {NAV_ITEMS.map((item) => {
          const isActive = activeId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollTo(item.id)}
              aria-label={`Ir a ${item.label}`}
              aria-current={isActive ? 'true' : undefined}
              className={`tab group flex items-center gap-2 h-8 pl-3 pr-3 rounded-r-md font-mono text-xs transition-[width,color] duration-200 overflow-hidden ${
                isActive ? 'w-36 text-ink font-semibold' : 'w-11 hover:w-36 text-ink-soft'
              }`}
            >
              <span className="w-5 shrink-0 text-left typed">{item.short}</span>
              <span className={`whitespace-nowrap ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
