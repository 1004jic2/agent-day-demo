# Implementation Plan: 생산 품질 대시보드
**Branch**: proto/quality-dashboard | **Date**: 2026-12-15 | **Spec**: [spec.md](spec.md)

## Summary
Next.js(App Router) 앱이 Postgres의 배치 품질 테이블과 CAPA 테이블을 읽고 쓴다. KPI 정의는 WireMock(품질 기준 API 대역)에서 받아 AVG/COUNT/SUM으로만 계산한다. 챗봇은 data-chat.md 방식(생성형 UI, 읽기 전용 DB 계정).

## Technical Context
TypeScript, Next.js 16.5.1, React 19, pg 8.23.1, zod 4.6.7, Tailwind 4; `ui/`(@repo/ui) 컴포넌트. Postgres 17, WireMock 3.13.2. 테스트 스위트 없음(요청 없음); 빌드·타입·린트 + curl 점검.

## Constitution Check
I 한 번에 ✔ · II Mock ✔ (db, api) · III `ui/` 사용 ✔ · IV 출처 ✔ — 통과.

## 구조 결정
- `data/manufacturing_defect_dataset.csv` → 테이블 `batch_quality`(batch_no 생성열 `B-0000` 형식, 원본 17열). 번호는 `GENERATED ALWAYS AS IDENTITY`로 CSV 순서대로 부여, 표시는 B-0001.
- `capa`(id, batch_id FK, cause, action, owner, due_date, status ∈ 등록/진행/완료, created_at, updated_at).
- `app_readonly` 계정: batch_quality·capa SELECT만 (챗봇용).
- 품질 기준 API: `GET {API_BASE_URL}/quality-standards/kpis` — 계약은 [contracts/kpi-api.md](contracts/kpi-api.md).
- KPI 계산: 정의의 `aggregate`(avg|count|sum)와 허용 목록의 `column`만 사용, 열 이름은 화이트리스트로 검증 후 SQL 조립.
- 위험 배치: API의 `batchRisk` 규칙(임시)으로 SQL WHERE 생성.
- 화면: `/` 요약(KPI 카드 + 위험 배치 수) · `/batches` 목록(페이지, 위험만 보기, 배치 상세·CAPA 드로어에서 등록/수정) · `/capa` 시정조치 목록. 모든 화면에 "임시 기준" 배지. 챗봇은 루트 레이아웃 오른쪽 아래.
- 환경 변수: DATABASE_URL, API_BASE_URL, DATABASE_URL_READONLY (+ 챗봇 모델용 Codespace 토큰).
- 앱 포트 3000, `scripts/demo.sh`로 기동.
