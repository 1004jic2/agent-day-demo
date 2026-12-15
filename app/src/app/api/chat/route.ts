import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import { generateUi } from '@/lib/generate-ui';

export const runtime = 'nodejs';
export const maxDuration = 120;

const body = z.object({
  question: z.string().trim().min(1).max(500),
  history: z.array(z.string().max(500)).max(6).default([]),
});

export const POST = async (req: NextRequest) => {
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: '질문을 입력하세요' }, { status: 400 });
  try {
    return NextResponse.json({ spec: await generateUi(parsed.data.question, parsed.data.history) });
  } catch (e) {
    console.error('chat failed', e);
    return NextResponse.json({ error: '답을 만들지 못했습니다. 다시 물어봐 주세요.' }, { status: 502 });
  }
};
