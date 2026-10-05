import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, X, Plane, Radar, Fuel, Bot, Zap, Building, ChevronRight,
  Shield, AlertTriangle
} from 'lucide-react';
import { AnimatedSection, StaggerContainer, staggerItem } from '../components/AnimatedSection';
import { StatusBadge, AvailabilityBar } from '../components/StatusBadge';
import type { Asset, Threat, Relation, AssetType, AssetStatus } from '../types';

interface AssetsProps {
  assets: Asset[];
  threats: Threat[];
  relations: Relation[];
}

const CATEGORY_ICONS: Record<AssetType, typeof Plane> = {
  fighter: Plane,
  awacs: Radar,
  tanker: Fuel,
  drone: Bot,
  electronic_warfare: Zap,
  ground_command: Building,
};

const CATEGORIES = [
  { value: 'all', label: 'Todos' },
  { value: 'fighter', label: 'Cazas' },
  { value: 'awacs', label: 'Alerta Temprana' },
  { value: 'tanker', label: 'Cisternas' },
  { value: 'drone', label: 'Drones' },
  { value: 'electronic_warfare', label: 'Guerra Electrónica' },
  { value: 'ground_command', label: 'Mando Terrestre' },
];

const STATUS_FILTERS = [
  { value: 'all', label: 'Todos' },
  { value: 'operative', label: 'Operativo' },
  { value: 'limited', label: 'Limitado' },
  { value: 'inactive', label: 'Inactivo' },
];

function AssetCard({ asset, onClick }: { asset: Asset; onClick: () => void }) {
  const Icon = CATEGORY_ICONS[asset.type] || Shield;

  return (
    <motion.div variants={staggerItem}>
      <div
        className="glass-card hud-corners hud-corners-bottom p-4 cursor-pointer hover:border-[var(--color-accent)] hover:glow-accent transition-all duration-300 h-full flex flex-col"
        onClick={onClick}
        role="button"
        tabIndex={0}
        aria-label={`Ver detalles de ${asset.name}`}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } }}
      >
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[var(--color-navy-600)]/50 flex items-center justify-center text-[var(--color-accent)]">
              <Icon size={18} />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-[var(--color-text-primary)]">{asset.name}</h4>
              <p className="text-xs text-[var(--color-text-dim)]">{asset.category}</p>
            </div>
          </div>
          <ChevronRight size={14} className="text-[var(--color-text-dim)] mt-1" />
        </div>

        <p className="text-xs text-[var(--color-text-secondary)] mb-3 flex-1">{asset.role}</p>

        <div className="flex items-center justify-between mb-2">
          <StatusBadge status={asset.status} />
          <span className="text-xs text-[var(--color-text-dim)]" style={{ fontFamily: 'var(--font-mono)' }}>
            ×{asset.count}
          </span>
        </div>

        <AvailabilityBar value={asset.availability} />
      </div>
    </motion.div>
  );
}

