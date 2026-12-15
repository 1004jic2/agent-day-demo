import { Badge } from '@repo/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@repo/ui/card';
import { Link } from '@repo/ui/link';

import { getSummary } from '@/lib/kpi';

export const dynamic = 'force-dynamic';

const fmt = (v: number) => v.toLocaleString('ko-KR', { maximumFractionDigits: 2 });

const HomePage = async () => {
  const s = await getSummary();
  return (
    <main className="flex flex-col gap-6 p-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold">품질 현황 요약</h1>
        {s.provisional && <Badge variant="outline">임시 기준</Badge>}
      </div>
      <p className="text-sm text-muted-foreground">전체 {fmt(s.total)}개 배치 기준. 위험 기준은 임시 값입니다.</p>
      <section aria-labelledby="kpi-heading" className="flex flex-col gap-4">
        <h2 id="kpi-heading" className="text-lg font-medium">KPI</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {s.kpis.map((k) => (
            <Card key={k.id}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between gap-2 text-base">
                  {k.name}
                  {k.risky && <Badge variant="destructive">위험</Badge>}
                </CardTitle>
                {k.riskRule && <CardDescription>위험 기준(임시): {k.riskRule}</CardDescription>}
              </CardHeader>
              <CardContent>
                <span className="text-3xl font-semibold">{fmt(k.value)}</span>{' '}
                <span className="text-sm text-muted-foreground">{k.unit}</span>
              </CardContent>
            </Card>
          ))}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-2 text-base">
                위험 배치 수
                {s.riskyBatches > 0 && <Badge variant="destructive">위험</Badge>}
              </CardTitle>
              <CardDescription>불량률 ≥ 4.5 또는 품질점수 ≤ 65 (임시)</CardDescription>
            </CardHeader>
            <CardContent>
              <span className="text-3xl font-semibold">{fmt(s.riskyBatches)}</span>{' '}
              <span className="text-sm text-muted-foreground">개</span>
              <div className="mt-2">
                <Link href="/batches?risk=1">위험 배치 보기</Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  );
};

export default HomePage;
