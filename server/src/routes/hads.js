import { Router } from 'express';
import db from '../db.js';
import { HADS_QUESTIONS, interpret } from '../hadsQuestions.js';

const router = Router();

const parse = (row) =>
  row && {
    ...row,
    answers: JSON.parse(row.answers || '{}'),
    anxiety_interp: interpret(row.anxiety),
    depression_interp: interpret(row.depression),
  };

// 문항 제공
router.get('/questions', (req, res) => {
  res.json(HADS_QUESTIONS);
});

// 기록 목록 (추이용, 오래된→최신)
router.get('/', (req, res) => {
  const rows = db.prepare('SELECT * FROM hads ORDER BY date ASC, id ASC LIMIT 365').all();
  res.json(rows.map(parse));
});

// 제출 — 서버에서 채점
router.post('/', (req, res) => {
  const { date = new Date().toISOString().slice(0, 10), answers = {}, note = '' } = req.body;
  let anxiety = 0;
  let depression = 0;
  for (const q of HADS_QUESTIONS) {
    const v = Number(answers[q.id]);
    if (Number.isNaN(v) || v < 0 || v > 3) {
      return res.status(400).json({ error: `문항 ${q.id} 응답이 필요합니다.` });
    }
    if (q.scale === 'anxiety') anxiety += v;
    else depression += v;
  }
  const info = db
    .prepare(
      'INSERT INTO hads (date, answers, anxiety, depression, note) VALUES (?, ?, ?, ?, ?)'
    )
    .run(date, JSON.stringify(answers), anxiety, depression, note);
  res.json(parse(db.prepare('SELECT * FROM hads WHERE id = ?').get(info.lastInsertRowid)));
});

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM hads WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

export default router;
