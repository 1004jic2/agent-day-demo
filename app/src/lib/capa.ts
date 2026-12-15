import { pool } from '@/lib/db';
import { Capa, CapaInput } from '@/lib/capa-shared';

export { capaInput, STATUSES } from '@/lib/capa-shared';
export type { Capa, CapaInput } from '@/lib/capa-shared';

const SELECT = `SELECT c.id, b.batch_no, c.cause, c.action, c.owner,
  to_char(c.due_date, 'YYYY-MM-DD') AS due_date, c.status
  FROM capa c JOIN batch_quality b ON b.id = c.batch_id`;

const toCapa = (r: Record<string, unknown>): Capa => ({
  id: String(r.id),
  batchNo: r.batch_no as string,
  cause: r.cause as string,
  action: r.action as string,
  owner: r.owner as string,
  dueDate: r.due_date as string,
  status: r.status as Capa['status'],
});

export const listCapa = async (batchNo?: string): Promise<Capa[]> => {
  const { rows } = batchNo
    ? await pool.query(`${SELECT} WHERE b.batch_no = $1 ORDER BY c.id DESC`, [batchNo])
    : await pool.query(`${SELECT} ORDER BY c.id DESC LIMIT 200`);
  return rows.map(toCapa);
};

export const createCapa = async (input: CapaInput): Promise<Capa | null> => {
  const batch = await pool.query('SELECT id FROM batch_quality WHERE batch_no = $1', [input.batchNo]);
  if (!batch.rows[0]) return null;
  const { rows } = await pool.query(
    `INSERT INTO capa (batch_id, cause, action, owner, due_date, status)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
    [batch.rows[0].id, input.cause, input.action, input.owner, input.dueDate, input.status],
  );
  return (await pool.query(`${SELECT} WHERE c.id = $1`, [rows[0].id])).rows.map(toCapa)[0];
};

export const updateCapa = async (id: number, input: Omit<CapaInput, 'batchNo'>): Promise<Capa | null> => {
  const { rowCount } = await pool.query(
    `UPDATE capa SET cause = $2, action = $3, owner = $4, due_date = $5, status = $6, updated_at = now()
      WHERE id = $1`,
    [id, input.cause, input.action, input.owner, input.dueDate, input.status],
  );
  if (!rowCount) return null;
  return (await pool.query(`${SELECT} WHERE c.id = $1`, [id])).rows.map(toCapa)[0];
};
