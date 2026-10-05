import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from '../hooks/useUtils';

interface AnimatedSectionProps {
  id: string;
  children: React.ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
}

export function AnimatedSection({ id, children, className = '', title, subtitle }: AnimatedSectionProps) {
  const [ref, inView] = useInView(0.1);

  return (
    <section
      id={id}
      ref={ref}
      className={`relative min-h-screen py-16 md:py-24 px-4 md:px-8 lg:px-16 ${className}`}
      aria-label={title || id}
    >
      {title && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="mb-10"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-[2px] bg-[var(--color-accent)]" />
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[var(--color-text-primary)]">
              {title}
            </h2>
          </div>
          {subtitle && (
            <p className="text-[var(--color-text-secondary)] ml-11 text-sm md:text-base max-w-2xl">
              {subtitle}
            </p>
          )}
        </motion.div>
      )}
      <motion.div
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : {}}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        {children}
      </motion.div>
    </section>
  );
}

// Staggered children animation wrapper
interface StaggerContainerProps {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
}

export function StaggerContainer({ children, className = '', stagger = 0.08 }: StaggerContainerProps) {
  const [ref, inView] = useInView(0.1);

  return (
    <motion.div
      ref={ref}
      className={className}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      variants={{
        hidden: {},
        visible: {
          transition: { staggerChildren: stagger }
        }
      }}
    >
      {children}
    </motion.div>
  );
}

export const staggerItem = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' as const } }
};
