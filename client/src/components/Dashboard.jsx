import React, { useEffect, useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { api, todayStr } from '../api.js';

export default function Dashboard({ goto }) {
  const [symptoms, setSymptoms] = useState([]);
  const [todaySym, setTodaySym] = useState(null);
  const [todayGrat, setTodayGrat] = useState(null);
  const [routines, setRoutines] = useState([]);
  const [doneIds, setDoneIds] = useState(new Set());

  useEffect(() => {
    const t = todayStr();
    api.get('/symptoms').then(setSymptoms);
    api.get('/symptoms/' + t).then(setTodaySym);
    api.get('/gratitude/' + t).then(setTodayGrat);
    api.get('/routines').then(setRoutines);
    api.get('/routines/logs/' + t).then((logs) => setDoneIds(new Set(logs.map((l) => l.routine_id))));
  }, []);

  const moodData = [...symptoms]
    .filter((s) => s.mood != null)
    .reverse()
    .slice(-30)
    .map((s) => ({ date: s.date.slice(5), 기분: s.mood }));

  const doneToday = routines.filter((r) => doneIds.has(r.id)).length;

  const checklist = [
    { label: '오늘 증상 기록', done: !!todaySym, tab: 'symptoms' },
    { label: '감사일기 작성', done: !!(todayGrat && (todayGrat.items?.length || todayGrat.win)), tab: 'gratitude' },
    { label: `회복 루틴 (${doneToday}/${routines.length})`, done: routines.length > 0 && doneToday >= routines.length, tab: 'routines' },
  ];

  return (
    <>
      <div className="card">
        <h2>오늘 할 일</h2>
        <p className="sub">{todayStr()} · 하나씩 천천히 해봐요.</p>
        {checklist.map((c) => (
          <div className="list-item" key={c.label}>
            <span style={{ fontSize: 20 }}>{c.done ? '✅' : '⬜'}</span>
            <div style={{ flex: 1 }}>{c.label}</div>
            <button className="btn sm subtle" onClick={() => goto(c.tab)}>
              {c.done ? '보기' : '기록'}
            </button>
          </div>
        ))}
      </div>

      {moodData.length >= 2 && (
        <div className="card">
          <h3>최근 기분 추이</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={moodData} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis dataKey="date" fontSize={12} />
              <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} fontSize={12} />
              <Tooltip />
              <Line type="monotone" dataKey="기분" stroke="#5b8a72" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="card">
        <h3>🤍 힘들 때 기억해요</h3>
        <p className="muted" style={{ marginTop: 0 }}>
          회복은 직선이 아니에요. 좋아졌다 나빠지길 반복하며 나아갑니다. 오늘 기록 한 줄로 충분해요.
        </p>
        <div className="crisis">
          마음이 많이 힘들거나 위험한 생각이 든다면 혼자 견디지 마세요.<br />
          · <b>정신건강 상담전화 1577-0199</b> (24시간)<br />
          · <b>자살예방 상담전화 109</b> (24시간)<br />
          · 생명의전화 1588-9191<br />
          위급한 상황이라면 <b>119</b> 또는 가까운 응급실로 연락하세요.
        </div>
      </div>
    </>
  );
}
