import React, { useEffect, useState } from 'react';
import { api, todayStr } from '../api.js';
import { useToast, Rating } from '../ui.jsx';

const SYMPTOM_TAGS = [
  '불면', '과다수면', '식욕저하', '식욕증가', '피로/무기력', '집중곤란',
  '불안/초조', '두통', '가슴답답', '의욕없음', '울적함', '눈물',
  '짜증/예민', '소화불편', '두근거림', '무가치감',
];

export default function Symptoms() {
  const toast = useToast();
  const [date, setDate] = useState(todayStr());
  const [data, setData] = useState(blank());
  const [history, setHistory] = useState([]);

  function blank() {
    return {
      mood: null, sleep_hours: '', sleep_quality: null, appetite: null,
      energy: null, anxiety_level: null, tags: [], note: '', side_effects: '',
    };
  }

  const loadHistory = () => api.get('/symptoms').then(setHistory);
  const loadDate = (d) =>
    api.get('/symptoms/' + d).then((row) => {
      setData(row ? { ...blank(), ...row, sleep_hours: row.sleep_hours ?? '' } : blank());
    });

  useEffect(() => { loadHistory(); }, []);
  useEffect(() => { loadDate(date); }, [date]);

  const set = (k, v) => setData((p) => ({ ...p, [k]: v }));
  const toggleTag = (t) =>
    setData((p) => ({
      ...p,
      tags: p.tags.includes(t) ? p.tags.filter((x) => x !== t) : [...p.tags, t],
    }));

  const save = async () => {
    await api.put('/symptoms/' + date, {
      ...data,
      sleep_hours: data.sleep_hours === '' ? null : Number(data.sleep_hours),
    });
    toast('기록했어요 📝');
    loadHistory();
  };

  return (
    <>
      <div className="notice">
        하루 한 번, 오늘의 컨디션을 기록해 두면 <b>진료 시 그대로 보여드릴 수 있는 요약</b>이 만들어져요.
        (상단 <b>진료 요약</b> 탭)
      </div>

      <div className="card">
        <h2>오늘의 증상 기록</h2>
        <p className="sub">숫자 1(낮음)~5(높음)로 가볍게 체크해요. 비워둬도 괜찮아요.</p>

        <label>날짜</label>
        <input type="date" value={date} max={todayStr()} onChange={(e) => setDate(e.target.value)} />

        <div className="grid2 mt">
          <div>
            <label>기분 (1 나쁨 ~ 5 좋음)</label>
            <Rating value={data.mood} onChange={(v) => set('mood', v)} />
          </div>
          <div>
            <label>불안 정도 (1 낮음 ~ 5 높음)</label>
            <Rating value={data.anxiety_level} onChange={(v) => set('anxiety_level', v)} />
          </div>
          <div>
            <label>수면의 질 (1 ~ 5)</label>
            <Rating value={data.sleep_quality} onChange={(v) => set('sleep_quality', v)} />
          </div>
          <div>
            <label>수면 시간 (시간)</label>
            <input
              type="number" step="0.5" min="0" max="24" placeholder="예: 6.5"
              value={data.sleep_hours} onChange={(e) => set('sleep_hours', e.target.value)}
            />
          </div>
          <div>
            <label>식욕 (1 ~ 5)</label>
            <Rating value={data.appetite} onChange={(v) => set('appetite', v)} />
          </div>
          <div>
            <label>에너지/활력 (1 ~ 5)</label>
            <Rating value={data.energy} onChange={(v) => set('energy', v)} />
          </div>
        </div>

        <div className="mt">
          <label>오늘 느낀 증상 (해당되는 것 모두)</label>
          <div className="chips">
            {SYMPTOM_TAGS.map((t) => (
              <span
                key={t}
                className={'chip' + (data.tags.includes(t) ? ' on' : '')}
                onClick={() => toggleTag(t)}
              >{t}</span>
            ))}
          </div>
        </div>

        <div className="mt">
          <label>약 부작용 / 몸의 변화 메모</label>
          <textarea
            placeholder="예: 오전에 졸림이 심했다, 입이 말랐다…"
            value={data.side_effects} onChange={(e) => set('side_effects', e.target.value)}
          />
        </div>

        <div className="mt">
          <label>자유 메모 (오늘 있었던 일·생각)</label>
          <textarea
            placeholder="마음에 떠오르는 대로 적어보세요."
            value={data.note} onChange={(e) => set('note', e.target.value)}
          />
        </div>

        <div className="row mt">
          <button className="btn" onClick={save}>저장</button>
        </div>
      </div>

      <div className="card">
        <h3>최근 기록</h3>
        {history.length === 0 && <div className="empty">아직 기록이 없어요.</div>}
        {history.slice(0, 14).map((h) => (
          <div className="list-item" key={h.date} style={{ alignItems: 'flex-start' }}>
            <div style={{ minWidth: 86 }} className="muted">{h.date}</div>
            <div style={{ flex: 1 }}>
              <div className="muted">
                기분 {h.mood ?? '–'} · 불안 {h.anxiety_level ?? '–'} · 수면 {h.sleep_hours ?? '–'}h
              </div>
              {h.tags?.length > 0 && (
                <div style={{ marginTop: 4 }}>{h.tags.map((t) => `#${t}`).join(' ')}</div>
              )}
              {h.note && <div className="muted" style={{ marginTop: 4 }}>{h.note}</div>}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
