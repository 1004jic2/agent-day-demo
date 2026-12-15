# Tasks: 생산 품질 대시보드
## Phase 1: 기반
- [ ] T001 `db/init/001-schema.sql`: batch_quality, capa, app_readonly 권한
- [ ] T002 `db/init/002-load.sql`: COPY from /data; psql로 3,240행 확인
- [ ] T003 [P] `mocks/api/mappings/kpis.json` + `__files/kpis.json` (contracts/kpi-api.md)
- [ ] T004 [P] `.env.example`, `app/src/config/env.ts`에 변수 추가
## Phase 2: US1 현황 요약
- [ ] T005 `app/src/lib/kpi.ts`: API 호출, 화이트리스트 검증, avg/count/sum 계산
- [ ] T006 `app/src/app/page.tsx`: KPI 카드(ui Card/Badge), 임시 기준 배지
## Phase 3: US2 배치 목록
- [ ] T007 `app/src/lib/batches.ts`: 페이지·위험 필터 쿼리
- [ ] T008 `app/src/app/batches/page.tsx`: 표(ui Table/Pagination), 위험 표시, 위험만 보기
## Phase 4: US3 CAPA
- [ ] T009 `app/src/app/api/capa/route.ts`(+[id]) zod 검증 등록·수정
- [ ] T010 CAPA 폼 드로어(ui FormDrawer)와 `/capa` 목록
## Phase 5: US4 챗봇
- [ ] T011 data-chat.md 따라 `/api/chat`, `/api/rows`, `ui-notes.ts`, 루트 레이아웃 위젯
## Phase 6: 마무리
- [ ] T012 `scripts/demo.sh`, docs 갱신, 1280px·390px 확인, 빌드·린트, PR
