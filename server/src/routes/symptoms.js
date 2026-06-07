import { Router } from 'express';
import db from '../db.js';

const router = Router();

const parse = (row) => row && { ...row, tags: JSON.parse(row.tags || '[]') };

router.get('/', (req, res) => {
  const rows = db.prepare('SELECT * FROM symptoms ORDER BY date DESC LIMIT 365').all();
  res.json(rows.map(parse));
});

router.get('/:date', (req, res) => {
  const row = db.prepare('SELECT * FROM symptoms WHERE date = ?').get(req.params.date);
  res.json(parse(row) || null);
});

router.put('/:date', (req, res) => {
  const {
    mood = null,
    sleep_hours = null,
    sleep_quality = null,
    appetite = null,
    energy = null,
    anxiety_level = null,
    tags = [],
    note = '',
    side_effects = '',
  } = req.body;
  db.prepare(
    `INSERT INTO symptoms
       (date, mood, sleep_hours, sleep_quality, appetite, energy, anxiety_level, tags, note, side_effects)
     VALUES (@date, @mood, @sleep_hours, @sleep_quality, @appetite, @energy, @anxiety_level, @tags, @note, @side_effects)
     ON CONFLICT(date) DO UPDATE SET
       mood=@mood, sleep_hours=@sleep_hours, sleep_quality=@sleep_quality,
       appetite=@appetite, energy=@energy, anxiety_level=@anxiety_level,
       tags=@tags, note=@note, side_effects=@side_effects`
  ).run({
    date: req.params.date,
    mood,
    sleep_hours,
    sleep_quality,
    appetite,
    energy,
    anxiety_level,
    tags: JSON.stringify(tags),
    note,
    side_effects,
  });
  const row = db.prepare('SELECT * FROM symptoms WHERE date = ?').get(req.params.date);
  res.json(parse(row));
});

router.delete('/:date', (req, res) => {
  db.prepare('DELETE FROM symptoms WHERE date = ?').run(req.params.date);
  res.json({ ok: true });
});

// 진료 참고용 요약 (기간 내 증상/약/HADS 종합)
router.get('/report/:from/:to', (req, res) => {
  const { from, to } = req.params;
  const symptoms = db
    .prepare('SELECT * FROM symptoms WHERE date BETWEEN ? AND ? ORDER BY date ASC')
    .all(from, to)
    .map(parse);

  const hads = db
    .prepare('SELECT * FROM hads WHERE date BETWEEN ? AND ? ORDER BY date ASC')
    .all(from, to);

  const medLogs = db
    .prepare(
      `SELECT l.taken_at, l.note, m.name, m.dosage, m.kind
       FROM med_logs l JOIN medications m ON m.id = l.medication_id
       WHERE date(l.taken_at) BETWEEN ? AND ?
       ORDER BY l.taken_at ASC`
    )
    .all(from, to);

  // PRN(수시약) 사용 빈도 집계
  const prnCounts = {};
  for (const log of medLogs) {
    if (log.kind === 'prn') prnCounts[log.name] = (prnCounts[log.name] || 0) + 1;
  }

  const moods = symptoms.map((s) => s.mood).filter((m) => m != null);
  const avgMood = moods.length
    ? (moods.reduce((a, b) => a + b, 0) / moods.length).toFixed(1)
    : null;

  res.json({ from, to, symptoms, hads, medLogs, prnCounts, avgMood, daysRecorded: symptoms.length });
});

export default router;
