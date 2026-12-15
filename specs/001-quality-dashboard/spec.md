# Feature Specification: 생산 품질 대시보드

**Feature Branch**: `proto/quality-dashboard`
**Created**: 2026-12-15
**Status**: Draft (clarify 진행 중 — Q-001 답변 대기)
**Input**: 요청(2026-12-15) "생산 품질 대시보드 … 문제가 있는 배치에 시정조치(CAPA)를 남기는 화면"

## User Scenarios & Testing

### US1 - 품질 현황 요약 (P1)
제조 현업 담당자가 KPI 카드로 현재 품질을 본다. KPI의 이름·계산 방식·단위·위험 기준은 품질 기준 API(Mock)가 정의하고, 화면은 그 정의대로 DB 값에서 계산한다. 계산은 평균·개수·합계만 허용.
- Given KPI 정의 API가 응답, When 요약 화면을 열면, Then 정의된 KPI마다 DB로 계산한 값·단위·위험 여부가 보인다.
- 불량률 단위는 %가 아닌 "1,000개당 개수".

### US2 - 배치 목록과 위험 배치 찾기 (P1)
담당자가 배치 목록을 페이지 단위로 보고, 위험 기준을 넘은 배치를 걸러 찾는다.

### US3 - 시정조치(CAPA) 등록·수정 (P1)
담당자가 문제 배치에 시정조치를 등록하고 이후 수정한다. 같은 DB에 저장된다.

### US4 - 데이터 챗봇 (P2)
화면 오른쪽 아래 챗봇에 데이터를 물으면 표나 숫자로 답한다(DB 값으로 계산).

## Requirements
- FR-001 `data/manufacturing_defect_dataset.csv`(3,240행, 17열)를 Postgres 테이블로 적재 (출처: 첨부 파일).
- FR-002 KPI 정의는 외부 품질 기준 시스템 API → 이번엔 WireMock 대역 (출처: 요청).
- FR-003 KPI 계산은 AVG/COUNT/SUM만 (출처: 요청).
- FR-004 시정조치 기록은 같은 DB (출처: 요청).
- FR-005 불량률 단위: 1,000개당 개수 (출처: 요청).
- 제외: 사내 로그인 연동, 이메일 발송, 엑셀 다운로드 (출처: 요청).

## 열려 있는 점 (clarify)
파일에는 배치 번호·날짜·라인·제품 열이 없고 DefectRate 값(0~약 5)과 "1,000개당" 단위의 관계, DefectStatus 0/1 의미, 위험 기준 값, CAPA 항목이 정해지지 않았다. → `docs/OPEN_QUESTIONS.md` Q-001.
