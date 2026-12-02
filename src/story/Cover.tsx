import { motion } from 'framer-motion';
import type { Mission } from '../types';
import { formatUtc } from './timeline';

export function Cover({ mission }: { mission: Mission }) {
  const active = mission.phases.find((p) => p.status === 'active');
  const rows: [string, string][] = [
    ['Mando', mission.commandCenter],
    ['Área', mission.operationArea],
    ['Inicio', formatUtc(mission.startDate)],
    ['Estado', mission.status],
  ];

  return (
    <section id="cover" aria-label="Portada del expediente" className="relative min-h-screen flex flex-col items-center justify-center px-4 py-16 lg:pl-16">
      <motion.div
        initial={{ opacity: 0, y: 24, rotate: -1.5 }}
        animate={{ opacity: 1, y: 0, rotate: -0.6 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="relative w-full max-w-3xl"
      >
        {/* folder tab */}
        <div className="absolute -top-7 left-8 h-8 w-44 rounded-t-md bg-manila typed text-xs tracking-[0.2em] flex items-center justify-center text-ink-soft">
          EXPEDIENTE
        </div>

        <div className="bg-manila px-7 py-10 md:px-14 md:py-14 shadow-[0_18px_40px_-20px_rgba(60,45,20,0.6)]">
          <motion.span
            initial={{ opacity: 0, scale: 1.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, delay: 0.9, ease: 'easeIn' }}
            className="stamp absolute right-6 top-8 md:right-12 md:top-12 text-lg md:text-2xl"
            style={{ rotate: '9deg' }}
          >
            {mission.classification}
          </motion.span>

          <p className="font-mono text-xs uppercase tracking-[0.25em] text-ink-soft mb-10">Mesa de planificación · copia de trabajo</p>

          <p className="typed text-lg tracking-[0.35em] text-ink-soft">OPERACIÓN</p>
          <h1 className="typed text-5xl sm:text-6xl md:text-8xl leading-[0.95] tracking-tight mb-10 break-words">{mission.codeName}</h1>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-3 font-mono text-sm max-w-xl">
            {rows.map(([k, v]) => (
              <div key={k} className="flex gap-3 border-b border-dashed border-ink/30 pb-1">
                <dt className="w-16 shrink-0 text-[11px] uppercase tracking-wider text-ink-soft pt-0.5">{k}</dt>
                <dd className="text-ink">{v}</dd>
              </div>
            ))}
          </dl>

          {active && (
            <p className="hand text-2xl md:text-3xl mt-10 -rotate-2">Seguimos en «{active.name}»: revisar antes del informe</p>
          )}
        </div>
      </motion.div>

      <a href="#ch-plan" className="mt-14 flex flex-col items-center gap-1 font-mono text-xs uppercase tracking-[0.25em] text-ink-soft hover:text-ink">
        Abrir expediente
        <span aria-hidden="true" className="nudge text-lg">↓</span>
      </a>
    </section>
  );
}
