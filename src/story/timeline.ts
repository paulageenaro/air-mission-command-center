// Scroll-driven mission timeline.
//
// The story is split into six chapters. Scroll position is turned into a
// continuous value `t` in [0, 6]: chapter i spans [i, i + 1). Everything that
// moves on the chart is a pure function of `t`, so scrolling back rewinds it.

import type { Asset, Phase, Relation, Threat, ThreatSeverity } from '../types';

export const CHAPTERS = [
  { id: 'ch-plan', phaseId: 'plan', label: 'Planificación', short: '1' },
  { id: 'ch-takeoff', phaseId: 'takeoff', label: 'Despegue', short: '2' },
  { id: 'ch-transit', phaseId: 'transit', label: 'Tránsito', short: '3' },
  { id: 'ch-ops', phaseId: 'operations', label: 'Amenazas', short: '4' },
  { id: 'ch-links', phaseId: 'operations', label: 'Enlaces', short: '4b' },
  { id: 'ch-return', phaseId: 'return', label: 'Regreso', short: '5' },
] as const;

export const CHAPTER_IDS = CHAPTERS.map((c) => c.id);

// ---------- easing ----------

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeInOut = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);

/** Eased 0→1 progress of `t` through the window [a, b]. */
export function span(t: number, a: number, b: number): number {
  return easeInOut(clamp01((t - a) / (b - a)));
}

/** 0→1→0 envelope: visible while chapter `c` is on screen. */
export function chapterPresence(t: number, c: number, last = false): number {
  const fadeIn = span(t, c + 0.1, c + 0.3);
  const fadeOut = last ? 0 : span(t, c + 0.85, c + 1.0);
  return fadeIn * (1 - fadeOut);
}

// ---------- chart geometry ----------

export const W = 1000;
export const H = 700;

export type Pt = { x: number; y: number };
export const toSvg = (p: Pt): Pt => ({ x: (p.x / 100) * W, y: (p.y / 100) * H });
export const lerp = (a: Pt, b: Pt, k: number): Pt => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });

export const isAirborne = (a: Asset) => a.type !== 'ground_command';

/** Home base: the first ground command post. */
export function homeBase(assets: Asset[]): Asset {
  return assets.find((a) => a.type === 'ground_command') ?? assets[0];
}

/** Box in the chart margin for threats that have no place on the map. */
export const OFFMAP_BOX = { x: 790, y: 575, w: 196, h: 112 };

export function offMapThreats(threats: Threat[]): Threat[] {
  return threats.filter((t) => !t.position && t.type !== 'weather');
}

export function threatPoint(threat: Threat, threats: Threat[]): Pt | null {
  if (threat.position) return toSvg(threat.position);
  const i = offMapThreats(threats).findIndex((t) => t.id === threat.id);
  if (i < 0) return null;
  return { x: OFFMAP_BOX.x + 22, y: OFFMAP_BOX.y + 42 + i * 34 };
}

/** Curved flight path from base to station: quadratic Bézier, bowed alternately left/right. */
export function flightCurve(from: Pt, to: Pt, k: number) {
  const mid = lerp(from, to, 0.5);
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const bow = (k % 2 === 0 ? 1 : -1) * 0.18;
  const ctrl = { x: mid.x - dy * bow, y: mid.y + dx * bow };
  const at = (u: number): Pt => ({
    x: (1 - u) * (1 - u) * from.x + 2 * (1 - u) * u * ctrl.x + u * u * to.x,
    y: (1 - u) * (1 - u) * from.y + 2 * (1 - u) * u * ctrl.y + u * u * to.y,
  });
  /** Polyline points for the part of the path flown so far. */
  const trail = (u: number, steps = 24) =>
    Array.from({ length: steps + 1 }, (_, i) => at((i / steps) * u))
      .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(' ');
  return { at, trail };
}

// ---------- choreography ----------

/** Takeoff starts in chapter 1, staggered per formation; all on station by the end of chapter 2. */
export function flightProgress(t: number, k: number): number {
  const depart = 1.08 + k * 0.09;
  return span(t, depart, 2.6 + k * 0.04);
}
export const hasDeparted = (t: number, k: number) => t >= 1.08 + k * 0.09;

const SEVERITY_RANK: Record<ThreatSeverity, number> = { critical: 0, high: 1, medium: 2, low: 3 };

/** Order in which threats are revealed: most severe first. */
export function threatOrder(threats: Threat[]): Threat[] {
  return [...threats].sort(
    (a, b) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity] || b.probability * b.impact - a.probability * a.impact,
  );
}
export const threatReveal = (t: number, i: number) => span(t, 3.08 + i * 0.07, 3.3 + i * 0.07);

/** Order in which links are drawn: strongest first. */
export function relationOrder(relations: Relation[]): Relation[] {
  return [...relations].sort((a, b) => b.intensity - a.intensity);
}
export const relationDraw = (t: number, i: number) => span(t, 4.08 + i * 0.03, 4.3 + i * 0.03);

export const returnPlan = (t: number) => span(t, 5.1, 5.55);

// ---------- mission clock ----------

const fmtDate = (d: Date) =>
  d.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).replace('.', '').toUpperCase();
const fmtTime = (d: Date) =>
  d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + 'Z';

export function missionClock(t: number, phases: Phase[]) {
  const c = Math.min(CHAPTERS.length - 1, Math.max(0, Math.floor(t)));
  const phase = phases.find((p) => p.id === CHAPTERS[c].phaseId)!;
  const local = clamp01(t - c);
  if (phase.startTime && phase.endTime) {
    const a = Date.parse(phase.startTime);
    const b = Date.parse(phase.endTime);
    const now = new Date(a + (b - a) * local);
    return { phase, date: fmtDate(now), time: fmtTime(now), note: '' };
  }
  if (phase.startTime) {
    const d = new Date(phase.startTime);
    return { phase, date: fmtDate(d), time: fmtTime(d), note: 'desde · en curso' };
  }
  return { phase, date: '— — —', time: '––:––Z', note: 'previsto' };
}

export const formatUtc = (iso: string) => {
  const d = new Date(iso);
  return `${fmtDate(d)} · ${fmtTime(d)}`;
};

// ---------- labels ----------

export const SEVERITY_LABEL: Record<ThreatSeverity, string> = {
  critical: 'Crítica',
  high: 'Alta',
  medium: 'Media',
  low: 'Baja',
};
export const STATUS_LABEL = { operative: 'Operativo', limited: 'Limitado', inactive: 'Inactivo' } as const;
export const PHASE_STATUS_LABEL = { completed: 'Completada', active: 'En curso', pending: 'Pendiente' } as const;

/** Short code printed inside an allied unit frame. */
export const ASSET_CODE: Record<Asset['type'], string> = {
  fighter: 'CZ',
  awacs: 'AEW',
  tanker: 'TK',
  drone: 'UAV',
  electronic_warfare: 'EW',
  ground_command: 'GND',
};
