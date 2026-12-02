import { useMemo } from 'react';
import type { Asset, Relation, Selection, Threat } from '../types';
import {
  ASSET_CODE, H, OFFMAP_BOX, SEVERITY_LABEL, STATUS_LABEL, W,
  chapterPresence, flightCurve, flightProgress, hasDeparted, homeBase, isAirborne, lerp,
  offMapThreats, relationDraw, relationOrder, returnPlan, span, threatOrder, threatPoint,
  threatReveal, toSvg, type Pt,
} from './timeline';

interface ChartTableProps {
  t: number;
  assets: Asset[];
  threats: Threat[];
  relations: Relation[];
  hovered: string | null;
  onHover: (id: string | null) => void;
  onSelect: (s: Selection) => void;
  selectedId: string | null;
}

const ALLIED = 'var(--color-allied)';
const HOSTILE = 'var(--color-hostile)';
const INK = 'var(--color-ink)';
const PENCIL = 'var(--color-pencil)';

/** Static drawing of the sector: grid, coast, relief, zones. Hand-drawn wobble via an SVG filter. */
function BaseChart({ t }: { t: number }) {
  const cols = 'ABCDEFGHIJ';
  const zoneIn = span(t, 0.15, 0.55);
  return (
    <g>
      <defs>
        <filter id="pencil" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" />
          <feDisplacementMap in="SourceGraphic" scale="3" />
        </filter>
        <pattern id="sea" width="10" height="7" patternUnits="userSpaceOnUse">
          <path d="M0 4 Q2.5 2 5 4 T10 4" fill="none" stroke={ALLIED} strokeWidth="0.6" opacity="0.35" />
        </pattern>
        <pattern id="hatch-hostile" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="7" stroke={HOSTILE} strokeWidth="1" opacity="0.28" />
        </pattern>
        <pattern id="hatch-allied" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(135)">
          <line x1="0" y1="0" x2="0" y2="9" stroke={ALLIED} strokeWidth="0.8" opacity="0.2" />
        </pattern>
      </defs>

      {/* map grid with chart references */}
      {Array.from({ length: 11 }, (_, i) => (
        <line key={`v${i}`} x1={i * 100} y1={0} x2={i * 100} y2={H} stroke={PENCIL} strokeWidth="0.5" opacity="0.45" />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <line key={`h${i}`} x1={0} y1={i * 100} x2={W} y2={i * 100} stroke={PENCIL} strokeWidth="0.5" opacity="0.45" />
      ))}
      {Array.from(cols, (c, i) => (
        <text key={c} x={i * 100 + 6} y={14} fontSize="11" fill="var(--color-ink-faint)" fontFamily="var(--font-mono)">{c}</text>
      ))}
      {Array.from({ length: 7 }, (_, i) => (
        <text key={i} x={6} y={i * 100 + 30} fontSize="11" fill="var(--color-ink-faint)" fontFamily="var(--font-mono)">{i + 1}</text>
      ))}

      <g filter="url(#pencil)">
        {/* sea + coastline */}
        <path d="M500 700 C580 610 620 540 700 505 S860 450 1000 420 L1000 700 Z" fill="url(#sea)" />
        <path d="M500 700 C580 610 620 540 700 505 S860 450 1000 420" fill="none" stroke={INK} strokeWidth="1.4" />

        {/* relief contours in the north */}
        {[0, 1, 2].map((k) => (
          <ellipse key={k} cx={700} cy={150} rx={210 - k * 55} ry={95 - k * 26} fill="none" stroke={PENCIL} strokeWidth="0.8" transform="rotate(-12 700 150)" />
        ))}
        {[0, 1].map((k) => (
          <ellipse key={`b${k}`} cx={330} cy={210} rx={110 - k * 45} ry={60 - k * 22} fill="none" stroke={PENCIL} strokeWidth="0.8" transform="rotate(18 330 210)" />
        ))}

        {/* friendly zone around home base */}
        <rect x={50} y={400} width={240} height={240} fill="url(#hatch-allied)" stroke={ALLIED} strokeWidth="1.2" strokeDasharray="7 4" />

        {/* operations area, drawn in during planning */}
        <polygon
          points="350,95 760,70 860,280 820,520 440,560 300,380"
          fill="none"
          stroke={INK}
          strokeWidth="1.6"
          strokeDasharray="10 6"
          opacity={zoneIn}
        />
      </g>

      <text x={60} y={392} fontSize="12" fill={ALLIED} fontFamily="var(--font-type)" letterSpacing="1.5">ZONA ALIADA</text>
      <text x={455} y={582} fontSize="12" fill={INK} fontFamily="var(--font-type)" letterSpacing="1.5" opacity={zoneIn}>
        ZONA DE OPERACIONES · SECTOR NORTE-7
      </text>
      <text x={880} y={560} fontSize="13" fill={ALLIED} fontFamily="var(--font-type)" letterSpacing="4" opacity="0.6">MAR</text>

      {/* compass rose */}
      <g transform="translate(940 80)" fontFamily="var(--font-type)">
        <circle r="26" fill="none" stroke={INK} strokeWidth="0.8" />
        <path d="M0 -30 L6 0 L0 30 L-6 0 Z" fill="none" stroke={INK} strokeWidth="0.8" />
        <path d="M0 -30 L6 0 L-6 0 Z" fill={INK} />
        <text y="-36" textAnchor="middle" fontSize="13" fill={INK}>N</text>
      </g>

      {/* scale bar */}
      <g transform="translate(40 680)" fontFamily="var(--font-mono)" fontSize="10" fill="var(--color-ink-faint)">
        <rect width="50" height="5" fill={INK} />
        <rect x="50" width="50" height="5" fill="none" stroke={INK} strokeWidth="0.8" />
        <text x="0" y="-5">0</text>
        <text x="100" y="-5" textAnchor="end">100 u</text>
      </g>
    </g>
  );
}

