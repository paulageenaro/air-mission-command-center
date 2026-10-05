import { useState, useCallback, useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type Node,
  type Edge,
  type NodeTypes,
  Handle,
  Position,
  useReactFlow,
  ReactFlowProvider,
  type NodeProps,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Shield, AlertTriangle, GitBranch } from 'lucide-react';
import { AnimatedSection } from '../components/AnimatedSection';
import { useInView } from '../hooks/useUtils';
import type { Asset, Threat, Relation, RelationType } from '../types';

interface RelationsProps {
  assets: Asset[];
  threats: Threat[];
  relations: Relation[];
}

const SEVERITY_COLORS: Record<string, string> = {
  critical: '#EF4444',
  high: '#F59E0B',
  medium: '#FB923C',
  low: '#22C55E',
};

// Custom node components
function AssetNode({ data }: NodeProps) {
  const d = data as { label: string; category: string; highlighted: boolean; dimmed: boolean };
  return (
    <div
      className={`px-3 py-2 rounded-lg border transition-all duration-300 ${
        d.dimmed
          ? 'opacity-20 border-[var(--color-navy-600)] bg-[var(--color-navy-800)]'
          : d.highlighted
          ? 'border-[var(--color-accent)] bg-[var(--color-accent)]/10 glow-accent'
          : 'border-[var(--color-accent)]/40 bg-[var(--color-navy-800)]'
      }`}
    >
      <Handle type="source" position={Position.Right} className="!bg-[var(--color-accent)] !w-2 !h-2 !border-0" />
      <Handle type="target" position={Position.Right} className="!bg-[var(--color-accent)] !w-2 !h-2 !border-0" />
      <div className="flex items-center gap-2">
        <Shield size={12} className="text-[var(--color-accent)]" />
        <div>
          <div className="text-xs font-semibold text-[var(--color-text-primary)] whitespace-nowrap">{d.label}</div>
          <div className="text-[10px] text-[var(--color-text-dim)]">{d.category}</div>
        </div>
      </div>
    </div>
  );
}

function ThreatNode({ data }: NodeProps) {
  const d = data as { label: string; severity: string; highlighted: boolean; dimmed: boolean };
  const color = SEVERITY_COLORS[d.severity] || '#F59E0B';
  return (
    <div
      className={`px-3 py-2 rounded-lg border transition-all duration-300 ${
        d.dimmed
          ? 'opacity-20 border-[var(--color-navy-600)] bg-[var(--color-navy-800)]'
          : d.highlighted
          ? `border-[${color}] bg-[${color}]/10`
          : 'border-[var(--color-status-amber)]/40 bg-[var(--color-navy-800)]'
      }`}
      style={d.highlighted ? { borderColor: color, backgroundColor: `${color}15`, boxShadow: `0 0 15px ${color}30` } : {}}
    >
      <Handle type="target" position={Position.Left} className="!bg-[var(--color-status-amber)] !w-2 !h-2 !border-0" />
      <Handle type="source" position={Position.Left} className="!bg-[var(--color-status-amber)] !w-2 !h-2 !border-0" />
      <div className="flex items-center gap-2">
        <AlertTriangle size={12} style={{ color }} />
        <div>
          <div className="text-xs font-semibold text-[var(--color-text-primary)] whitespace-nowrap">{d.label}</div>
          <div className="text-[10px]" style={{ color }}>{d.severity.toUpperCase()}</div>
        </div>
      </div>
    </div>
  );
}

const nodeTypes: NodeTypes = {
  assetNode: AssetNode,
  threatNode: ThreatNode,
};

type FilterType = 'all' | 'counters' | 'threatened_by';

