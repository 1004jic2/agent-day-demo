import { Badge } from '@repo/ui/badge';
import { Button } from '@repo/ui/button';
import { Table } from '@repo/ui/table';

import { CapaFormDrawer } from '@/components/capa-form-drawer';
import { Capa, listCapa } from '@/lib/capa';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 20;

const CapaPage = async ({ searchParams }: { searchParams: Promise<{ page?: string }> }) => {
  const sp = await searchParams;
  const all = await listCapa();
  const totalPages = Math.max(1, Math.ceil(all.length / PAGE_SIZE));
  const page = Math.min(totalPages, Math.max(1, Number.parseInt(sp.page ?? '1', 10) || 1));
  const data = all.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <main className="flex flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold">시정조치(CAPA)</h1>
      <section aria-labelledby="capa-heading" className="flex flex-col gap-4">
        <h2 id="capa-heading" className="text-lg font-medium">등록된 시정조치 {all.length}건</h2>
        <p className="text-sm text-muted-foreground">새 시정조치는 배치 목록에서 배치를 골라 등록합니다.</p>
        <Table<Capa>
          data={data}
          pagination={{ totalPages, currentPage: page, rootUrl: '/capa' }}
          columns={[
            { title: '배치', field: 'batchNo' },
            { title: '원인', field: 'cause' },
            { title: '조치 내용', field: 'action' },
            { title: '담당자', field: 'owner' },
            { title: '기한', field: 'dueDate' },
            {
              title: '상태',
              field: 'status',
              Cell: ({ entry }) => (
                <Badge variant={entry.status === '완료' ? 'secondary' : 'outline'}>{entry.status}</Badge>
              ),
            },
            {
              title: '',
              field: 'id',
              Cell: ({ entry }) => (
                <CapaFormDrawer
                  batchNo={entry.batchNo}
                  capa={entry}
                  trigger={<Button size="sm" variant="outline">수정</Button>}
                />
              ),
            },
          ]}
        />
      </section>
    </main>
  );
};

export default CapaPage;
