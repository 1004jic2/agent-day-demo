'use client';

import type { Spec } from '@json-render/core';
import { defineRegistry, JSONUIProvider, Renderer } from '@json-render/react';
import { useEffect, useState } from 'react';

import { cn } from '../../utils/cn';
import { Badge } from '../badge';
import { Button } from '../button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../card';
import { TableBody, TableCell, TableElement, TableHead, TableHeader, TableRow } from '../table';
import { catalog } from '../generative-catalog';

type Page = { columns: string[]; rows: Record<string, unknown>[]; total: number; page: number; pageSize: number };

const DataTableView = ({ id, title }: { id: string; title: string | null }) => {
  const [page, setPage] = useState(0);
  const [data, setData] = useState<Page | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    fetch(`/api/rows?id=${encodeURIComponent(id)}&page=${page}`)
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) throw new Error(body.error ?? '불러오지 못했습니다');
        return body as Page;
      })
      .then((d) => live && (setData(d), setError(null)))
      .catch((e: Error) => live && setError(e.message));
    return () => {
      live = false;
    };
  }, [id, page]);

  if (error) return <p className="text-sm text-destructive">{error}</p>;
  if (!data) return <p className="text-sm text-muted-foreground">불러오는 중…</p>;
  const last = Math.max(0, Math.ceil(data.total / data.pageSize) - 1);
  return (
    <div className="flex flex-col gap-2">
      {title && <p className="text-sm font-medium">{title}</p>}
      <TableElement>
        <TableHeader>
          <TableRow>
            {data.columns.map((c) => (
              <TableHead key={c}>{c}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.rows.map((r, i) => (
            <TableRow key={i}>
              {data.columns.map((c) => (
                <TableCell key={c}>{r[c] === null || r[c] === undefined ? '' : String(r[c])}</TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </TableElement>
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>총 {data.total.toLocaleString('ko-KR')}행</span>
        <span className="flex items-center gap-2">
          <Button size="sm" variant="outline" disabled={page <= 0} onClick={() => setPage(page - 1)}>
            이전
          </Button>
          {page + 1} / {last + 1}
          <Button size="sm" variant="outline" disabled={page >= last} onClick={() => setPage(page + 1)}>
            다음
          </Button>
        </span>
      </div>
    </div>
  );
};

const { registry } = defineRegistry(catalog, {
  components: {
    Stack: ({ props, children }) => (
      <div className={cn('flex gap-3', props.direction === 'horizontal' ? 'flex-row flex-wrap' : 'flex-col')}>
        {children}
      </div>
    ),
    Card: ({ props, children }) => (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{props.title}</CardTitle>
          {props.description && <CardDescription>{props.description}</CardDescription>}
        </CardHeader>
        <CardContent className="flex flex-col gap-3">{children}</CardContent>
      </Card>
    ),
    Metric: ({ props }) => (
      <div>
        <p className="text-xs text-muted-foreground">{props.label}</p>
        <p className="text-2xl font-semibold">
          {props.value} {props.unit && <span className="text-sm font-normal text-muted-foreground">{props.unit}</span>}
        </p>
      </div>
    ),
    Badge: ({ props }) => (
      <Badge variant={props.tone === 'danger' ? 'destructive' : props.tone === 'muted' ? 'secondary' : 'default'}>
        {props.text}
      </Badge>
    ),
    Text: ({ props }) => <p className="text-sm">{props.text}</p>,
    DataTable: ({ props }) => <DataTableView id={props.query} title={props.title} />,
  },
});

export const GenerativeView = ({ spec }: { spec: Spec }) => (
  <JSONUIProvider registry={registry} initialState={spec.state ?? {}}>
    <Renderer spec={spec} registry={registry} />
  </JSONUIProvider>
);
