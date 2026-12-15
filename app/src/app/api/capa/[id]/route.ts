import { NextRequest, NextResponse } from 'next/server';

import { capaInput, updateCapa } from '@/lib/capa';

export const runtime = 'nodejs';

export const PUT = async (req: NextRequest, ctx: { params: Promise<{ id: string }> }) => {
  const { id } = await ctx.params;
  const parsed = capaInput.omit({ batchNo: true }).safeParse(await req.json().catch(() => null));
  if (!parsed.success || !/^\d+$/.test(id)) {
    return NextResponse.json(
      { error: parsed.success ? '잘못된 번호' : (parsed.error.issues[0]?.message ?? '입력 오류') },
      { status: 400 },
    );
  }
  const updated = await updateCapa(Number(id), parsed.data);
  if (!updated) return NextResponse.json({ error: '없는 시정조치입니다' }, { status: 404 });
  return NextResponse.json(updated);
};
