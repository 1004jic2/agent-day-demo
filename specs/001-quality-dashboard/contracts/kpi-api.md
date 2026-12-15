# 품질 기준 API (Mock) — 임시 값, 데이터 분포 참고(평균·상위 10% 지점)
`GET /quality-standards/kpis` →
```json
{"provisional":true,
 "kpis":[
 {"id":"avg_defect_rate","name":"평균 불량률","aggregate":"avg","column":"DefectRate","unit":"개/1,000개","risk":{"op":">","value":3.5}},
 {"id":"avg_quality_score","name":"평균 품질점수","aggregate":"avg","column":"QualityScore","unit":"점","risk":{"op":"<","value":75}},
 {"id":"defect_status_1","name":"DefectStatus 1인 배치 수","aggregate":"count","column":"DefectStatus","filter":{"op":"=","value":1},"unit":"개","risk":null},
 {"id":"sum_safety","name":"안전사고 합계","aggregate":"sum","column":"SafetyIncidents","unit":"건","risk":null},
 {"id":"sum_volume","name":"총 생산량","aggregate":"sum","column":"ProductionVolume","unit":"개","risk":null}],
 "batchRisk":{"anyOf":[{"column":"DefectRate","op":">=","value":4.5},{"column":"QualityScore","op":"<=","value":65}]}}
```
