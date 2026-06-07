import React, { useState } from 'react';
import { api, todayStr } from '../api.js';
import { useToast } from '../ui.jsx';

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10);
}

export default function Report() {
  const toast = useToast();
  const [from, setFrom] = useState(daysAgo(14));
  const [to, setTo] = useState(todayStr());
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      const r = await api.get(`/symptoms/report/${from}/${to}`);
      setReport(r);
    } finally {
      setLoading(false);
    }
  };

  const text = report ? buildText(report) : '';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      toast('요약을 복사했어요 📋');
    } catch {
      toast('복사 권한이 없어요. 길게 눌러 직접 복사해주세요.');
    }
  };

  return (
    <>
      <div className="notice">
        선택한 기간의 <b>기분·수면·증상·복용약·자가점검</b>을 한눈에 정리해드려요.
        그대로 복사해 진료 때 보여주거나 메모로 가져갈 수 있어요.
      </div>

      <div className="card">
        <h2>진료 참고 요약</h2>
        <div className="grid2">
          <div>
            <label>시작일</label>
            <input type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div>
            <label>종료일</label>
            <input type="date" value={to} max={todayStr()} onChange={(e) => setTo(e.target.value)} />
          </div>
        </div>
        <div className="row mt">
          <button className="btn" onClick={generate} disabled={loading}>
            {loading ? '정리 중…' : '요약 만들기'}
          </button>
          {report && <button className="btn ghost" onClick={copy}>요약 복사</button>}
        </div>
      </div>

      {report && (
        <>
          <div className="dash-grid" style={{ marginBottom: 16 }}>
            <div className="card">
              <div className="muted">기록한 날</div>
              <div className="stat-big">{report.daysRecorded}</div>
            </div>
            <div className="card">
              <div className="muted">평균 기분</div>
              <div className="stat-big">{report.avgMood ?? '–'}</div>
            </div>
            <div className="card">
              <div className="muted">수시약 사용</div>
              <div className="stat-big">
                {Object.values(report.prnCounts).reduce((a, b) => a + b, 0)}
                <span style={{ fontSize: 15, color: 'var(--muted)' }}>회</span>
              </div>
            </div>
          </div>

          <div className="card">
            <h3>요약 텍스트</h3>
            <p className="sub">아래 내용을 그대로 복사할 수 있어요.</p>
            <textarea
              readOnly
              value={text}
              style={{ minHeight: 320, fontFamily: 'ui-monospace, monospace', fontSize: 13 }}
            />
          </div>
        </>
      )}
    </>
  );
}

function buildText(r) {
  const lines = [];
  lines.push(`■ 회복 다이어리 요약 (${r.from} ~ ${r.to})`);
  lines.push('');
  lines.push(`· 기록한 날: ${r.daysRecorded}일 / 평균 기분: ${r.avgMood ?? '기록 없음'} (1~5)`);

  // 증상 빈도 집계
  const tagCount = {};
  let sleepSum = 0, sleepN = 0, anxSum = 0, anxN = 0;
  for (const s of r.symptoms) {
    (s.tags || []).forEach((t) => (tagCount[t] = (tagCount[t] || 0) + 1));
    if (s.sleep_hours != null) { sleepSum += s.sleep_hours; sleepN++; }
    if (s.anxiety_level != null) { anxSum += s.anxiety_level; anxN++; }
  }
  if (sleepN) lines.push(`· 평균 수면: ${(sleepSum / sleepN).toFixed(1)}시간`);
  if (anxN) lines.push(`· 평균 불안: ${(anxSum / anxN).toFixed(1)} (1~5)`);

  const topTags = Object.entries(tagCount).sort((a, b) => b[1] - a[1]);
  if (topTags.length) {
    lines.push('');
    lines.push('■ 자주 보고된 증상');
    topTags.forEach(([t, c]) => lines.push(`  - ${t}: ${c}회`));
  }

  // PRN
  const prn = Object.entries(r.prnCounts);
  if (prn.length) {
    lines.push('');
    lines.push('■ 수시약(PRN) 사용');
    prn.forEach(([name, c]) => lines.push(`  - ${name}: ${c}회`));
  }

  // HADS
  if (r.hads.length) {
    lines.push('');
    lines.push('■ 자가점검(불안/우울)');
    r.hads.forEach((h) => lines.push(`  - ${h.date}: 불안 ${h.anxiety}, 우울 ${h.depression}`));
  }

  // 부작용/특이사항 메모
  const notes = r.symptoms.filter((s) => s.side_effects || s.note);
  if (notes.length) {
    lines.push('');
    lines.push('■ 특이사항 / 부작용 메모');
    notes.forEach((s) => {
      const parts = [s.side_effects, s.note].filter(Boolean).join(' / ');
      lines.push(`  - ${s.date}: ${parts}`);
    });
  }

  return lines.join('\n');
}
