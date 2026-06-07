import { Router } from 'express';
import db from '../db.js';

const router = Router();

router.get('/', (req, res) => {
  const routines = db
    .prepare('SELECT * FROM routines WHERE active = 1 ORDER BY category, name')
    .all();
  res.json(routines);
});

router.post('/', (req, res) => {
  const { name, category = 'etc', target_per_week = 7 } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: 'name required' });
  const info = db
    .prepare('INSERT INTO routines (name, category, target_per_week) VALUES (?, ?, ?)')
    .run(name.trim(), category, target_per_week);
  res.json(db.prepare('SELECT * FROM routines WHERE id = ?').get(info.lastInsertRowid));
});

router.put('/:id', (req, res) => {
  const { name, category = 'etc', target_per_week = 7 } = req.body;
  db.prepare(
    'UPDATE routines SET name = ?, category = ?, target_per_week = ? WHERE id = ?'
  ).run(name, category, target_per_week, req.params.id);
  res.json(db.prepare('SELECT * FROM routines WHERE id = ?').get(req.params.id));
});

router.delete('/:id', (req, res) => {
  db.prepare('UPDATE routines SET active = 0 WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// 특정 날짜의 루틴별 수행 여부
router.get('/logs/:date', (req, res) => {
  const rows = db.prepare('SELECT * FROM routine_logs WHERE date = ?').all(req.params.date);
  res.json(rows);
});

// 토글 (수행 기록 추가/삭제)
router.post('/:id/toggle', (req, res) => {
  const { date, duration_min = null, note = '' } = req.body;
  const existing = db
    .prepare('SELECT * FROM routine_logs WHERE routine_id = ? AND date = ?')
    .get(req.params.id, date);
  if (existing) {
    db.prepare('DELETE FROM routine_logs WHERE id = ?').run(existing.id);
    return res.json({ done: false });
  }
  db.prepare(
    'INSERT INTO routine_logs (routine_id, date, duration_min, note) VALUES (?, ?, ?, ?)'
  ).run(req.params.id, date, duration_min, note);
  res.json({ done: true });
});

// 최근 N일 수행 통계 (히트맵/스트릭용)
router.get('/stats', (req, res) => {
  const days = Math.min(Number(req.query.days) || 30, 365);
  const rows = db
    .prepare(
      `SELECT r.id, r.name, r.category, r.target_per_week,
              COUNT(l.id) AS done_count
       FROM routines r
       LEFT JOIN routine_logs l
         ON l.routine_id = r.id
        AND l.date >= date('now', ?)
       WHERE r.active = 1
       GROUP BY r.id
       ORDER BY r.category, r.name`
    )
    .all(`-${days} days`);

  // 날짜별 전체 수행 개수 (추이 그래프용)
  const byDate = db
    .prepare(
      `SELECT date, COUNT(*) AS count
       FROM routine_logs
       WHERE date >= date('now', ?)
       GROUP BY date ORDER BY date ASC`
    )
    .all(`-${days} days`);

  res.json({ days, routines: rows, byDate });
});

export default router;
