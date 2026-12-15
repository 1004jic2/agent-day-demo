# 구조
Next.js 16.5.1 + TypeScript (`app/`), 디자인 시스템 `ui/`. compose: `db`(postgres 17.12, 5432), `api`(WireMock 3.13.2, 8080; 지금은 Mock, 나중엔 사내 품질 기준 시스템). 앱 3000.
환경 변수: DATABASE_URL, DATABASE_URL_READONLY, API_BASE_URL (`.env.example`).
실행: `bash scripts/demo.sh`. 자세한 내용: specs/001-quality-dashboard/plan.md
