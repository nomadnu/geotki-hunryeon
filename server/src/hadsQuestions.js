// 주의: 이 문항들은 HADS(Hospital Anxiety and Depression Scale)의 구조(불안 7문항,
// 우울 7문항, 0~3점 척도, 절단점 0-7 정상 / 8-10 경계 / 11-21 유의)를 참고하여
// 직접 작성한 "자가 점검용" 문항입니다. 원본 HADS는 저작권이 있는 별도 도구이며,
// 본 문항은 진단을 대체하지 않습니다. 정식 검사는 의료진과 상담하세요.

export const HADS_QUESTIONS = [
  // 불안(Anxiety) 하위척도 — id: A1..A7
  {
    id: 'A1',
    scale: 'anxiety',
    text: '긴장되거나 마음이 조마조마했다.',
    options: ['전혀 아니다', '가끔 그랬다', '자주 그랬다', '거의 항상 그랬다'],
  },
  {
    id: 'A2',
    scale: 'anxiety',
    text: '무언가 나쁜 일이 일어날 것 같은 두려움이 들었다.',
    options: ['전혀 아니다', '조금 들었지만 신경 쓰이진 않았다', '꽤 들었다', '매우 강하게 들었다'],
  },
  {
    id: 'A3',
    scale: 'anxiety',
    text: '걱정스러운 생각이 머릿속에서 떠나지 않았다.',
    options: ['거의 없었다', '가끔 있었다', '자주 있었다', '거의 항상 있었다'],
  },
  {
    id: 'A4',
    scale: 'anxiety',
    text: '마음을 편하게 가라앉히기 어려웠다.',
    options: ['전혀 아니다', '가끔 그랬다', '자주 그랬다', '거의 항상 그랬다'],
  },
  {
    id: 'A5',
    scale: 'anxiety',
    text: '속이 불편하거나 두근거리는 등 불안한 신체 반응이 있었다.',
    options: ['전혀 없었다', '가끔 있었다', '자주 있었다', '매우 자주 있었다'],
  },
  {
    id: 'A6',
    scale: 'anxiety',
    text: '가만히 있지 못하고 안절부절못했다.',
    options: ['전혀 아니다', '조금 그랬다', '꽤 그랬다', '매우 그랬다'],
  },
  {
    id: 'A7',
    scale: 'anxiety',
    text: '갑자기 불안이나 공포가 확 밀려오는 느낌이 있었다.',
    options: ['전혀 없었다', '가끔 있었다', '꽤 자주 있었다', '매우 자주 있었다'],
  },

  // 우울(Depression) 하위척도 — id: D1..D7
  {
    id: 'D1',
    scale: 'depression',
    text: '평소 즐기던 일에서 즐거움을 느꼈다.',
    options: ['예전만큼 느꼈다', '예전보다 조금 덜 느꼈다', '확실히 덜 느꼈다', '거의 느끼지 못했다'],
  },
  {
    id: 'D2',
    scale: 'depression',
    text: '웃을 수 있었고 일의 밝은 면을 볼 수 있었다.',
    options: ['평소만큼 그랬다', '예전보다 조금 덜 그랬다', '확실히 덜 그랬다', '거의 그러지 못했다'],
  },
  {
    id: 'D3',
    scale: 'depression',
    text: '기분이 밝고 명랑했다.',
    options: ['대부분 그랬다', '가끔 그랬다', '드물게 그랬다', '거의 그러지 못했다'],
  },
  {
    id: 'D4',
    scale: 'depression',
    text: '몸과 마음이 느리고 처지는 느낌이 들었다.',
    options: ['전혀 아니다', '가끔 그랬다', '자주 그랬다', '거의 항상 그랬다'],
  },
  {
    id: 'D5',
    scale: 'depression',
    text: '내 모습이나 외모를 돌보고 싶은 마음이 있었다.',
    options: ['평소만큼 신경 썼다', '예전보다 덜 신경 썼다', '거의 신경 쓰지 못했다', '전혀 신경 쓰지 못했다'],
  },
  {
    id: 'D6',
    scale: 'depression',
    text: '앞으로의 일을 기대하는 마음이 있었다.',
    options: ['예전만큼 기대했다', '예전보다 조금 덜 기대했다', '확실히 덜 기대했다', '거의 기대하지 못했다'],
  },
  {
    id: 'D7',
    scale: 'depression',
    text: '좋은 책, 음악, TV 등에서 즐거움을 느꼈다.',
    options: ['자주 느꼈다', '가끔 느꼈다', '드물게 느꼈다', '거의 느끼지 못했다'],
  },
];

export function interpret(score) {
  if (score <= 7) return { level: 'normal', label: '정상 범위' };
  if (score <= 10) return { level: 'borderline', label: '경계 범위' };
  return { level: 'abnormal', label: '유의 범위' };
}
