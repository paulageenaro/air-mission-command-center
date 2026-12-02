import { useMemo, useState, type ReactNode } from 'react';
import type { MissionData, Selection } from '../types';
import { useStoryProgress } from '../hooks/useUtils';
import { ChartTable } from './ChartTable';
import {
  CHAPTERS, CHAPTER_IDS, PHASE_STATUS_LABEL, SEVERITY_LABEL, chapterPresence, flightProgress, formatUtc,
  hasDeparted, homeBase, isAirborne, missionClock, relationDraw, relationOrder, threatOrder, threatReveal,
} from './timeline';

interface StoryboardProps {
  data: MissionData;
  selectedId: string | null;
  onSelect: (s: Selection) => void;
}

function Chapter({ index, eyebrow, title, when, children }: { index: number; eyebrow: ReactNode; title: string; when: string; children: ReactNode }) {
  return (
    <article
      id={CHAPTERS[index].id}
      aria-labelledby={`${CHAPTERS[index].id}-title`}
      className="min-h-[85vh] lg:min-h-screen flex items-center py-10 lg:py-0 scroll-mt-[24rem] lg:scroll-mt-0"
    >
      <div className="sheet taped w-full px-6 py-7 md:px-8">
        <div className="flex items-center justify-between gap-3 mb-3 text-[11px] uppercase tracking-[0.18em] font-mono text-ink-faint">
          {eyebrow}
        </div>
        <h2 id={`${CHAPTERS[index].id}-title`} className="typed text-3xl md:text-[2.1rem] leading-tight mb-1">{title}</h2>
        <p className="font-mono text-xs text-ink-faint mb-5">{when}</p>
        <div className="space-y-3 text-[1.02rem] leading-relaxed text-ink-soft">{children}</div>
      </div>
    </article>
  );
}

function PhaseTag({ data, phaseId, n }: { data: MissionData; phaseId: string; n: string }) {
  const phases = data.mission.phases;
  const i = phases.findIndex((p) => p.id === phaseId);
  const p = phases[i];
  return (
    <>
      <span>Fase {n} de {phases.length}</span>
      <span className={`stamp text-[10px] py-0 ${p.status === 'pending' ? '' : 'stamp-allied'}`} style={{ transform: 'rotate(-3deg)' }}>
        {PHASE_STATUS_LABEL[p.status]}
      </span>
    </>
  );
}

const span = (iso: string | null, end: string | null) =>
  iso ? `${formatUtc(iso)}${end ? ` → ${formatUtc(end).split(' · ')[1]}` : ' → en curso'}` : 'Sin hora asignada';