function RelationsGraph({ assets, threats, relations }: RelationsProps) {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<FilterType>('all');

  const filteredRelations = useMemo(
    () => (filterType === 'all' ? relations : relations.filter((r) => r.type === filterType)),
    [relations, filterType]
  );

  const connectedIds = useMemo(() => {
    if (!hoveredNode) return null;
    const ids = new Set<string>([hoveredNode]);
    filteredRelations.forEach((r) => {
      if (r.assetId === hoveredNode || r.threatId === hoveredNode) {
        ids.add(r.assetId);
        ids.add(r.threatId);
      }
    });
    return ids;
  }, [hoveredNode, filteredRelations]);

  const nodes: Node[] = useMemo(() => {
    const assetNodes: Node[] = assets.map((a, i) => ({
      id: a.id,
      type: 'assetNode',
      position: { x: 50, y: i * 80 + 30 },
      data: {
        label: a.name,
        category: a.category,
        highlighted: connectedIds?.has(a.id) ?? false,
        dimmed: connectedIds ? !connectedIds.has(a.id) : false,
      },
    }));

    const threatNodes: Node[] = threats.map((t, i) => ({
      id: t.id,
      type: 'threatNode',
      position: { x: 500, y: i * 80 + 30 },
      data: {
        label: t.name,
        severity: t.severity,
        highlighted: connectedIds?.has(t.id) ?? false,
        dimmed: connectedIds ? !connectedIds.has(t.id) : false,
      },
    }));

    return [...assetNodes, ...threatNodes];
  }, [assets, threats, connectedIds]);

  const edges: Edge[] = useMemo(
    () =>
      filteredRelations.map((r) => {
        const isCounter = r.type === 'counters';
        const isHighlighted = connectedIds
          ? connectedIds.has(r.assetId) && connectedIds.has(r.threatId)
          : true;

        return {
          id: `${r.assetId}-${r.threatId}`,
          source: isCounter ? r.assetId : r.threatId,
          target: isCounter ? r.threatId : r.assetId,
          sourceHandle: null,
          targetHandle: null,
          animated: isCounter,
          style: {
            stroke: isCounter ? '#22C55E' : '#EF4444',
            strokeWidth: Math.max(1, r.intensity / 40),
            opacity: isHighlighted ? 0.7 : 0.1,
          },
          label: isHighlighted && connectedIds ? `${r.intensity}%` : undefined,
          labelStyle: { fill: 'var(--color-text-dim)', fontSize: 10, fontFamily: 'var(--font-mono)' },
          labelBgStyle: { fill: 'var(--color-navy-900)', fillOpacity: 0.9 },
          labelBgPadding: [4, 2] as [number, number],
          labelBgBorderRadius: 3,
        };
      }),
    [filteredRelations, connectedIds]
  );

  const onNodeMouseEnter = useCallback((_: React.MouseEvent, node: Node) => {
    setHoveredNode(node.id);
  }, []);

  const onNodeMouseLeave = useCallback(() => {
    setHoveredNode(null);
  }, []);

  return (
    <div className="glass-card hud-corners hud-corners-bottom overflow-hidden">
      {/* Filter bar */}
      <div className="flex items-center gap-3 p-4 border-b border-[var(--color-navy-600)]/50">
        <span className="text-xs uppercase tracking-wider text-[var(--color-text-dim)]">Filtrar:</span>
        {[
          { value: 'all' as const, label: 'Todas' },
          { value: 'counters' as const, label: 'Contrarresta' },
          { value: 'threatened_by' as const, label: 'Amenazado por' },
        ].map((f) => (
          <button
            key={f.value}
            onClick={() => setFilterType(f.value)}
            className={`px-3 py-1 rounded text-xs font-medium transition-all ${
              filterType === f.value
                ? 'bg-[var(--color-accent)]/15 text-[var(--color-accent)] border border-[var(--color-accent)]/30'
                : 'bg-[var(--color-navy-800)] text-[var(--color-text-dim)] border border-[var(--color-navy-600)]'
            }`}
          >
            {f.label}
          </button>
        ))}

        {/* Legend */}
        <div className="ml-auto hidden sm:flex items-center gap-4 text-xs text-[var(--color-text-dim)]">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-[2px] bg-[var(--color-status-green)]" /> Contrarresta
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-[2px] bg-[var(--color-status-red)]" /> Amenazado por
          </span>
        </div>
      </div>

      {/* Graph */}
      <div style={{ height: 550 }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodeMouseEnter={onNodeMouseEnter}
          onNodeMouseLeave={onNodeMouseLeave}
          fitView
          fitViewOptions={{ padding: 0.3 }}
          minZoom={0.3}
          maxZoom={1.5}
          proOptions={{ hideAttribution: false }}
        >
          <Background color="var(--color-navy-600)" gap={40} size={1} />
          <Controls position="bottom-right" />
          <MiniMap
            nodeColor={(n) => (n.type === 'assetNode' ? '#38BDF8' : '#F59E0B')}
            maskColor="rgba(10, 22, 40, 0.8)"
            position="bottom-left"
          />
        </ReactFlow>
      </div>
    </div>
  );
}

function MobileRelationsList({ assets, threats, relations }: RelationsProps) {
  const assetMap = useMemo(() => new Map(assets.map((a) => [a.id, a])), [assets]);
  const threatMap = useMemo(() => new Map(threats.map((t) => [t.id, t])), [threats]);

  return (
    <div className="glass-card hud-corners hud-corners-bottom p-4">
      <div className="space-y-2">
        {relations.map((r) => {
          const asset = assetMap.get(r.assetId);
          const threat = threatMap.get(r.threatId);
          if (!asset || !threat) return null;
          const isCounter = r.type === 'counters';

          return (
            <div
              key={`${r.assetId}-${r.threatId}`}
              className="flex items-center gap-2 p-2 rounded-lg bg-[var(--color-navy-800)]/50 text-xs"
            >
              <span className="text-[var(--color-accent)] font-medium flex-shrink-0">{asset.name}</span>
              <span
                className={`px-1.5 py-0.5 rounded text-[10px] font-semibold flex-shrink-0 ${
                  isCounter ? 'bg-[var(--color-status-green)]/10 text-[var(--color-status-green)]' : 'bg-[var(--color-status-red)]/10 text-[var(--color-status-red)]'
                }`}
              >
                {isCounter ? '→ CONTRA' : '← AMENAZA'}
              </span>
              <span className="text-[var(--color-text-secondary)] flex-1 truncate">{threat.name}</span>
              <span className="text-[var(--color-text-dim)] flex-shrink-0" style={{ fontFamily: 'var(--font-mono)' }}>
                {r.intensity}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SummaryTable({ assets, threats, relations }: RelationsProps) {
  const assetMap = useMemo(() => new Map(assets.map((a) => [a.id, a])), [assets]);
  const threatMap = useMemo(() => new Map(threats.map((t) => [t.id, t])), [threats]);

  const counterRelations = relations.filter((r) => r.type === 'counters');

  return (
    <div className="glass-card hud-corners hud-corners-bottom p-5 mt-6 overflow-x-auto">
      <h4 className="text-xs uppercase tracking-wider text-[var(--color-text-dim)] mb-4 flex items-center gap-2">
        <Shield size={12} className="text-[var(--color-accent)]" />
        Tabla de Mitigación: Activo → Amenaza
      </h4>
      <table className="w-full text-sm" role="table">
        <thead>
          <tr className="border-b border-[var(--color-navy-600)]">
            <th className="text-left py-2 pr-4 text-xs uppercase tracking-wider text-[var(--color-text-dim)] font-medium">Activo</th>
            <th className="text-left py-2 pr-4 text-xs uppercase tracking-wider text-[var(--color-text-dim)] font-medium">Amenaza Contrarrestada</th>
            <th className="text-center py-2 pr-4 text-xs uppercase tracking-wider text-[var(--color-text-dim)] font-medium">Intensidad</th>
            <th className="text-left py-2 text-xs uppercase tracking-wider text-[var(--color-text-dim)] font-medium">Descripción</th>
          </tr>
        </thead>
        <tbody>
          {counterRelations.map((r) => {
            const asset = assetMap.get(r.assetId);
            const threat = threatMap.get(r.threatId);
            if (!asset || !threat) return null;
            return (
              <tr key={`${r.assetId}-${r.threatId}`} className="border-b border-[var(--color-navy-600)]/30 hover:bg-[var(--color-navy-800)]/30 transition-colors">
                <td className="py-2.5 pr-4">
                  <span className="text-[var(--color-accent)] font-medium">{asset.name}</span>
                </td>
                <td className="py-2.5 pr-4">
                  <span className="text-[var(--color-text-primary)]">{threat.name}</span>
                </td>
                <td className="py-2.5 pr-4 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-16 h-1.5 bg-[var(--color-navy-600)] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--color-status-green)]"
                        style={{ width: `${r.intensity}%` }}
                      />
                    </div>
                    <span className="text-xs text-[var(--color-text-dim)]" style={{ fontFamily: 'var(--font-mono)' }}>
                      {r.intensity}%
                    </span>
                  </div>
                </td>
                <td className="py-2.5 text-xs text-[var(--color-text-secondary)]">{r.description}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function RelationsSection({ assets, threats, relations }: RelationsProps) {
  return (
    <AnimatedSection
      id="relations"
      title="Relaciones Activos — Amenazas"
      subtitle="Grafo interactivo y tabla de mitigación que muestra cómo los activos contrarrestan o son amenazados."
    >
      {/* Desktop graph */}
      <div className="hidden md:block">
        <ReactFlowProvider>
          <RelationsGraph assets={assets} threats={threats} relations={relations} />
        </ReactFlowProvider>
      </div>

      {/* Mobile list */}
      <div className="md:hidden">
        <MobileRelationsList assets={assets} threats={threats} relations={relations} />
      </div>

      {/* Summary table */}
      <SummaryTable assets={assets} threats={threats} relations={relations} />
    </AnimatedSection>
  );
}
