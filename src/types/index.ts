export type PhaseStatus = 'completed' | 'active' | 'pending';
export type AssetStatus = 'operative' | 'limited' | 'inactive';
export type ThreatSeverity = 'critical' | 'high' | 'medium' | 'low';
export type RelationType = 'counters' | 'threatened_by';
export type AssetType = 'fighter' | 'awacs' | 'tanker' | 'drone' | 'electronic_warfare' | 'ground_command';
export type ThreatType = 'air_defense' | 'hostile_fighters' | 'electronic_interference' | 'hostile_drones' | 'cyber_threat' | 'weather';

export interface Phase {
  id: string;
  name: string;
  status: PhaseStatus;
  startTime: string | null;
  endTime: string | null;
}

export interface KPIs {
  totalAssets: number;
  totalThreats: number;
  globalRiskLevel: number;
  coveragePercent: number;
}

export interface Mission {
  codeName: string;
  status: string;
  classification: string;
  startDate: string;
  commandCenter: string;
  operationArea: string;
  objective: string;
  phases: Phase[];
  kpis: KPIs;
}

export interface AssetSpecs {
  speed: string;
  range: string;
  armament: string;
}

export interface Asset {
  id: string;
  name: string;
  type: AssetType;
  category: string;
  role: string;
  status: AssetStatus;
  count: number;
  availability: number;
  description: string;
  specs: AssetSpecs;
  position: { x: number; y: number };
}

export interface Threat {
  id: string;
  name: string;
  type: ThreatType;
  category: string;
  severity: ThreatSeverity;
  probability: number;
  impact: number;
  zone: string;
  description: string;
  countermeasures: string;
  /** Map position in % of the chart. Absent for threats with no fixed location. */
  position?: { x: number; y: number };
}

export interface Relation {
  assetId: string;
  threatId: string;
  type: RelationType;
  intensity: number;
  description: string;
}

export interface Assessment {
  overallRisk: string;
  conclusions: string[];
}

export interface MissionData {
  mission: Mission;
  assets: Asset[];
  threats: Threat[];
  relations: Relation[];
  assessment: Assessment;
}

export type Selection = { kind: 'asset' | 'threat'; id: string } | null;
