import { Badge } from '@repo/ui/badge';
import { Button } from '@repo/ui/button';
import { Link } from '@repo/ui/link';
import { Table } from '@repo/ui/table';

import { CapaFormDrawer } from '@/components/capa-form-drawer';
import { BatchRow, listBatches } from '@/lib/batches';

export const dynamic = 'force-dynamic';

const BatchesPage = async ({ searchParams }: { searchParams: Promise<{ page?: string; risk?: string }> }) => {
  const sp = await searchParams;
  const onlyRisk = sp.risk === '1';
  const page = Math.max(1, Number.parseInt(sp.page ?? '1', 10) || 1);
  const { data, total, totalPages, provisional } = await listBatches(page, onlyRisk);
  const root = onlyRisk ? '/batches?risk=1' : '/batches';

  return (
    <main className="flex flex-col gap-6 p-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold">배치 목록</h1>
        {provisional && <Badge variant="outline">임시 기준</Badge>}
      </div>
      <section aria-labelledby="list-heading" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <h2 id="list-heading" className="text-lg font-medium">
            {onlyRisk ? '위험 배치' : '전체 배치'} {total.toLocaleString('ko-KR')}개
          </h2>
          <Link href={onlyRisk ? '/batches' : '/batches?risk=1'}>{onlyRisk ? '전체 보기' : '위험 배치만 보기'}</Link>
        </div>
        <p className="text-sm text-muted-foreground">
          위험(임시): 불량률(1,000개당 개수) ≥ 4.5 또는 품질점수 ≤ 65. DefectStatus는 원본 값입니다.
        </p>
        <Table<BatchRow>
          data={data}
          pagination={{ totalPages, currentPage: Math.min(page, totalPages), rootUrl: root }}
          columns={[
            { title: '배치', field: 'batchNo' },
            { title: '불량률(개/1,000개)', field: 'defectRate', Cell: ({ entry }) => <>{entry.defectRate.toFixed(2)}</> },
            { title: '품질점수', field: 'qualityScore', Cell: ({ entry }) => <>{entry.qualityScore.toFixed(1)}</> },
            { title: '생산량', field: 'productionVolume' },
            { title: '안전사고', field: 'safetyIncidents' },
            { title: 'DefectStatus', field: 'defectStatus' },
            {
              title: '위험',
              field: 'risky',
              Cell: ({ entry }) => (entry.risky ? <Badge variant="destructive">위험</Badge> : <span>-</span>),
            },
            { title: '시정조치', field: 'capaCount', Cell: ({ entry }) => <>{entry.capaCount}건</> },
            {
              title: '',
              field: 'id',
              Cell: ({ entry }) => (
                <CapaFormDrawer
                  batchNo={entry.batchNo}
                  trigger={<Button size="sm" variant="outline">시정조치 등록</Button>}
                />
              ),
            },
          ]}
        />
      </section>
    </main>
  );
};

export default BatchesPage;
