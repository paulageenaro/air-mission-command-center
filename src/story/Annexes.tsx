import { useState } from 'react';
import type { Asset, Selection, Threat } from '../types';
import { SEVERITY_LABEL, STATUS_LABEL } from './timeline';

interface AnnexesProps {
  assets: Asset[];
  threats: Threat[];
  onSelect: (s: Selection) => void;
}

function Sheet({ code, title, children }: { code: string; title: string; children: React.ReactNode }) {
  return (
    <div className="sheet taped px-5 py-8 md:px-8">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-faint">Anexo {code}</p>
      <h3 className="typed text-2xl mb-5">{title}</h3>
      {children}
    </div>
  );
}

const th = 'text-left font-normal text-[10px] uppercase tracking-wider text-ink-faint pb-2 pr-4 whitespace-nowrap';
const td = 'py-2 pr-4 border-t border-dashed border-pencil align-top';

/** Probability × impact on graph paper. Single series, so no legend; every point is named. */
function RiskPlot({ threats, onSelect }: { threats: Threat[]; onSelect: AnnexesProps['onSelect'] }) {
  const [hover, setHover] = useState<string | null>(null);
  const w = 560, h = 380, m = { l: 46, r: 16, t: 14, b: 40 };
  const lo = 30, hi = 100;
  const x = (v: number) => m.l + ((v - lo) / (hi - lo)) * (w - m.l - m.r);
  const y = (v: number) => h - m.b - ((v - lo) / (hi - lo)) * (h - m.t - m.b);
  const ticks = [30, 40, 50, 60, 70, 80, 90, 100];
  // nudge labels that would collide with a neighbour
  const labelDy: Record<string, number> = { t7: 14, t8: 14 };
  const hv = threats.find((t) => t.id === hover);

  return (
    <div className="relative graph-paper p-2">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label="Matriz de riesgo: probabilidad frente a impacto de cada amenaza. Los mismos datos están en la tabla del anexo B.">
        <rect x={x(70)} y={y(100)} width={x(100) - x(70)} height={y(70) - y(100)} fill="var(--color-hostile)" opacity="0.07" />
        <text x={x(99)} y={y(98)} textAnchor="end" fontSize="16" fontFamily="var(--font-hand)" fill="var(--color-hostile)">zona roja</text>
        {ticks.map((v) => (
          <g key={v} fontFamily="var(--font-mono)" fontSize="10" fill="var(--color-ink-faint)">
            <text x={x(v)} y={h - m.b + 16} textAnchor="middle">{v}</text>
            <text x={m.l - 8} y={y(v) + 3} textAnchor="end">{v}</text>
          </g>
        ))}
        <line x1={m.l} y1={h - m.b} x2={w - m.r} y2={h - m.b} stroke="var(--color-ink)" strokeWidth="1" />
        <line x1={m.l} y1={m.t} x2={m.l} y2={h - m.b} stroke="var(--color-ink)" strokeWidth="1" />
        <text x={(m.l + w - m.r) / 2} y={h - 4} textAnchor="middle" fontSize="11" fontFamily="var(--font-mono)" fill="var(--color-ink-soft)">Probabilidad (%)</text>
        <text transform={`translate(12 ${(m.t + h - m.b) / 2}) rotate(-90)`} textAnchor="middle" fontSize="11" fontFamily="var(--font-mono)" fill="var(--color-ink-soft)">Impacto (%)</text>

        {threats.map((t) => {
          const cx = x(t.probability), cy = y(t.impact), on = hover === t.id;
          return (
            <g
              key={t.id}
              role="button"
              tabIndex={0}
              aria-label={`${t.name}: probabilidad ${t.probability}%, impacto ${t.impact}%. Abrir ficha`}
              style={{ cursor: 'pointer', outline: 'none' }}
              onMouseEnter={() => setHover(t.id)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(t.id)}
              onBlur={() => setHover(null)}
              onClick={() => onSelect({ kind: 'threat', id: t.id })}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect({ kind: 'threat', id: t.id }))}
            >
              <circle cx={cx} cy={cy} r="14" fill="transparent" />
              <path d={`M${cx} ${cy - 7} L${cx + 7} ${cy} L${cx} ${cy + 7} L${cx - 7} ${cy} Z`} fill={on ? 'var(--color-hostile)' : 'var(--color-paper-light)'} stroke="var(--color-hostile)" strokeWidth="2" />
              <text x={cx + 11} y={cy + 4 + (labelDy[t.id] ?? 0)} fontSize="11" fontFamily="var(--font-mono)" fill="var(--color-ink)" fontWeight={on ? 600 : 400} paintOrder="stroke" stroke="var(--color-paper-light)" strokeWidth="3">
                {t.name}
              </text>
            </g>
          );
        })}
      </svg>
      {hv && (
        <div role="tooltip" className="pointer-events-none absolute left-3 top-3 sheet px-3 py-2 font-mono text-xs">
          <p className="font-semibold">{hv.name}</p>
          <p className="text-ink-faint">Probabilidad {hv.probability}% · Impacto {hv.impact}%</p>
          <p className="text-ink-faint">Severidad {SEVERITY_LABEL[hv.severity].toLowerCase()}</p>
        </div>
      )}
    </div>
  );
}