export function Storyboard({ data, selectedId, onSelect }: StoryboardProps) {
  const { mission, assets, threats, relations } = data;
  const t = useStoryProgress(CHAPTER_IDS);
  const [hovered, setHovered] = useState<string | null>(null);

  const ph = (id: string) => mission.phases.find((p) => p.id === id)!;
  const base = homeBase(assets);
  const flyers = useMemo(() => assets.filter(isAirborne), [assets]);
  const tOrder = useMemo(() => threatOrder(threats), [threats]);
  const rOrder = useMemo(() => relationOrder(relations), [relations]);

  // ----- tally shown above the chart, all derived from t -----
  const totalAir = flyers.reduce((s, a) => s + a.count, 0);
  const airborne = flyers.reduce((s, a, k) => s + (hasDeparted(t, k) ? a.count : 0), 0);
  const onStation = flyers.filter((_, k) => flightProgress(t, k) >= 1).length;
  const located = tOrder.filter((_, i) => threatReveal(t, i) > 0.5).length;
  const linked = rOrder.filter((_, i) => relationDraw(t, i) > 0.5).length;
  const clock = missionClock(t, mission.phases);

  const counters = relations.filter((r) => r.type === 'counters').length;
  const bySeverity = (['critical', 'high', 'medium', 'low'] as const)
    .map((s) => ({ s, n: threats.filter((x) => x.severity === s).length }))
    .filter((x) => x.n > 0);
  const limited = assets.filter((a) => a.status !== 'operative');
  const exposed = useMemo(() => {
    const score = new Map<string, number>();
    relations.filter((r) => r.type === 'threatened_by').forEach((r) => score.set(r.assetId, (score.get(r.assetId) ?? 0) + r.intensity));
    const top = [...score.entries()].sort((a, b) => b[1] - a[1])[0];
    return top ? { asset: assets.find((a) => a.id === top[0])!, score: top[1] } : null;
  }, [assets, relations]);
  const unanswered = threats.filter((th) => !relations.some((r) => r.threatId === th.id && r.type === 'counters'));

  const hoverItem = hovered ? assets.find((a) => a.id === hovered) ?? threats.find((x) => x.id === hovered) : null;
  const pendingStamp = chapterPresence(t, 5, true);

  const openBtn = (kind: 'asset' | 'threat', id: string, label: string) => (
    <button
      type="button"
      onClick={() => onSelect({ kind, id })}
      className={`underline decoration-dotted underline-offset-4 hover:decoration-solid ${kind === 'asset' ? 'text-allied' : 'text-hostile'}`}
    >
      {label}
    </button>
  );

  return (
    <section id="story" aria-label="Desarrollo de la misión" className="relative lg:grid lg:grid-cols-[minmax(340px,430px)_1fr] lg:gap-10 px-4 md:px-8 lg:pl-20 lg:pr-8">
      {/* ---------- sticky chart ---------- */}
      <div className="sticky top-0 z-20 lg:h-screen lg:order-2 lg:self-start flex flex-col py-2 lg:py-6 bg-paper/95 lg:bg-transparent">
        {/* clock + tally */}
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1 px-1 pb-2 border-b border-dashed border-pencil" aria-live="off">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-faint">{clock.phase.name}</p>
            <p className="typed text-xl md:text-2xl leading-none">
              {clock.date} <span className="text-allied">{clock.time}</span>
              {clock.note && <span className="font-mono text-[11px] text-ink-faint ml-2 uppercase tracking-wider">{clock.note}</span>}
            </p>
          </div>
          <dl className="hidden sm:grid grid-cols-4 gap-x-5 font-mono text-xs">
            {[
              ['En vuelo', `${airborne}/${totalAir}`],
              ['En posición', `${onStation}/${flyers.length}`],
              ['Amenazas', `${located}/${threats.length}`],
              ['Enlaces', `${linked}/${relations.length}`],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-[10px] uppercase tracking-wider text-ink-faint">{k}</dt>
                <dd className="text-base font-semibold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* the chart */}
        <div className="relative mt-2 lg:flex-1 lg:min-h-0 flex items-center justify-center lg:[container-type:size]">
          <div className="sheet relative w-full aspect-[10/7] lg:w-[min(100cqw,calc(100cqh*10/7))]">
            <ChartTable
              t={t}
              assets={assets}
              threats={threats}
              relations={relations}
              hovered={hovered}
              onHover={setHovered}
              onSelect={onSelect}
              selectedId={selectedId}
            />
          </div>

          {hoverItem && (
            <div role="tooltip" className="pointer-events-none absolute right-3 top-3 sheet px-3 py-2 max-w-[15rem] font-mono text-xs">
              <p className="font-semibold text-ink">{hoverItem.name}</p>
              <p className="text-ink-faint">
                {hoverItem.category} ·{' '}
                {'severity' in hoverItem ? `severidad ${SEVERITY_LABEL[hoverItem.severity].toLowerCase()}` : `${hoverItem.availability}% disp.`}
              </p>
              <p className="text-ink-faint mt-1">Clic para abrir la ficha</p>
            </div>
          )}

          {pendingStamp > 0 && (
            <div className="pointer-events-none absolute left-[6%] top-[24%]" style={{ opacity: pendingStamp }}>
              <span className="stamp bg-paper-light/70 text-lg md:text-3xl" style={{ transform: `rotate(-10deg) scale(${1.25 - pendingStamp * 0.25})` }}>
                Fase pendiente
              </span>
            </div>
          )}
        </div>

        {/* legend */}
        <ul className="flex flex-wrap gap-x-4 md:gap-x-5 gap-y-0.5 pt-2 font-mono text-[10px] md:text-[11px] text-ink-soft" aria-label="Leyenda">
          <li className="flex items-center gap-1.5"><svg width="18" height="12"><rect x="1" y="1" width="16" height="10" fill="none" stroke="var(--color-allied)" strokeWidth="1.6" /></svg>Unidad aliada</li>
          <li className="flex items-center gap-1.5"><svg width="18" height="12"><rect x="1" y="1" width="16" height="10" fill="none" stroke="var(--color-allied)" strokeWidth="1.6" strokeDasharray="3 2" /></svg>Disponibilidad limitada</li>
          <li className="flex items-center gap-1.5"><svg width="14" height="14"><path d="M7 1 L13 7 L7 13 L1 7Z" fill="none" stroke="var(--color-hostile)" strokeWidth="1.6" /></svg>Amenaza (círculo = impacto)</li>
          <li className="flex items-center gap-1.5"><svg width="24" height="6"><line x1="0" y1="3" x2="24" y2="3" stroke="var(--color-allied)" strokeWidth="2.4" /></svg>Contrarresta</li>
          <li className="flex items-center gap-1.5"><svg width="24" height="6"><line x1="0" y1="3" x2="24" y2="3" stroke="var(--color-hostile)" strokeWidth="2.4" strokeDasharray="5 3" /></svg>Amenaza a</li>
        </ul>
      </div>

      {/* ---------- chapters ---------- */}
      <div className="relative z-10 lg:order-1 pb-[45vh]">
        <Chapter index={0} eyebrow={<PhaseTag data={data} phaseId="plan" n="1" />} title="Sobre la mesa" when={span(ph('plan').startTime, ph('plan').endTime)}>
          <p>{mission.objective}</p>
          <p>
            Se traza la zona de operaciones sobre la carta del {mission.operationArea.toLowerCase()}. El mando se ejerce desde el{' '}
            <strong className="font-semibold text-ink">{mission.commandCenter.toLowerCase()}</strong>, con {openBtn('asset', base.id, base.name)} como base de partida.
          </p>
          <p className="font-mono text-xs text-ink-faint">Desplace para avanzar el reloj de la misión.</p>
        </Chapter>

        <Chapter index={1} eyebrow={<PhaseTag data={data} phaseId="takeoff" n="2" />} title="Despegue" when={span(ph('takeoff').startTime, ph('takeoff').endTime)}>
          <p>
            Despegan <strong className="font-semibold text-ink">{totalAir} aeronaves</strong> en {flyers.length} formaciones desde {base.name}, por orden de salida:
          </p>
          <ol className="font-mono text-sm space-y-0.5 list-decimal list-inside">
            {flyers.map((a) => (
              <li key={a.id}>
                {openBtn('asset', a.id, a.name)} <span className="text-ink-faint">· {a.count} × {a.category.toLowerCase()}</span>
              </li>
            ))}
          </ol>
          {limited.length > 0 && (
            <p>
              Ojo: {limited.map((a) => `${a.name} sale al ${a.availability}% de disponibilidad`).join('; ')}.
            </p>
          )}
        </Chapter>

        <Chapter index={2} eyebrow={<PhaseTag data={data} phaseId="transit" n="3" />} title="Tránsito" when={span(ph('transit').startTime, ph('transit').endTime)}>
          <p>
            Las formaciones cruzan hacia sus estaciones de patrulla. Con todas en posición, la cobertura del sector alcanza el{' '}
            <strong className="font-semibold text-ink">{mission.kpis.coveragePercent}%</strong>.
          </p>
          <p>
            {assets.filter((a) => !isAirborne(a)).map((a, i, arr) => (
              <span key={a.id}>
                {openBtn('asset', a.id, a.name)}
                {i < arr.length - 1 ? ' y ' : ''}
              </span>
            ))}{' '}
            permanecen en tierra, dentro de la zona aliada.
          </p>
        </Chapter>

        <Chapter index={3} eyebrow={<PhaseTag data={data} phaseId="operations" n="4" />} title="Lo que nos espera" when={span(ph('operations').startTime, ph('operations').endTime)}>
          <p>
            Al entrar en la zona se localizan <strong className="font-semibold text-ink">{threats.length} amenazas</strong>:{' '}
            {bySeverity.map((x) => `${x.n} ${SEVERITY_LABEL[x.s].toLowerCase()}${x.n > 1 ? 's' : ''}`).join(', ')}. El radio de cada círculo es su impacto estimado.
          </p>
          <p>
            La primera de la lista es {openBtn('threat', tOrder[0].id, tOrder[0].name)}: probabilidad {tOrder[0].probability}%, impacto {tOrder[0].impact}%.
          </p>
          <p>
            {threats.filter((x) => !x.position && x.type !== 'weather').map((x, i, arr) => (
              <span key={x.id}>
                {openBtn('threat', x.id, x.name)}
                {i < arr.length - 1 ? ' y ' : ''}
              </span>
            ))}{' '}
            no tienen posición fija: se anotan fuera de carta.
          </p>
        </Chapter>

        <Chapter index={4} eyebrow={<PhaseTag data={data} phaseId="operations" n="4" />} title="Quién responde a quién" when="Mismo periodo · análisis de enlaces">
          <p>
            Se trazan <strong className="font-semibold text-ink">{relations.length} enlaces</strong>: {counters} en azul, donde una unidad propia
            contrarresta una amenaza, y {relations.length - counters} en rojo discontinuo, donde la amenaza pone en riesgo a la unidad. El grosor es la intensidad.
          </p>
          {exposed && (
            <p>
              La unidad más expuesta es {openBtn('asset', exposed.asset.id, exposed.asset.name)}, con {relations.filter((r) => r.assetId === exposed.asset.id && r.type === 'threatened_by').length} amenazas apuntándole.
            </p>
          )}
          {unanswered.length > 0 && (
            <p>
              Sin respuesta directa: {unanswered.map((x, i) => (
                <span key={x.id}>
                  {openBtn('threat', x.id, x.name)}
                  {i < unanswered.length - 1 ? ', ' : ''}
                </span>
              ))}.
            </p>
          )}
          <p className="font-mono text-xs text-ink-faint">Pase el cursor sobre una unidad para aislar sus enlaces.</p>
        </Chapter>

        <Chapter index={5} eyebrow={<PhaseTag data={data} phaseId="return" n="5" />} title="Regreso" when={span(ph('return').startTime, ph('return').endTime)}>
          <p>
            Esta fase aún no ha empezado. Las líneas discontinuas son las rutas previstas de vuelta a {base.name}; no hay hora asignada.
          </p>
          <p>La evaluación de riesgo de la siguiente hoja se hace con la misión todavía en curso.</p>
        </Chapter>
      </div>
    </section>
  );
}
