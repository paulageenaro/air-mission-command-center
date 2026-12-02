import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { MissionData, Selection } from '../types';
import { SEVERITY_LABEL, STATUS_LABEL } from './timeline';

interface DossierCardProps {
  data: MissionData;
  selection: Selection;
  onSelect: (s: Selection) => void;
}

function Row({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[7.5rem_1fr] gap-3 py-1.5 border-b border-dashed border-pencil">
      <dt className="text-[10px] uppercase tracking-wider text-ink-faint pt-0.5">{k}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/** Index card with the full record for one unit or threat. Non-modal; Esc closes. */
export function DossierCard({ data, selection, onSelect }: DossierCardProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!selection) return;
    if (!returnTo.current) returnTo.current = document.activeElement as HTMLElement;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onSelect(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selection, onSelect]);

  useEffect(() => {
    if (selection === null && returnTo.current) {
      returnTo.current.focus?.();
      returnTo.current = null;
    }
  }, [selection]);

  const asset = selection?.kind === 'asset' ? data.assets.find((a) => a.id === selection.id) : undefined;
  const threat = selection?.kind === 'threat' ? data.threats.find((t) => t.id === selection.id) : undefined;
  const item = asset ?? threat;
  const links = item
    ? data.relations
        .filter((r) => (asset ? r.assetId === asset.id : r.threatId === threat!.id))
        .sort((a, b) => b.intensity - a.intensity)
    : [];

  return (
    <AnimatePresence>
      {item && (
        <motion.aside
          key={item.id}
          role="dialog"
          aria-modal="false"
          aria-labelledby="card-title"
          initial={{ opacity: 0, y: 30, rotate: 2 }}
          animate={{ opacity: 1, y: 0, rotate: 0.6 }}
          exit={{ opacity: 0, y: 30, rotate: 2 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="sheet fixed z-50 inset-x-3 bottom-3 max-h-[75vh] lg:inset-x-auto lg:right-6 lg:top-6 lg:bottom-6 lg:max-h-none lg:w-[420px] overflow-y-auto px-6 py-6"
        >
          {/* paper clip */}
          <svg aria-hidden="true" width="22" height="58" viewBox="0 0 22 58" className="absolute -top-3 right-14">
            <path d="M6 20 V8 a5 5 0 0 1 10 0 V44 a8 8 0 0 1 -16 0 V14" fill="none" stroke="#8A8F98" strokeWidth="2.2" />
          </svg>

          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">
                Ficha · {asset ? 'unidad aliada' : 'amenaza'}
              </p>
              <h2 id="card-title" className={`typed text-2xl leading-tight ${asset ? 'text-allied' : 'text-hostile'}`}>{item.name}</h2>
              <p className="font-mono text-xs text-ink-soft">{item.category}</p>
            </div>
            <button
              ref={closeRef}
              type="button"
              onClick={() => onSelect(null)}
              aria-label="Cerrar ficha"
              className="font-mono text-xl leading-none px-2 py-1 text-ink-soft hover:text-ink"
            >
              ×
            </button>
          </div>

          <p className="text-ink-soft leading-relaxed mb-4">{item.description}</p>

          <dl className="font-mono text-sm mb-5">
            {asset && (
              <>
                <Row k="Función">{asset.role}</Row>
                <Row k="Estado">
                  <span className={asset.status === 'operative' ? '' : 'text-hostile'}>{STATUS_LABEL[asset.status]}</span>
                </Row>
                <Row k="Efectivos">{asset.count}</Row>
                <Row k="Disponibilidad">
                  <span className="flex items-center gap-2">
                    <span className="h-1.5 w-24 bg-paper-dark rounded-sm overflow-hidden" aria-hidden="true">
                      <span className="block h-full bg-allied" style={{ width: `${asset.availability}%` }} />
                    </span>
                    {asset.availability}%
                  </span>
                </Row>
                <Row k="Velocidad">{asset.specs.speed}</Row>
                <Row k="Alcance">{asset.specs.range}</Row>
                <Row k="Armamento">{asset.specs.armament}</Row>
              </>
            )}
            {threat && (
              <>
                <Row k="Severidad">
                  <span className={threat.severity === 'critical' ? 'text-hostile font-semibold' : ''}>{SEVERITY_LABEL[threat.severity]}</span>
                </Row>
                <Row k="Probabilidad">{threat.probability}%</Row>
                <Row k="Impacto">{threat.impact}%</Row>
                <Row k="Zona">{threat.zone}</Row>
                <Row k="Contramedidas">{threat.countermeasures}</Row>
              </>
            )}
          </dl>

          <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint mb-2">Enlaces ({links.length})</h3>
          {links.length === 0 ? (
            <p className="hand text-2xl">Sin enlaces registrados</p>
          ) : (
            <ul className="space-y-2.5">
              {links.map((r) => {
                const otherId = asset ? r.threatId : r.assetId;
                const other = asset ? data.threats.find((t) => t.id === otherId)! : data.assets.find((a) => a.id === otherId)!;
                const counters = r.type === 'counters';
                return (
                  <li key={`${r.assetId}-${r.threatId}`} className="grid grid-cols-[1.6rem_1fr] gap-2 text-sm">
                    <svg aria-hidden="true" width="24" height="10" className="mt-1.5">
                      <line x1="0" y1="5" x2="24" y2="5" stroke={counters ? 'var(--color-allied)' : 'var(--color-hostile)'} strokeWidth={1 + r.intensity / 40} strokeDasharray={counters ? undefined : '5 3'} />
                    </svg>
                    <div>
                      <p className="font-mono text-xs">
                        <span className="text-ink-faint">{asset ? (counters ? 'Contrarresta' : 'Amenazado por') : counters ? 'Contrarrestada por' : 'Amenaza a'} · </span>
                        <button
                          type="button"
                          onClick={() => onSelect({ kind: asset ? 'threat' : 'asset', id: otherId })}
                          className="font-semibold underline decoration-dotted underline-offset-4 hover:decoration-solid"
                        >
                          {other.name}
                        </button>
                        <span className="text-ink-faint"> · {r.intensity}</span>
                      </p>
                      <p className="text-ink-soft">{r.description}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
