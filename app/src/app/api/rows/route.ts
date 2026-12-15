import { NextRequest, NextResponse } from 'next/server';

import { readPage } from '@/lib/readonly-db';
import { getQuery } from '@/lib/saved-queries';

export const runtime = 'nodejs';

export const GET = async (req: NextRequest) => {
  const id = req.nextUrl.searchParams.get('id') ?? '';
  const page = Math.max(0, Number.parseInt(req.nextUrl.searchParams.get('page') ?? '0', 10) || 0);
  const sql = getQuery(id);
  if (!sql) return NextResponse.json({ error: '만료되었습니다. 다시 물어봐 주세요.' }, { status: 404 });
  try {
    return NextResponse.json(await readPage(sql, page));
  } catch {
    return NextResponse.json({ error: '표를 불러오지 못했습니다' }, { status: 400 });
  }
};
