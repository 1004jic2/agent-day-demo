'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { ReactElement, useState } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@repo/ui/button';
import { Drawer, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from '@repo/ui/drawer';
import { InputField, Select, TextareaField } from '@repo/ui/form';

import { Capa, capaInput, CapaInput, STATUSES } from '@/lib/capa-shared';

type Props = {
  trigger: ReactElement;
  batchNo: string;
  capa?: Capa;
};

export const CapaFormDrawer = ({ trigger, batchNo, capa }: Props) => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CapaInput>({
    resolver: zodResolver(capaInput),
    defaultValues: capa
      ? { batchNo, cause: capa.cause, action: capa.action, owner: capa.owner, dueDate: capa.dueDate, status: capa.status }
      : { batchNo, cause: '', action: '', owner: '', dueDate: '', status: '등록' },
  });

  const submit = handleSubmit(async (values) => {
    setSaving(true);
    setError(null);
    const res = await fetch(capa ? `/api/capa/${capa.id}` : '/api/capa', {
      method: capa ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    });
    setSaving(false);
    if (!res.ok) {
      setError(((await res.json().catch(() => null)) as { error?: string } | null)?.error ?? '저장하지 못했습니다');
      return;
    }
    if (!capa) reset();
    setOpen(false);
    router.refresh();
  });

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger asChild>{trigger}</DrawerTrigger>
      <DrawerContent className="flex max-w-[800px] flex-col justify-between sm:max-w-[540px]">
        <form onSubmit={submit} className="flex h-full flex-col justify-between gap-4">
          <div className="flex flex-col gap-4">
            <DrawerHeader>
              <DrawerTitle>{capa ? `시정조치 수정 · ${batchNo}` : `시정조치 등록 · ${batchNo}`}</DrawerTitle>
            </DrawerHeader>
            <div className="flex flex-col gap-4 px-4">
              <TextareaField label="원인" rows={3} registration={register('cause')} error={errors.cause} />
              <TextareaField label="조치 내용" rows={4} registration={register('action')} error={errors.action} />
              <InputField label="담당자" registration={register('owner')} error={errors.owner} />
              <InputField label="기한" type="date" registration={register('dueDate')} error={errors.dueDate} />
              <Select
                label="상태"
                options={STATUSES.map((s) => ({ label: s, value: s }))}
                registration={register('status')}
                error={errors.status}
              />
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            </div>
          </div>
          <DrawerFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              닫기
            </Button>
            <Button type="submit" isLoading={saving}>
              저장
            </Button>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
};
