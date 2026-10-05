import React from 'react';

interface HudCardProps {
  children: React.ReactNode;
  className?: string;
  glow?: boolean;
  onClick?: () => void;
  role?: string;
  ariaLabel?: string;
  tabIndex?: number;
}

export function HudCard({ children, className = '', glow = false, onClick, role, ariaLabel, tabIndex }: HudCardProps) {
  return (
    <div
      className={`glass-card hud-corners hud-corners-bottom p-4 transition-all duration-300 ${glow ? 'glow-accent' : ''} ${onClick ? 'cursor-pointer hover:border-[var(--color-accent)] hover:glow-accent' : ''} ${className}`}
      onClick={onClick}
      role={role}
      aria-label={ariaLabel}
      tabIndex={tabIndex}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } } : undefined}
    >
      {children}
    </div>
  );
}