function DetailPanel({
  asset,
  threats,
  relations,
  onClose,
}: {
  asset: Asset;
  threats: Threat[];
  relations: Relation[];
  onClose: () => void;
}) {
  const Icon = CATEGORY_ICONS[asset.type] || Shield;
  const relatedRelations = relations.filter((r) => r.assetId === asset.id);
  const relatedThreats = relatedRelations.map((r) => ({
    ...r,
    threat: threats.find((t) => t.id === r.threatId)!,
  })).filter((r) => r.threat);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex justify-end"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

      {/* Panel */}
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        className="relative w-full max-w-lg bg-[var(--color-navy-900)] border-l border-[var(--color-navy-600)] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={`Detalle de ${asset.name}`}
      >
        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-[var(--color-accent)]/10 border border-[var(--color-accent)]/30 flex items-center justify-center text-[var(--color-accent)]">
                <Icon size={24} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--color-text-primary)]">{asset.name}</h3>
                <p className="text-sm text-[var(--color-text-dim)]">{asset.category} — {asset.role}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-[var(--color-navy-700)] transition-colors text-[var(--color-text-dim)]"
              aria-label="Cerrar panel"
            >
              <X size={18} />
            </button>
          </div>

          {/* Status & Availability */}
          <div className="glass-card p-4 mb-4">
            <div className="flex items-center justify-between mb-3">
              <StatusBadge status={asset.status} />
              <span className="text-sm text-[var(--color-text-dim)]" style={{ fontFamily: 'var(--font-mono)' }}>
                Unidades: {asset.count}
              </span>
            </div>
            <div className="mb-1">
              <span className="text-xs text-[var(--color-text-dim)] uppercase tracking-wider">Disponibilidad</span>
            </div>
            <AvailabilityBar value={asset.availability} />
          </div>

          {/* Description */}
          <div className="glass-card p-4 mb-4">
            <h4 className="text-xs uppercase tracking-wider text-[var(--color-text-dim)] mb-2">Descripción</h4>
            <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">{asset.description}</p>
          </div>

          {/* Specs */}
          <div className="glass-card p-4 mb-4">
            <h4 className="text-xs uppercase tracking-wider text-[var(--color-text-dim)] mb-3">Especificaciones</h4>
            <div className="grid grid-cols-1 gap-2">
              {Object.entries(asset.specs).map(([key, val]) => (
                <div key={key} className="flex items-center justify-between py-1 border-b border-[var(--color-navy-600)]/50 last:border-0">
                  <span className="text-xs uppercase text-[var(--color-text-dim)]">
                    {key === 'speed' ? 'Velocidad' : key === 'range' ? 'Alcance' : 'Armamento'}
                  </span>
                  <span className="text-sm text-[var(--color-text-primary)]" style={{ fontFamily: 'var(--font-mono)' }}>
                    {val}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Related Threats */}
          {relatedThreats.length > 0 && (
            <div className="glass-card p-4">
              <h4 className="text-xs uppercase tracking-wider text-[var(--color-text-dim)] mb-3 flex items-center gap-2">
                <AlertTriangle size={12} />
                Relaciones con Amenazas
              </h4>
              <div className="space-y-2">
                {relatedThreats.map((rel) => (
                  <div
                    key={`${rel.assetId}-${rel.threatId}`}
                    className="flex items-center gap-3 p-2 rounded-lg bg-[var(--color-navy-800)]/50"
                  >
                    <span
                      className={`text-xs px-2 py-0.5 rounded font-medium ${
                        rel.type === 'counters'
                          ? 'bg-[var(--color-status-green)]/10 text-[var(--color-status-green)]'
                          : 'bg-[var(--color-status-red)]/10 text-[var(--color-status-red)]'
                      }`}
                    >
                      {rel.type === 'counters' ? 'CONTRARRESTA' : 'AMENAZADO POR'}
                    </span>
                    <span className="text-sm text-[var(--color-text-primary)] flex-1">{rel.threat.name}</span>
                    <span className="text-xs text-[var(--color-text-dim)]" style={{ fontFamily: 'var(--font-mono)' }}>
                      {rel.intensity}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

export function AssetsSection({ assets, threats, relations }: AssetsProps) {
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);

  const filtered = useMemo(() => {
    return assets.filter((a) => {
      if (categoryFilter !== 'all' && a.type !== categoryFilter) return false;
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        return a.name.toLowerCase().includes(q) || a.role.toLowerCase().includes(q) || a.category.toLowerCase().includes(q);
      }
      return true;
    });
  }, [assets, categoryFilter, statusFilter, search]);

  return (
    <AnimatedSection
      id="assets"
      title="Activos Desplegados"
      subtitle="Inventario completo de plataformas y recursos asignados a la misión."
    >
      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        {/* Search */}
        <div className="relative flex-1 max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-dim)]" />
          <input
            type="text"
            placeholder="Buscar activo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[var(--color-navy-800)] border border-[var(--color-navy-600)] rounded-lg text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-dim)] focus:outline-none focus:border-[var(--color-accent)] transition-colors"
            aria-label="Buscar activos"
          />
        </div>

        {/* Category filter */}
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c.value}
              onClick={() => setCategoryFilter(c.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                categoryFilter === c.value
                  ? 'bg-[var(--color-accent)]/15 text-[var(--color-accent)] border border-[var(--color-accent)]/30'
                  : 'bg-[var(--color-navy-800)] text-[var(--color-text-dim)] border border-[var(--color-navy-600)] hover:text-[var(--color-text-secondary)]'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Status filter */}
        <div className="flex gap-1.5">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s.value}
              onClick={() => setStatusFilter(s.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                statusFilter === s.value
                  ? 'bg-[var(--color-accent)]/15 text-[var(--color-accent)] border border-[var(--color-accent)]/30'
                  : 'bg-[var(--color-navy-800)] text-[var(--color-text-dim)] border border-[var(--color-navy-600)] hover:text-[var(--color-text-secondary)]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((asset) => (
          <AssetCard key={asset.id} asset={asset} onClick={() => setSelectedAsset(asset)} />
        ))}
      </StaggerContainer>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-[var(--color-text-dim)]">
          <Shield size={32} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">No se encontraron activos con los filtros seleccionados.</p>
        </div>
      )}

      {/* Detail panel */}
      <AnimatePresence>
        {selectedAsset && (
          <DetailPanel
            asset={selectedAsset}
            threats={threats}
            relations={relations}
            onClose={() => setSelectedAsset(null)}
          />
        )}
      </AnimatePresence>
    </AnimatedSection>
  );
}
