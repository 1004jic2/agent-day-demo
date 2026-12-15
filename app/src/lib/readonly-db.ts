import { Pool } from 'pg';

import { env } from '@/config/env';

const globalForDb = globalThis as unknown as { roPool?: Pool };

const roPool = globalForDb.roPool ?? new Pool({ connectionString: env.READONLY_DATABASE_URL, max: 4 });
if (process.env.NODE_ENV !== 'production') globalForDb.roPool = roPool;

export const PAGE_SIZE = 20;

// One SELECT/WITH only; the role is read-only too, so this is a second guard.
export const cleanQuery = (sql: string): string => {
  const q = sql.trim().replace(/;+\s*$/, '');
  if (!/^(select|with)\b/i.test(q) || q.includes(';')) {
    throw new Error('SELECT 한 문장만 허용됩니다');
  }
  return q;
};

export const runReadOnly = async <T = Record<string, unknown>>(sql: string, limit = 50) => {
  const q = cleanQuery(sql);
  const client = await roPool.connect();
  try {
    await client.query('BEGIN READ ONLY');
    const { rows, fields } = await client.query(`SELECT * FROM (${q}) q LIMIT ${Number(limit)}`);
    await client.query('ROLLBACK');
    return { rows: rows as T[], columns: fields.map((f) => f.name) };
  } catch (e) {
    await client.query('ROLLBACK').catch(() => undefined);
    throw e;
  } finally {
    client.release();
  }
};

export const readPage = async (sql: string, page: number) => {
  const q = cleanQuery(sql);
  const client = await roPool.connect();
  try {
    await client.query('BEGIN READ ONLY');
    const total = Number((await client.query(`SELECT count(*) AS n FROM (${q}) q`)).rows[0].n);
    const res = await client.query(`SELECT * FROM (${q}) q LIMIT ${PAGE_SIZE} OFFSET ${page * PAGE_SIZE}`);
    await client.query('ROLLBACK');
    return { columns: res.fields.map((f) => f.name), rows: res.rows, total, page, pageSize: PAGE_SIZE };
  } finally {
    client.release();
  }
};

export const schemaText = async (): Promise<string> => {
  const { rows } = await roPool.query(
    `SELECT table_name, column_name, data_type FROM information_schema.columns
      WHERE table_schema = 'public' ORDER BY table_name, ordinal_position`,
  );
  const by = new Map<string, string[]>();
  for (const r of rows) by.set(r.table_name, [...(by.get(r.table_name) ?? []), `${r.column_name} ${r.data_type}`]);
  return [...by].map(([t, cols]) => `${t}(${cols.join(', ')})`).join('\n');
};
