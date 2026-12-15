# 구조
Next.js 16.5.1 + TypeScript (`app/`), 디자인 시스템 `ui/`(챗봇 블록: generative-catalog, generative-view, chat-widget), `@github/copilot-sdk` 1.0.34, `@json-render/*` 0.24.0. compose: `db`(postgres 17.12, 5432), `api`(WireMock 3.13.2, 8080; 지금은 Mock, 나중엔 사내 품질 기준 시스템). 앱 3000.
환경 변수: DATABASE_URL, READONLY_DATABASE_URL, API_BASE_URL (`.env.example`).
실행: `bash scripts/demo.sh`. 자세한 내용: specs/001-quality-dashboard/plan.md
챗봇 모델: GENERATIVE_UI_MODEL (기본 claude-haiku-5.5), Codespace의 COPILOT_GITHUB_TOKEN 사용.
