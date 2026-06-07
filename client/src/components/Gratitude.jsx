import React, { useEffect, useState } from 'react';
import { api, todayStr } from '../api.js';
import { useToast } from '../ui.jsx';

export default function Gratitude() {
  const toast = useToast();
  const [date, setDate] = useState(todayStr());
  const [items, setItems] = useState(['', '', '']);
  const [win, setWin] = useState('');
  const [affirmation, setAffirmation] = useState('');
  const [history, setHistory] = useState([]);

  const loadHistory = () => api.get('/gratitude').then(setHistory);

  const loadDate = (d) => {
    api.get('/gratitude/' + d).then((row) => {
      if (row) {
        const arr = [...(row.items || [])];
        while (arr.length < 3) arr.push('');
        setItems(arr);
        setWin(row.win || '');
        setAffirmation(row.affirmation || '');
      } else {
        setItems(['', '', '']);
        setWin('');
        setAffirmation('');
      }
    });
  };

  useEffect(() => { loadHistory(); }, []);
  useEffect(() => { loadDate(date); }, [date]);

  const save = async () => {
    const clean = items.map((s) => s.trim()).filter(Boolean);
    await api.put('/gratitude/' + date, { items: clean, win: win.trim(), affirmation: affirmation.trim() });
    toast('저장했어요 🌱');
    loadHistory();
  };

  const setItem = (i, v) => setItems((prev) => prev.map((x, idx) => (idx === i ? v : x)));

  return (
    <>
      <div className="card">
        <h2>감사일기 · 긍정 습관</h2>
        <p className="sub">오늘 감사한 일 세 가지를 떠올려 보세요. 아주 사소해도 괜찮아요.</p>

        <label>날짜</label>
        <input type="date" value={date} max={todayStr()} onChange={(e) => setDate(e.target.value)} />

        <div className="mt">
          <label>오늘 감사한 일</label>
          {items.map((v, i) => (
            <input
              key={i}
              type="text"
              placeholder={`${i + 1}. 감사한 일`}
              value={v}
              onChange={(e) => setItem(i, e.target.value)}
              style={{ marginBottom: 8 }}
            />
          ))}
        </div>

        <div className="mt">
          <label>오늘의 작은 성취 (작은 승리)</label>
          <textarea
            placeholder="예: 아침에 일어나 물 한 잔 마셨다, 산책을 5분 했다…"
            value={win}
            onChange={(e) => setWin(e.target.value)}
          />
        </div>

        <div className="mt">
          <label>나에게 건네는 긍정 한마디</label>
          <input
            type="text"
            placeholder="예: 나는 충분히 잘하고 있어."
            value={affirmation}
            onChange={(e) => setAffirmation(e.target.value)}
          />
        </div>

        <div className="row mt">
          <button className="btn" onClick={save}>저장</button>
        </div>
      </div>

      <div className="card">
        <h3>지난 기록</h3>
        {history.length === 0 && <div className="empty">아직 기록이 없어요.</div>}
        {history.map((h) => (
          <div className="list-item" key={h.date} style={{ alignItems: 'flex-start' }}>
            <div style={{ minWidth: 86 }} className="muted">{h.date}</div>
            <div style={{ flex: 1 }}>
              {(h.items || []).map((it, i) => (
                <div key={i}>· {it}</div>
              ))}
              {h.win && <div className="muted" style={{ marginTop: 4 }}>🏅 {h.win}</div>}
              {h.affirmation && <div className="muted">💬 {h.affirmation}</div>}
            </div>
            <button
              className="btn sm danger"
              onClick={async () => {
                await api.del('/gratitude/' + h.date);
                loadHistory();
                if (h.date === date) loadDate(date);
              }}
            >삭제</button>
          </div>
        ))}
      </div>
    </>
  );
}
