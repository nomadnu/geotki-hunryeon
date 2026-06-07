import React, { useEffect, useState } from 'react';
import { api, todayStr } from '../api.js';
import { useToast } from '../ui.jsx';

const CATEGORIES = {
  exercise: { label: '운동', emoji: '🏃' },
  meditation: { label: '명상/호흡', emoji: '🧘' },
  sleep: { label: '수면', emoji: '😴' },
  social: { label: '관계', emoji: '🤝' },
  sunlight: { label: '햇볕', emoji: '☀️' },
  etc: { label: '기타', emoji: '🌿' },
};

export default function Routines() {
  const toast = useToast();
  const [date, setDate] = useState(todayStr());
  const [routines, setRoutines] = useState([]);
  const [doneIds, setDoneIds] = useState(new Set());
  const [stats, setStats] = useState({ routines: [] });
  const [form, setForm] = useState({ name: '', category: 'exercise', target_per_week: 7 });
  const [showForm, setShowForm] = useState(false);

  const loadDay = (d) =>
    api.get('/routines/logs/' + d).then((logs) => setDoneIds(new Set(logs.map((l) => l.routine_id))));

  const load = () => {
    api.get('/routines').then(setRoutines);
    api.get('/routines/stats?days=28').then(setStats);
  };

  useEffect(() => { load(); }, []);
  useEffect(() => { loadDay(date); }, [date]);

  const toggle = async (r) => {
    const res = await api.post(`/routines/${r.id}/toggle`, { date });
    setDoneIds((prev) => {
      const n = new Set(prev);
      res.done ? n.add(r.id) : n.delete(r.id);
      return n;
    });
    api.get('/routines/stats?days=28').then(setStats);
  };

  const addRoutine = async () => {
    if (!form.name.trim()) return;
    await api.post('/routines', form);
    setForm({ name: '', category: 'exercise', target_per_week: 7 });
    setShowForm(false);
    toast('루틴을 추가했어요');
    load();
  };

  const removeRoutine = async (id) => {
    await api.del('/routines/' + id);
    load();
  };

  const statFor = (id) => stats.routines.find((s) => s.id === id);
  const doneToday = routines.filter((r) => doneIds.has(r.id)).length;

  return (
    <>
      <div className="card">
        <div className="row">
          <h2 style={{ margin: 0 }}>회복 루틴</h2>
          <span className="spacer" />
          <button className="btn subtle sm" onClick={() => setShowForm((s) => !s)}>
            {showForm ? '닫기' : '+ 루틴 추가'}
          </button>
        </div>
        <p className="sub">
          운동·명상·햇볕 쬐기 같은 작은 루틴이 회복을 도와요.
          {' '}오늘 {routines.length}개 중 <b>{doneToday}개</b> 완료.
        </p>

        <label>날짜</label>
        <input type="date" value={date} max={todayStr()} onChange={(e) => setDate(e.target.value)} />

        {showForm && (
          <div style={{ borderTop: '1px solid var(--line)', paddingTop: 14, marginTop: 14 }}>
            <div className="grid2">
              <div>
                <label>루틴 이름</label>
                <input type="text" value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="예: 아침 스트레칭" />
              </div>
              <div>
                <label>분류</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {Object.entries(CATEGORIES).map(([k, v]) => (
                    <option key={k} value={k}>{v.emoji} {v.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label>주간 목표 횟수</label>
                <input type="number" min="1" max="7" value={form.target_per_week}
                  onChange={(e) => setForm({ ...form, target_per_week: Number(e.target.value) })} />
              </div>
            </div>
            <div className="row mt">
              <button className="btn" onClick={addRoutine}>추가</button>
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <h3>오늘의 체크 ({date})</h3>
        {routines.length === 0 && <div className="empty">루틴을 추가해 보세요.</div>}
        {routines.map((r) => {
          const on = doneIds.has(r.id);
          const cat = CATEGORIES[r.category] || CATEGORIES.etc;
          const s = statFor(r.id);
          return (
            <div className="list-item" key={r.id}>
              <button
                className={'btn sm ' + (on ? '' : 'ghost')}
                onClick={() => toggle(r)}
                style={{ minWidth: 64 }}
              >{on ? '✓ 완료' : '하기'}</button>
              <div style={{ flex: 1 }}>
                <div>{cat.emoji} <b>{r.name}</b></div>
                {s && (
                  <div className="muted">
                    최근 4주 {s.done_count}회 · 주간목표 {r.target_per_week}회
                  </div>
                )}
              </div>
              <button className="btn sm danger" onClick={() => removeRoutine(r.id)}>제거</button>
            </div>
          );
        })}
      </div>

      <div className="card">
        <h3>최근 28일 실천 현황</h3>
        {stats.routines.length === 0 && <div className="empty">데이터가 쌓이면 보여드릴게요.</div>}
        {stats.routines.map((s) => {
          const cat = CATEGORIES[s.category] || CATEGORIES.etc;
          const pct = Math.min(100, Math.round((s.done_count / 28) * 100));
          return (
            <div key={s.id} style={{ marginBottom: 14 }}>
              <div className="row" style={{ marginBottom: 6 }}>
                <span>{cat.emoji} {s.name}</span>
                <span className="spacer" />
                <span className="muted">{s.done_count}일</span>
              </div>
              <div style={{ height: 8, background: 'var(--line)', borderRadius: 999 }}>
                <div style={{ width: pct + '%', height: '100%', background: 'var(--primary)', borderRadius: 999 }} />
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