export function Annexes({ assets, threats, onSelect }: AnnexesProps) {
  const nameBtn = (kind: 'asset' | 'threat', id: string, name: string) => (
    <button type="button" onClick={() => onSelect({ kind, id })} className="text-left font-semibold text-ink underline decoration-dotted underline-offset-4 hover:decoration-solid">
      {name}
    </button>
  );

  return (
    <section id="annex" aria-labelledby="annex-title" className="px-4 md:px-8 lg:pl-20 py-24 max-w-6xl mx-auto">
      <h2 id="annex-title" className="typed text-3xl mb-2">Anexos</h2>
      <p className="text-ink-soft mb-12 max-w-2xl">Los datos completos detrás de la carta. Pulse un nombre para abrir su ficha.</p>

      <div className="grid gap-14">
        <Sheet code="A" title="Inventario de unidades">
          <div className="overflow-x-auto">
            <table className="w-full font-mono text-sm min-w-[640px]">
              <thead>
                <tr>
                  {['Unidad', 'Categoría', 'Función', 'Nº', 'Disponibilidad', 'Estado'].map((h) => <th key={h} className={th}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {assets.map((a) => (
                  <tr key={a.id}>
                    <td className={td}>{nameBtn('asset', a.id, a.name)}</td>
                    <td className={td}>{a.category}</td>
                    <td className={`${td} text-ink-soft`}>{a.role}</td>
                    <td className={`${td} tabular-nums`}>{a.count}</td>
                    <td className={td}>
                      <span className="flex items-center gap-2">
                        <span className="h-1.5 w-20 bg-paper-dark rounded-sm overflow-hidden" aria-hidden="true">
                          <span className="block h-full bg-allied rounded-sm" style={{ width: `${a.availability}%` }} />
                        </span>
                        <span className="tabular-nums">{a.availability}%</span>
                      </span>
                    </td>
                    <td className={`${td} ${a.status === 'operative' ? '' : 'text-hostile'}`}>
                      {a.status === 'operative' ? '■' : '□'} {STATUS_LABEL[a.status]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Sheet>

        <div className="grid gap-14">
          <Sheet code="B" title="Registro de amenazas">
            <div className="overflow-x-auto">
              <table className="w-full font-mono text-sm min-w-[520px]">
                <thead>
                  <tr>
                    {['Amenaza', 'Severidad', 'Prob.', 'Impacto', 'Zona'].map((h) => <th key={h} className={th}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {threats.map((t) => (
                    <tr key={t.id}>
                      <td className={td}>{nameBtn('threat', t.id, t.name)}</td>
                      <td className={`${td} ${t.severity === 'critical' ? 'text-hostile font-semibold' : ''}`}>{SEVERITY_LABEL[t.severity]}</td>
                      <td className={`${td} tabular-nums`}>{t.probability}%</td>
                      <td className={`${td} tabular-nums`}>{t.impact}%</td>
                      <td className={`${td} text-ink-soft`}>{t.zone}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Sheet>

          <Sheet code="C" title="Matriz de riesgo">
            <div className="max-w-3xl"><RiskPlot threats={threats} onSelect={onSelect} /></div>
            <p className="font-mono text-xs text-ink-faint mt-3 max-w-3xl">Ejes desde 30%: ninguna amenaza está por debajo.</p>
          </Sheet>
        </div>
      </div>

      <p className="typed text-center text-ink-faint mt-24">— Fin del expediente —</p>
    </section>
  );
}