/** Cold-front line for the weather threat: neutral graphite, triangle teeth. */
function WeatherFront({ reveal, threat, dim }: { reveal: number; threat: Threat; dim: boolean }) {
  if (reveal <= 0) return null;
  const pts: Pt[] = [{ x: 40, y: 150 }, { x: 160, y: 95 }, { x: 290, y: 110 }, { x: 410, y: 60 }, { x: 520, y: 40 }];
  const n = Math.max(2, Math.ceil(pts.length * reveal));
  const shown = pts.slice(0, n);
  const teeth = [];
  for (let i = 0; i < shown.length - 1; i++) {
    const a = shown[i];
    const b = shown[i + 1];
    for (const k of [0.3, 0.7]) {
      const p = lerp(a, b, k);
      const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      teeth.push(<path key={`${i}-${k}`} d="M-7 0 L0 11 L7 0 Z" fill={INK} transform={`translate(${p.x} ${p.y}) rotate(${ang})`} />);
    }
  }
  return (
    <g opacity={reveal * (dim ? 0.25 : 0.85)}>
      <polyline points={shown.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke={INK} strokeWidth="2" />
      {teeth}
      <text x={170} y={82} fontSize="12" fill={INK} fontFamily="var(--font-type)">
        {threat.name.toUpperCase()} · FRENTE
      </text>
    </g>
  );
}

export function ChartTable({ t, assets, threats, relations, hovered, onHover, onSelect, selectedId }: ChartTableProps) {
  const base = homeBase(assets);
  const basePt = toSvg(base.position);

  const flyers = useMemo(() => assets.filter(isAirborne), [assets]);
  const tOrder = useMemo(() => threatOrder(threats), [threats]);
  const rOrder = useMemo(() => relationOrder(relations), [relations]);
  const offMap = useMemo(() => offMapThreats(threats), [threats]);

  // where every asset is right now
  const assetNow = new Map<string, { pt: Pt; visible: number; flight: number; k: number }>();
  assets.forEach((a) => {
    const home = toSvg(a.position);
    if (!isAirborne(a)) {
      assetNow.set(a.id, { pt: home, visible: 1, flight: 1, k: -1 });
      return;
    }
    const k = flyers.indexOf(a);
    const f = flightProgress(t, k);
    const curve = flightCurve(basePt, home, k);
    assetNow.set(a.id, { pt: curve.at(f), visible: hasDeparted(t, k) ? 1 : 0, flight: f, k });
  });

  const revealOf = (id: string) => threatReveal(t, tOrder.findIndex((x) => x.id === id));

  // hover highlight only once links exist
  const linksOn = t >= 4.05;
  const focusId = linksOn ? hovered : null;
  const connected = new Set<string>();
  if (focusId) {
    relations.forEach((r) => {
      if (r.assetId === focusId || r.threatId === focusId) {
        connected.add(r.assetId);
        connected.add(r.threatId);
      }
    });
  }
  const dimmed = (id: string) => !!focusId && !connected.has(id);

  const interactive = (id: string, kind: 'asset' | 'threat', label: string, visible: boolean) => ({
    role: 'button',
    tabIndex: visible ? 0 : -1,
    'aria-label': label,
    'aria-hidden': visible ? undefined : true,
    style: { cursor: 'pointer', outline: 'none' },
    onMouseEnter: () => onHover(id),
    onMouseLeave: () => onHover(null),
    onFocus: () => onHover(id),
    onBlur: () => onHover(null),
    onClick: () => onSelect({ kind, id }),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onSelect({ kind, id });
      }
    },
  });

  const retOn = returnPlan(t);
  const ucav = assets.find((a) => a.status !== 'operative');
  const priority = tOrder[0];
  const exposed = useMemo(() => {
    const score = new Map<string, number>();
    relations.filter((r) => r.type === 'threatened_by').forEach((r) => score.set(r.assetId, (score.get(r.assetId) ?? 0) + r.intensity));
    const [id] = [...score.entries()].sort((a, b) => b[1] - a[1])[0] ?? [];
    return assets.find((a) => a.id === id);
  }, [assets, relations]);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-full" role="group" aria-label="Carta del Sector Norte-7">
      <BaseChart t={t} />

      {/* ----- threat envelopes (under everything else) ----- */}
      {tOrder.map((th) => {
        if (!th.position) return null;
        const r = revealOf(th.id);
        if (r <= 0) return null;
        const p = toSvg(th.position);
        const radius = th.impact * 0.95 * r;
        return (
          <g key={`env-${th.id}`} opacity={dimmed(th.id) ? 0.2 : 1}>
            <circle cx={p.x} cy={p.y} r={radius} fill="url(#hatch-hostile)" stroke={HOSTILE} strokeWidth="1" strokeDasharray="5 4" />
            {th.severity === 'critical' && (
              <circle cx={p.x} cy={p.y} r={radius + 7} fill="none" stroke={HOSTILE} strokeWidth="0.8" />
            )}
          </g>
        );
      })}

      {(() => {
        const weather = threats.find((x) => x.type === 'weather');
        return weather ? <WeatherFront reveal={revealOf(weather.id)} threat={weather} dim={dimmed(weather.id)} /> : null;
      })()}

      {/* ----- flight trails ----- */}
      {flyers.map((a) => {
        const s = assetNow.get(a.id)!;
        if (!s.visible) return null;
        const curve = flightCurve(basePt, toSvg(a.position), s.k);
        return (
          <polyline
            key={`trail-${a.id}`}
            points={curve.trail(s.flight)}
            fill="none"
            stroke={ALLIED}
            strokeWidth="1.2"
            strokeDasharray="2 5"
            strokeLinecap="round"
            opacity={dimmed(a.id) ? 0.12 : 0.55 * (1 - span(t, 3.6, 4.1) * 0.6)}
          />
        );
      })}

      {/* ----- planned return routes ----- */}
      {retOn > 0 &&
        flyers.map((a) => {
          const from = toSvg(a.position);
          const end = lerp(from, basePt, retOn);
          return (
            <line key={`ret-${a.id}`} x1={from.x} y1={from.y} x2={end.x} y2={end.y} stroke={ALLIED} strokeWidth="1" strokeDasharray="10 6" opacity="0.5" />
          );
        })}

      {/* ----- links ----- */}
      {rOrder.map((rel, i) => {
        const d = relationDraw(t, i);
        if (d <= 0) return null;
        const a = assetNow.get(rel.assetId)!.pt;
        const th = threats.find((x) => x.id === rel.threatId)!;
        const b = threatPoint(th, threats);
        if (!b) return null;
        const end = lerp(a, b, d);
        const counters = rel.type === 'counters';
        const on = !focusId || rel.assetId === focusId || rel.threatId === focusId;
        return (
          <line
            key={`rel-${rel.assetId}-${rel.threatId}`}
            x1={a.x} y1={a.y} x2={end.x} y2={end.y}
            stroke={counters ? ALLIED : HOSTILE}
            strokeWidth={0.8 + (rel.intensity / 100) * 2.6}
            strokeDasharray={counters ? undefined : '7 5'}
            strokeLinecap="round"
            opacity={on ? 0.85 : 0.07}
          >
            <title>{rel.description} · intensidad {rel.intensity}</title>
          </line>
        );
      })}

      {/* ----- off-chart box (threats with no fixed location) ----- */}
      {(() => {
        const r = Math.max(...offMap.map((x) => revealOf(x.id)), 0);
        if (r <= 0) return null;
        const b = OFFMAP_BOX;
        return (
          <g opacity={r}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h} fill="var(--color-paper-light)" stroke={INK} strokeWidth="0.8" />
            <text x={b.x + 10} y={b.y + 18} fontSize="10.5" fill="var(--color-ink-faint)" fontFamily="var(--font-type)" letterSpacing="1">
              FUERA DE CARTA
            </text>
          </g>
        );
      })()}

      {/* ----- threat markers ----- */}
      {tOrder.map((th) => {
        if (th.type === 'weather') return null;
        const r = revealOf(th.id);
        const p = threatPoint(th, threats);
        if (!p) return null;
        const visible = r > 0.05;
        const s = 9 + r * 3;
        const isSel = selectedId === th.id;
        const off = !th.position;
        return (
          <g
            key={`th-${th.id}`}
            opacity={visible ? r * (dimmed(th.id) ? 0.25 : 1) : 0}
            {...interactive(th.id, 'threat', `Amenaza ${th.name}, severidad ${SEVERITY_LABEL[th.severity]}. Abrir ficha`, visible)}
          >
            <circle cx={p.x} cy={p.y} r={20} fill="transparent" />
            <path
              d={`M${p.x} ${p.y - s} L${p.x + s} ${p.y} L${p.x} ${p.y + s} L${p.x - s} ${p.y} Z`}
              fill={th.severity === 'critical' ? HOSTILE : 'var(--color-paper-light)'}
              stroke={HOSTILE}
              strokeWidth={isSel || hovered === th.id ? 3 : 1.8}
            />
            <text
              x={p.x > W * 0.78 && !off ? p.x - s - 6 : p.x + s + 6}
              textAnchor={p.x > W * 0.78 && !off ? 'end' : 'start'}
              y={p.y + 4}
              fontSize={off ? 11 : 12.5}
              fill={INK}
              fontFamily="var(--font-mono)"
              fontWeight={hovered === th.id || isSel ? 600 : 500}
              paintOrder="stroke"
              stroke="var(--color-paper-light)"
              strokeWidth="3"
            >
              {th.name}
            </text>
          </g>
        );
      })}

      {/* ----- allied units ----- */}
      {assets.map((a) => {
        const s = assetNow.get(a.id)!;
        const { pt } = s;
        const limited = a.status !== 'operative';
        const isSel = selectedId === a.id;
        const strong = hovered === a.id || isSel;
        return (
          <g
            key={`as-${a.id}`}
            opacity={s.visible ? (dimmed(a.id) ? 0.25 : 1) : 0}
            {...interactive(a.id, 'asset', `${a.name}, ${a.category}, ${STATUS_LABEL[a.status]}. Abrir ficha`, !!s.visible)}
          >
            <circle cx={pt.x} cy={pt.y} r={22} fill="transparent" />
            <rect
              x={pt.x - 17} y={pt.y - 10} width={34} height={20}
              fill="var(--color-paper-light)"
              stroke={ALLIED}
              strokeWidth={strong ? 3 : 1.8}
              strokeDasharray={limited ? '4 3' : undefined}
            />
            <text x={pt.x} y={pt.y + 4} textAnchor="middle" fontSize="10" fontWeight="600" fill={ALLIED} fontFamily="var(--font-mono)">
              {ASSET_CODE[a.type]}
            </text>
            <text
              x={pt.x + 22}
              y={pt.y + 4}
              fontSize="12.5"
              fill={INK}
              fontFamily="var(--font-mono)"
              fontWeight={strong ? 600 : 500}
              paintOrder="stroke"
              stroke="var(--color-paper-light)"
              strokeWidth="3"
              opacity={!isAirborne(a) || s.flight > 0.35 ? 1 : 0}
            >
              {a.name}
            </text>
          </g>
        );
      })}

      {/* ----- red-pencil margin notes, one per chapter ----- */}
      <g className="hand" fontFamily="var(--font-hand)" fill={HOSTILE} pointerEvents="none">
        {ucav && (() => {
          const p = assetNow.get(ucav.id)!.pt;
          const o = chapterPresence(t, 1);
          return o > 0 ? (
            <g opacity={o} transform={`translate(${p.x - 40} ${p.y + 42}) rotate(-4)`}>
              <text fontSize="22">{ucav.name}: solo {ucav.availability}% disponible</text>
            </g>
          ) : null;
        })()}
        {priority?.position && (() => {
          const p = toSvg(priority.position);
          const o = chapterPresence(t, 3);
          return o > 0 ? (
            <g opacity={o}>
              <ellipse cx={p.x} cy={p.y} rx={70} ry={40} fill="none" stroke={HOSTILE} strokeWidth="2.2" transform={`rotate(-8 ${p.x} ${p.y})`} strokeDasharray="420" strokeDashoffset={420 * (1 - o)} />
              <text x={p.x - 60} y={p.y - 52} fontSize="25" transform={`rotate(-5 ${p.x} ${p.y})`}>¡Prioridad 1!</text>
            </g>
          ) : null;
        })()}
        {exposed && (() => {
          const p = toSvg(exposed.position);
          const o = chapterPresence(t, 4);
          return o > 0 ? (
            <g opacity={o} transform={`translate(${p.x + 30} ${p.y + 52}) rotate(-3)`}>
              <text fontSize="23">← el más expuesto</text>
            </g>
          ) : null;
        })()}
      </g>
    </svg>
  );
}
