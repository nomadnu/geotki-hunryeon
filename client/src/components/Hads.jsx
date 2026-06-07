import React, { useEffect, useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Legend,
} from 'recharts';
import { api, todayStr } from '../api.js';
import { useToast } from '../ui.jsx';

export default function Hads() {
  const toast = useToast();
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [history, setHistory] = useState([]);
  const [note, setNote] = useState('');
  const [taking, setTaking] = useState(false);

  const load = () => api.get('/hads').then(setHistory);
  useEffect(() => {
    api.get('/hads/questions').then(setQuestions);
    load();
  }, []);

  const setAns = (id, v) => setAnswers((p) => ({ ...p, [id]: v }));
  const allAnswered = questions.length > 0 && questions.every((q) => answers[q.id] != null);

  const submit = async () => {
    await api.post('/hads', { date: todayStr(), answers, note: note.trim() });
    toast('자가점검을 기록했어요');
    setAnswers({});
    setNote('');
    setTaking(false);
    load();
  };

  const chartData = history.map((h) => ({
    date: h.date.slice(5),
    불안: h.anxiety,
    우울: h.depression,
  }));

  const latest = history[history.length - 1];

  return (
    <>
      <div className="notice">
        이 자가점검은 불안·우울 상태를 <b>스스로 살펴보기 위한 참고용 도구</b>로, HADS 척도의 구성을
        참고해 제작했습니다. 의학적 진단을 대체하지 않으며, 점수가 높거나 힘드실 때는 꼭 전문가와 상담하세요.
      </div>

      {latest && !taking && (
        <div className="card">
          <h3>가장 최근 결과 ({latest.date})</h3>
          <div className="grid2">
            <ScoreBox title="불안" score={latest.anxiety} interp={latest.anxiety_interp} />
            <ScoreBox title="우울" score={latest.depression} interp={latest.depression_interp} />
          </div>
        </div>
      )}

      {history.length >= 2 && (
        <div className="card">
          <h3>점수 추이</h3>
          <p className="sub">점선(8점·11점)은 경계/유의 범위를 가늠하는 기준선이에요.</p>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis dataKey="date" fontSize={12} />
              <YAxis domain={[0, 21]} fontSize={12} />
              <Tooltip />
              <Legend />
              <ReferenceLine y={8} stroke="#c9a227" strokeDasharray="4 4" />
              <ReferenceLine y={11} stroke="#c2674f" strokeDasharray="4 4" />
              <Line type="monotone" dataKey="불안" stroke="#d99a6c" strokeWidth={2} />
              <Line type="monotone" dataKey="우울" stroke="#5b8a72" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {!taking ? (
        <div className="card">
          <h2>자가점검 시작</h2>
          <p className="sub">지난 한 주 동안 어떠셨는지를 기준으로 답해보세요. 약 1~2분 걸려요.</p>
          <button className="btn" onClick={() => setTaking(true)}>점검 시작하기</button>
        </div>
      ) : (
        <div className="card">
          <h2>지난 한 주의 나</h2>
          <p className="sub">각 문항에서 가장 가까운 것을 골라주세요.</p>
          {questions.map((q, idx) => (
            <div key={q.id} style={{ borderTop: idx ? '1px solid var(--line)' : 'none', paddingTop: 14, marginTop: 14 }}>
              <label style={{ color: 'var(--ink)', fontSize: 14.5 }}>
                {idx + 1}. {q.text}
              </label>
              <div className="scale">
                {q.options.map((opt, i) => (
                  <button
                    key={i}
                    type="button"
                    className={answers[q.id] === i ? 'on' : ''}
                    style={{ fontSize: 12.5, lineHeight: 1.3, padding: '8px 4px' }}
                    onClick={() => setAns(q.id, i)}
                  >{opt}</button>
                ))}
              </div>
            </div>
          ))}
          <div className="mt">
            <label>메모 (선택)</label>
            <input type="text" value={note} onChange={(e) => setNote(e.target.value)}
              placeholder="이번 점검에 대한 메모" />
          </div>
          <div className="row mt">
            <button className="btn" disabled={!allAnswered} onClick={submit}>
              {allAnswered ? '제출하기' : '모든 문항에 응답해주세요'}
            </button>
            <button className="btn ghost" onClick={() => setTaking(false)}>취소</button>
          </div>
        </div>
      )}

      <div className="card">
        <h3>지난 기록</h3>
        {history.length === 0 && <div className="empty">아직 기록이 없어요.</div>}
        {[...history].reverse().map((h) => (
          <div className="list-item" key={h.id}>
            <div style={{ minWidth: 86 }} className="muted">{h.date}</div>
            <div style={{ flex: 1 }} className="row">
              <span>불안 <b>{h.anxiety}</b></span>
              <span className={'pill ' + h.anxiety_interp.level}>{h.anxiety_interp.label}</span>
              <span>우울 <b>{h.depression}</b></span>
              <span className={'pill ' + h.depression_interp.level}>{h.depression_interp.label}</span>
            </div>
            <button className="btn sm danger" onClick={async () => { await api.del('/hads/' + h.id); load(); }}>삭제</button>
          </div>
        ))}
      </div>
    </>
  );
}

function ScoreBox({ title, score, interp }) {
  return (
    <div style={{ textAlign: 'center', padding: '8px 0' }}>
      <div className="muted">{title}</div>
      <div className="stat-big">{score}<span style={{ fontSize: 16, color: 'var(--muted)' }}> / 21</span></div>
      <span className={'pill ' + interp.level}>{interp.label}</span>
    </div>
  );
}
