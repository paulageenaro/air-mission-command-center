import type { Assessment, Mission } from '../types';

export function Debrief({ assessment, mission }: { assessment: Assessment; mission: Mission }) {
  const { kpis } = mission;
  return (
    <section id="debrief" aria-labelledby="debrief-title" className="min-h-screen flex items-center justify-center px-4 py-24 lg:pl-20">
      <article className="sheet taped relative w-full max-w-3xl px-7 py-12 md:px-14">
        <header className="flex flex-wrap items-start justify-between gap-6 mb-8">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-faint mb-2">Hoja de evaluación · {mission.codeName}</p>
            <h2 id="debrief-title" className="typed text-3xl md:text-4xl">Informe de riesgo</h2>
          </div>
          <span className="stamp text-xl md:text-2xl" style={{ transform: 'rotate(-6deg)' }}>
            Riesgo {assessment.overallRisk.toLowerCase()}
          </span>
        </header>

        <dl className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10 font-mono">
          {[
            ['Riesgo global', `${kpis.globalRiskLevel}`, '/100'],
            ['Cobertura', `${kpis.coveragePercent}`, '%'],
            ['Unidades', `${kpis.totalAssets}`, ''],
            ['Amenazas', `${kpis.totalThreats}`, ''],
          ].map(([k, v, u]) => (
            <div key={k} className="border-t-2 border-ink pt-2">
              <dt className="text-[10px] uppercase tracking-wider text-ink-faint">{k}</dt>
              <dd className="typed text-4xl leading-none mt-1">
                {v}
                <span className="text-base text-ink-faint">{u}</span>
              </dd>
            </div>
          ))}
        </dl>

        <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-faint mb-4">Conclusiones</h3>
        <ol className="space-y-5">
          {assessment.conclusions.map((c, i) => (
            <li key={i} className="grid grid-cols-[2.2rem_1fr] gap-2 text-[1.05rem] leading-relaxed text-ink-soft">
              <span className="typed text-2xl text-hostile leading-none pt-0.5">{i + 1}.</span>
              <p>{c}</p>
            </li>
          ))}
        </ol>

        <footer className="mt-12 flex flex-wrap items-end justify-between gap-6">
          <div className="font-mono text-xs text-ink-faint">
            <p className="hand text-3xl text-ink-soft -rotate-3 mb-1">— Mesa de planificación</p>
            <hr className="rule w-56" />
            <p className="mt-1 uppercase tracking-wider">{mission.commandCenter}</p>
          </div>
          <a href="#annex" className="font-mono text-xs uppercase tracking-[0.2em] text-allied underline underline-offset-4">Ver anexos ↓</a>
        </footer>
      </article>
    </section>
  );
}
