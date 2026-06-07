import { Router } from 'express';
import db from '../db.js';

const router = Router();

const parse = (row) => row && { ...row, items: JSON.parse(row.items || '[]') };

// 목록 (최신순)
router.get('/', (req, res) => {
  const rows = db
    .prepare('SELECT * FROM gratitude ORDER BY date DESC LIMIT 365')
    .all();
  res.json(rows.map(parse));
});

// 특정 날짜
router.get('/:date', (req, res) => {
  const row = db.prepare('SELECT * FROM gratitude WHERE date = ?').get(req.params.date);
  res.json(parse(row) || null);
});

// 생성/수정 (날짜 기준 upsert)
router.put('/:date', (req, res) => {
  const { items = [], win = '', affirmation = '' } = req.body;
  db.prepare(
    `INSERT INTO gratitude (date, items, win, affirmation)
     VALUES (@date, @items, @win, @affirmation)
     ON CONFLICT(date) DO UPDATE SET
       items = @items, win = @win, affirmation = @affirmation`
  ).run({
    date: req.params.date,
    items: JSON.stringify(items),
    win,
    affirmation,
  });
  const row = db.prepare('SELECT * FROM gratitude WHERE date = ?').get(req.params.date);
  res.json(parse(row));
});

router.delete('/:date', (req, res) => {
  db.prepare('DELETE FROM gratitude WHERE date = ?').run(req.params.date);
  res.json({ ok: true });
});

export default router;
