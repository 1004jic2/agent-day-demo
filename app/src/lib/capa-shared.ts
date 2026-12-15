import { z } from 'zod';

export const STATUSES = ['등록', '진행', '완료'] as const;

export const capaInput = z.object({
  batchNo: z.string().regex(/^B-\d{4,}$/, '배치 번호 형식: B-0001'),
  cause: z.string().trim().min(1, '원인을 입력하세요').max(500),
  action: z.string().trim().min(1, '조치 내용을 입력하세요').max(1000),
  owner: z.string().trim().min(1, '담당자를 입력하세요').max(100),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, '기한을 입력하세요'),
  status: z.enum(STATUSES),
});

export type CapaInput = z.infer<typeof capaInput>;

export type Capa = {
  id: string;
  batchNo: string;
  cause: string;
  action: string;
  owner: string;
  dueDate: string;
  status: (typeof STATUSES)[number];
};
