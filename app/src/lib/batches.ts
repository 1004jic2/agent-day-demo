import { pool } from '@/lib/db';
import { fetchStandards, riskWhere } from '@/lib/standards';

export const PAGE_SIZE = 20;

export type BatchRow = {
  id: string;
  batchNo: string;
  defectRate: number;
  qualityScore: number;
  productionVolume: number;
  safetyIncidents: number;
  defectStatus: number;
  risky: boolean;
  capaCount: number;
};

export const listBatches = async (page: number, onlyRisk: boolean) => {
  const standards = await fetchStandards();
  const risk = riskWhere(standards, 'b.');
  const where = onlyRisk ? `WHERE ${risk}` : '';
  const total = Number(
    (await pool.query(`SELECT count(*) AS n FROM batch_quality b ${where}`)).rows[0].n,
  );
  const { rows } = await pool.query(
    `SELECT b.id, b.batch_no, b.defect_rate, b.quality_score, b.production_volume,
            b.safety_incidents, b.defect_status, (${risk}) AS risky,
            (SELECT count(*)::int FROM capa c WHERE c.batch_id = b.id) AS capa_count
       FROM batch_quality b ${where}
      ORDER BY b.id LIMIT $1 OFFSET $2`,
    [PAGE_SIZE, (page - 1) * PAGE_SIZE],
  );
  const data: BatchRow[] = rows.map((r) => ({
    id: String(r.id),
    batchNo: r.batch_no,
    defectRate: r.defect_rate,
    qualityScore: r.quality_score,
    productionVolume: r.production_volume,
    safetyIncidents: r.safety_incidents,
    defectStatus: r.defect_status,
    risky: r.risky,
    capaCount: r.capa_count,
  }));
  return {
    data,
    total,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    provisional: standards.provisional,
  };
};
