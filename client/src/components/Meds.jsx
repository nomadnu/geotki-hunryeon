import React, { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useToast } from '../ui.jsx';

export default function Meds() {
  const toast = useToast();
  const [meds, setMeds] = useState([]);
  const [logs, setLogs] = useState([]);
  const [form, setForm] = useState({ name: '', dosage: '', kind: 'regular', schedule: '' });
  const [showForm, setShowForm] = useState(false);

  const load = () => {
    api.get('/meds').then(setMeds);
    api.get('/meds/logs').then(setLogs);
  };
  useEffect(() => { load(); }, []);

  const addMed = async () => {
    if (!form.name.trim()) return;
    await api.post('/meds', form);
    setForm({ name: '', dosage: '', kind: 'regular', schedule: '' });
    setShowForm(false);
    toast('약을 추가했어요');
    load();
  };

  const removeMed = async (id) => {
    await api.del('/meds/' + id);
    load();
  };

  const logTake = async (med) => {
    let note = '';
    if (med.kind === 'prn') {
      note = window.prompt('복용 사유나 상황을 적어주세요 (선택)', '') || '';
    }
    await api.post(`/meds/${med.id}/logs`, { taken_at: new Date().toISOString(), note });
    toast(`${med.name} 복용 기록 완료 💊`);
    load();
  };

  const delLog = async (id) => {
    await api.del('/meds/logs/' + id);
    load();
  };

  const regular = meds.filter((m) => m.kind === 'regular');
  const prn = meds.filter((m) => m.kind === 'prn');

  const fmt = (iso) => {
    const d = new Date(iso);
    return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  return (
    <>
      <div className="card">
        <div className="row">
          <h2 style={{ margin: 0 }}>복용약</h2>
          <span className="spacer" />
          <button className="btn subtle sm" onClick={() => setShowForm((s) => !s)}>
            {showForm ? '닫기' : '+ 약 추가'}
          </button>
        </div>
        <p className="sub">정기약은 매일, 수시약(PRN)은 필요할 때 복용 기록을 남겨요.</p>

        {showForm && (
          <div style={{ borderTop: '1px solid var(--line)', paddingTop: 14 }}>
            <div className="grid2">
              <div>
                <label>약 이름</label>
                <input type="text" value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="예: 에스시탈로프람" />
              </div>
              <div>
                <label>용량</label>
                <input type="text" value={form.dosage}
                  onChange={(e) => setForm({ ...form, dosage: e.target.value })}
                  placeholder="예: 10mg 1정" />
              </div>
              <div>
                <label>구분</label>
                <select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}>
                  <option value="regular">정기약 (매일 정해진 시간)</option>
                  <option value="prn">수시약 (필요 시 복용)</option>
                </select>
              </div>
              <div>
                <label>복용 안내 {form.kind === 'prn' ? '(상황)' : '(시간)'}</label>
                <input type="text" value={form.schedule}
                  onChange={(e) => setForm({ ...form, schedule: e.target.value })}
                  placeholder={form.kind === 'prn' ? '예: 불안 심할 때' : '예: 아침·저녁'} />
              </div>
            </div>
            <div className="row mt">
              <button className="btn" onClick={addMed}>추가</button>
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <h3>정기약</h3>
        {regular.length === 0 && <div className="empty">등록된 정기약이 없어요.</div>}
        {regular.map((m) => (
          <MedRow key={m.id} m={m} onTake={logTake} onRemove={removeMed} />
        ))}
      </div>

      <div className="card">
        <h3>수시약 (PRN)</h3>
        {prn.length === 0 && <div className="empty">등록된 수시약이 없어요.</div>}
        {prn.map((m) => (
          <MedRow key={m.id} m={m} onTake={logTake} onRemove={removeMed} />
        ))}
      </div>

      <div className="card">
        <h3>최근 복용 기록</h3>
        {logs.length === 0 && <div className="empty">기록이 없어요.</div>}
        {logs.slice(0, 40).map((l) => (
          <div className="list-item" key={l.id}>
            <span className={'pill ' + l.kind}>{l.kind === 'prn' ? '수시' : '정기'}</span>
            <div style={{ flex: 1 }}>
              <div><b>{l.name}</b> <span className="muted">{l.dosage}</span></div>
              <div className="muted">{fmt(l.taken_at)}{l.note ? ` · ${l.note}` : ''}</div>
            </div>
            <button className="btn sm danger" onClick={() => delLog(l.id)}>삭제</button>
          </div>
        ))}
      </div>
    </>
  );
}

function MedRow({ m, onTake, onRemove }) {
  return (
    <div className="list-item">
      <div style={{ flex: 1 }}>
        <div><b>{m.name}</b> <span className="muted">{m.dosage}</span></div>
        {m.schedule && <div className="muted">{m.schedule}</div>}
      </div>
      <button className="btn sm" onClick={() => onTake(m)}>복용 기록</button>
      <button className="btn sm danger" onClick={() => onRemove(m.id)}>제거</button>
    </div>
  );
}
