'use client';

import type { Spec } from '@json-render/core';
import { MessageCircle, X } from 'lucide-react';
import { FormEvent, useEffect, useRef, useState } from 'react';

import { Button } from '../button';
import { GenerativeView } from '../generative-view';
import { Input } from '../input';

type Turn = { question: string; spec?: Spec; error?: string };

export const ChatWidget = ({ endpoint = '/api/chat' }: { endpoint?: string }) => {
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' });
  }, [turns, open]);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    const q = question.trim();
    if (!q || busy) return;
    const history = turns.slice(-6).map((t) => t.question);
    setTurns((t) => [...t, { question: q }]);
    setQuestion('');
    setBusy(true);
    let next: Partial<Turn>;
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, history }),
      });
      const body = await res.json();
      next = res.ok ? { spec: body.spec as Spec } : { error: body.error ?? '답을 만들지 못했습니다' };
    } catch {
      next = { error: '답을 만들지 못했습니다' };
    }
    setTurns((t) => t.map((x, i) => (i === t.length - 1 ? { ...x, ...next } : x)));
    setBusy(false);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3">
      {open && (
        <section
          aria-label="데이터 챗봇"
          className="flex h-[70vh] max-h-[640px] w-[calc(100vw-2rem)] flex-col rounded-lg border bg-background shadow-lg sm:w-[420px]"
        >
          <div className="flex items-center justify-between border-b px-4 py-2">
            <h2 className="text-sm font-medium">데이터 챗봇</h2>
            <Button size="icon" variant="ghost" aria-label="닫기" onClick={() => setOpen(false)}>
              <X className="size-4" />
            </Button>
          </div>
          <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
            {turns.length === 0 && (
              <p className="text-sm text-muted-foreground">예: “위험 배치가 몇 개야?”, “불량률이 가장 높은 배치 10개”</p>
            )}
            {turns.map((t, i) => (
              <div key={i} className="flex flex-col gap-2">
                <p className="self-end rounded-lg bg-secondary px-3 py-1.5 text-sm">{t.question}</p>
                {t.spec && <GenerativeView spec={t.spec} />}
                {t.error && <p className="text-sm text-destructive">{t.error}</p>}
                {!t.spec && !t.error && <p className="text-sm text-muted-foreground">답을 만드는 중…</p>}
              </div>
            ))}
            <div ref={end} />
          </div>
          <form onSubmit={send} className="flex gap-2 border-t p-3">
            <Input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="데이터에 대해 물어보세요"
              aria-label="질문"
            />
            <Button type="submit" disabled={busy}>
              보내기
            </Button>
          </form>
        </section>
      )}
      <Button size="icon" className="size-12 rounded-full" aria-label="챗봇 열기" onClick={() => setOpen((o) => !o)}>
        <MessageCircle className="size-5" />
      </Button>
    </div>
  );
};
