import { NextRequest, NextResponse } from 'next/server';

import { capaInput, createCapa, listCapa } from '@/lib/capa';

export const runtime = 'nodejs';

export const GET = async (req: NextRequest) => {
  const batchNo = req.nextUrl.searchParams.get('batchNo') ?? undefined;
  return NextResponse.json(await listCapa(batchNo));
};

export const POST = async (req: NextRequest) => {
  const parsed = capaInput.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? '입력 오류' }, { status: 400 });
  }
  const created = await createCapa(parsed.data);
  if (!created) return NextResponse.json({ error: '없는 배치입니다' }, { status: 404 });
  return NextResponse.json(created, { status: 201 });
};
