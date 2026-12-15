import { z } from 'zod';

import { env } from '@/config/env';

// API column name -> database column. Only these may appear in generated SQL.
export const COLUMNS = {
  ProductionVolume: 'production_volume',
  ProductionCost: 'production_cost',
  SupplierQuality: 'supplier_quality',
  DeliveryDelay: 'delivery_delay',
  DefectRate: 'defect_rate',
  QualityScore: 'quality_score',
  MaintenanceHours: 'maintenance_hours',
  DowntimePercentage: 'downtime_percentage',
  InventoryTurnover: 'inventory_turnover',
  StockoutRate: 'stockout_rate',
  WorkerProductivity: 'worker_productivity',
  SafetyIncidents: 'safety_incidents',
  EnergyConsumption: 'energy_consumption',
  EnergyEfficiency: 'energy_efficiency',
  AdditiveProcessTime: 'additive_process_time',
  AdditiveMaterialCost: 'additive_material_cost',
  DefectStatus: 'defect_status',
} as const;

const column = z.enum(Object.keys(COLUMNS) as [keyof typeof COLUMNS, ...(keyof typeof COLUMNS)[]]);
const op = z.enum(['>', '>=', '<', '<=', '=']);

const kpiSchema = z.object({
  id: z.string(),
  name: z.string(),
  aggregate: z.enum(['avg', 'count', 'sum']),
  column,
  filter: z.object({ op, value: z.number() }).nullish(),
  unit: z.string(),
  risk: z.object({ op, value: z.number() }).nullable(),
});

const standardsSchema = z.object({
  provisional: z.boolean(),
  kpis: z.array(kpiSchema),
  batchRisk: z.object({
    anyOf: z.array(z.object({ column, op, value: z.number() })).min(1),
  }),
});

export type Kpi = z.infer<typeof kpiSchema>;
export type Standards = z.infer<typeof standardsSchema>;

export const fetchStandards = async (): Promise<Standards> => {
  const res = await fetch(`${env.API_BASE_URL}/quality-standards/kpis`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`품질 기준 API 오류: ${res.status}`);
  return standardsSchema.parse(await res.json());
};

// Columns and operators are whitelisted by the schema; values are numbers.
export const riskWhere = (standards: Standards, alias = ''): string =>
  standards.batchRisk.anyOf
    .map((c) => `${alias}${COLUMNS[c.column]} ${c.op} ${Number(c.value)}`)
    .join(' OR ');
