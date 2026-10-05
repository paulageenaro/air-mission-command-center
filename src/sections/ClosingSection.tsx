import { motion } from 'framer-motion';
import { ShieldCheck, AlertOctagon, CheckCircle2 } from 'lucide-react';
import { AnimatedSection, StaggerContainer, staggerItem } from '../components/AnimatedSection';
import type { Assessment } from '../types';

interface ClosingProps {
  assessment: Assessment;
}

export function ClosingSection({ assessment }: ClosingProps) {
  return (
    <AnimatedSection
      id="closing"
      title="Evaluación Final"
      subtitle="Conclusiones y valoración del riesgo global de la misión."
    >
      {/* Risk assessment */}
      <div className="glass-card hud-corners hud-corners-bottom p-6 mb-8 glow-accent">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-[var(--color-status-amber)]/10 border border-[var(--color-status-amber)]/30 flex items-center justify-center">
            <AlertOctagon size={24} className="text-[var(--color-status-amber)]" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-[var(--color-text-dim)]">Riesgo Global</p>
            <h3
              className="text-2xl font-bold text-[var(--color-status-amber)]"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              {assessment.overallRisk}
            </h3>
          </div>
        </div>
      </div>

      {/* Conclusions */}
      <StaggerContainer className="space-y-4 mb-16">
        {assessment.conclusions.map((conclusion, i) => (
          <motion.div key={i} variants={staggerItem}>
            <div className="glass-card p-5 flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-[var(--color-accent)]/10 border border-[var(--color-accent)]/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                <CheckCircle2 size={14} className="text-[var(--color-accent)]" />
              </div>
              <div>
                <span
                  className="text-xs text-[var(--color-accent)] font-semibold uppercase tracking-wider"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  CONCLUSIÓN {String(i + 1).padStart(2, '0')}
                </span>
                <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed mt-1">{conclusion}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </StaggerContainer>

      {/* Footer */}
      <footer className="border-t border-[var(--color-navy-600)]/50 pt-8 pb-12" role="contentinfo">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--color-text-dim)]">
          <div className="flex items-center gap-2">
            <ShieldCheck size={14} className="text-[var(--color-accent)]" />
            <span>OPERACIÓN TRIDENT STORM — Panel de Mando Táctico</span>
          </div>
          <div style={{ fontFamily: 'var(--font-mono)' }}>
            <span>DOCUMENTO FICTICIO — DATOS NO REALES</span>
          </div>
        </div>
        <p className="text-center text-[10px] text-[var(--color-text-dim)] mt-4 opacity-50">
          Todos los datos, nombres, ubicaciones y unidades son ficticios. Cualquier parecido con operaciones reales es coincidencia.
        </p>
      </footer>
    </AnimatedSection>
  );
}
