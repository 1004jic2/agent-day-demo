// 한 줄에 하나씩, docs/DOMAIN.md의 뜻을 챗봇에 알려 준다.
export const uiNotes: string[] = [
  '테이블 batch_quality의 한 행이 배치 하나이며, batch_no(B-0001…)로 부른다. 날짜는 없다.',
  'defect_rate는 %가 아니라 "1,000개당 불량 개수"이다. 환산하지 않는다.',
  'defect_status는 원본 값(0 또는 1)이며 뜻을 해석하지 않는다. 값 그대로 보여 준다.',
  '위험 배치(임시 기준): defect_rate >= 4.5 또는 quality_score <= 65.',
  'KPI(임시 위험 기준): 평균 defect_rate > 3.5, 평균 quality_score < 75.',
  '테이블 capa는 시정조치: batch_id(batch_quality.id), cause 원인, action 조치 내용, owner 담당자, due_date 기한, status(등록·진행·완료).',
  '계산은 평균(avg), 개수(count), 합계(sum)만 사용한다.',
];
