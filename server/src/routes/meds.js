import { Router } from 'express';
import db from '../db.js';

const router = Router();

// --- 약 정의 ---
router.get('/', (req, res) => {
  const meds = db
    .prepare('SELECT * FROM medications WHERE active = 1 ORDER BY kind, name')
    .all();
  res.json(meds);
});

router.post('/', (req, res) => {
  const { name, dosage = '', kind = 'regular', schedule = '' } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: 'name required' });
  const info = db
    .prepare('INSERT INTO medications (name, dosage, kind, schedule) VALUES (?, ?, ?, ?)')
    .run(name.trim(), dosage, kind, schedule);
  res.json(db.prepare('SELECT * FROM medications WHERE id = ?').get(info.lastInsertRowid));
});

router.put('/:id', (req, res) => {
  const { name, dosage = '', kind = 'regular', schedule = '' } = req.body;
  db.prepare(
    'UPDATE medications SET name = ?, dosage = ?, kind = ?, schedule = ? WHERE id = ?'
  ).run(name, dosage, kind, schedule, req.params.id);
  res.json(db.prepare('SELECT * FROM medications WHERE id = ?').get(req.params.id));
});

router.delete('/:id', (req, res) => {
  // 기록 보존을 위해 비활성화
  db.prepare('UPDATE medications SET active = 0 WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// --- 복용 기록 ---
router.post('/:id/logs', (req, res) => {
  const { taken_at = new Date().toISOString(), note = '' } = req.body;
  const info = db
    .prepare('INSERT INTO med_logs (medication_id, taken_at, note) VALUES (?, ?, ?)')
    .run(req.params.id, taken_at, note);
  res.json(db.prepare('SELECT * FROM med_logs WHERE id = ?').get(info.lastInsertRowid));
});

// 기간별 복용 기록 (약 이름 join)
router.get('/logs', (req, res) => {
  const { from, to } = req.query;
  const rows = db
    .prepare(
      `SELECT l.*, m.name, m.dosage, m.kind
       FROM med_logs l JOIN medications m ON m.id = l.medication_id
       WHERE (@from IS NULL OR l.taken_at >= @from)
         AND (@to IS NULL OR l.taken_at <= @to)
       ORDER BY l.taken_at DESC LIMIT 500`
    )
    .all({ from: from || null, to: to ? to + 'T23:59:59' : null });
  res.json(rows);
});

router.delete('/logs/:logId', (req, res) => {
  db.prepare('DELETE FROM med_logs WHERE id = ?').run(req.params.logId);
  res.json({ ok: true });
});

export default router;
