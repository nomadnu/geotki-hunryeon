# 🌿 회복 다이어리 (Depression Recovery Diary)

우울증 회복 과정을 스스로 기록하고 돌볼 수 있도록 돕는 풀스택 웹 앱입니다.
매일의 작은 기록이 회복의 흐름을 보여주고, 진료 시 그대로 보여드릴 수 있는 요약을 만들어 줍니다.

> ⚠️ 이 앱은 의학적 진단·치료를 대체하지 않습니다. 자가점검 결과는 참고용이며,
> 힘드실 때는 반드시 전문가와 상담하세요.

## 기능

- **감사일기 · 긍정 습관** — 오늘 감사한 일, 작은 성취, 긍정 다짐 기록
- **오늘 증상 기록** — 기분·수면·식욕·에너지·불안 점수와 증상 태그, 부작용 메모
- **복용약 기록** — 정기약 + 수시약(PRN) 등록 및 복용 시점 기록
- **회복 루틴** — 운동·명상·햇볕 등 루틴 체크 및 28일 실천 현황
- **자가점검** — HADS 구성을 참고한 불안·우울 자가 점검과 점수 추이 그래프
- **진료 참고 요약** — 기간을 정해 증상·약·자가점검을 한 번에 정리·복사

## 기술 스택

- **백엔드:** Node.js + Express + better-sqlite3 (로컬 SQLite 파일 DB)
- **프론트엔드:** React + Vite + Recharts

## 시작하기

```bash
# 의존성 설치 (루트에서 워크스페이스 전체)
npm install

# 개발 모드 (서버 :3001 + 클라이언트 :5173 동시 실행)
npm run dev
```

브라우저에서 http://localhost:5173 접속.

### 프로덕션 빌드 / 실행

```bash
npm run build   # 클라이언트 빌드 → client/dist
npm start       # Express가 빌드 결과와 API를 함께 서빙 (:3001)
```

## 데이터 저장

모든 데이터는 `server/data/diary.db` (SQLite) 에 로컬 저장됩니다. (git에 포함되지 않음)

## API 요약

| 메서드 | 경로 | 설명 |
| --- | --- | --- |
| GET/PUT/DELETE | `/api/gratitude/:date` | 감사일기 |
| GET/POST | `/api/meds`, `/api/meds/:id/logs` | 복용약·복용기록 |
| GET/POST | `/api/hads`, `/api/hads/questions` | 자가점검 |
| GET/PUT | `/api/symptoms/:date` | 증상 기록 |
| GET | `/api/symptoms/report/:from/:to` | 진료 요약 |
| GET/POST | `/api/routines`, `/api/routines/:id/toggle` | 회복 루틴 |
