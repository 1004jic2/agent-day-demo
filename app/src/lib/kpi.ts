import { pool } from '@/lib/db';
import { COLUMNS, fetchStandards, Kpi, riskWhere } from '@/lib/standards';

export type KpiResult = {
  id: string;
  name: string;
  unit: string;
  value: number;
  risky: boolean;
  riskRule: string | null;
};

const compute = async (kpi: Kpi): Promise<number> => {
  const col = COLUMNS[kpi.column];
  const where = kpi.filter ? ` WHERE ${col} ${kpi.filter.op} ${Number(kpi.filter.value)}` : '';
  const expr = kpi.aggregate === 'count' ? 'count(*)' : `${kpi.aggregate}(${col})`;
  const { rows } = await pool.query(`SELECT ${expr}::float8 AS v FROM batch_quality${where}`);
  return Number(rows[0].v ?? 0);
};

const isRisky = (kpi: Kpi, value: number) => {
  if (!kpi.risk) return false;
  const { op, value: limit } = kpi.risk;
  if (op === '>') return value > limit;
  if (op === '>=') return value >= limit;
  if (op === '<') return value < limit;
  if (op === '<=') return value <= limit;
  return value === limit;
};

export const getSummary = async () => {
  const standards = await fetchStandards();
  const kpis: KpiResult[] = await Promise.all(
    standards.kpis.map(async (kpi) => {
      const value = await compute(kpi);
      return {
        id: kpi.id,
        name: kpi.name,
        unit: kpi.unit,
        value,
        risky: isRisky(kpi, value),
        riskRule: kpi.risk ? `${kpi.risk.op} ${kpi.risk.value}` : null,
      };
    }),
  );
  const { rows } = await pool.query(
    `SELECT count(*)::int AS total, count(*) FILTER (WHERE ${riskWhere(standards)})::int AS risky FROM batch_quality`,
  );
  return {
    provisional: standards.provisional,
    kpis,
    total: rows[0].total as number,
    riskyBatches: rows[0].risky as number,
  };
};
