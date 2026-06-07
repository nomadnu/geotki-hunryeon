import Database from 'better-sqlite3';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, '..', 'data');
fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(path.join(dataDir, 'diary.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  -- 감사일기 / 긍정 습관
  CREATE TABLE IF NOT EXISTS gratitude (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,                 -- YYYY-MM-DD
    items TEXT NOT NULL DEFAULT '[]',   -- JSON 배열 (감사한 일들)
    win TEXT DEFAULT '',                -- 오늘의 작은 성취
    affirmation TEXT DEFAULT '',        -- 긍정 다짐
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(date)
  );

  -- 복용약 정의
  CREATE TABLE IF NOT EXISTS medications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    dosage TEXT DEFAULT '',             -- 예: "10mg 1정"
    kind TEXT NOT NULL DEFAULT 'regular', -- 'regular'(정기약) | 'prn'(수시약)
    schedule TEXT DEFAULT '',           -- 예: "아침/저녁" (정기약 안내용)
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  -- 복용 기록
  CREATE TABLE IF NOT EXISTS med_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    medication_id INTEGER NOT NULL,
    taken_at TEXT NOT NULL,             -- ISO datetime
    note TEXT DEFAULT '',               -- 수시약: 복용 사유/상황
    FOREIGN KEY (medication_id) REFERENCES medications(id) ON DELETE CASCADE
  );

  -- HADS 형식 자가점검
  CREATE TABLE IF NOT EXISTS hads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,                 -- YYYY-MM-DD
    answers TEXT NOT NULL,              -- JSON: { "A1":0, "D1":2, ... }
    anxiety INTEGER NOT NULL,
    depression INTEGER NOT NULL,
    note TEXT DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  -- 오늘 증상 기록 (진료 참고용)
  CREATE TABLE IF NOT EXISTS symptoms (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,                 -- YYYY-MM-DD
    mood INTEGER,                       -- 1~5
    sleep_hours REAL,
    sleep_quality INTEGER,              -- 1~5
    appetite INTEGER,                   -- 1~5
    energy INTEGER,                     -- 1~5
    anxiety_level INTEGER,              -- 1~5
    tags TEXT NOT NULL DEFAULT '[]',    -- JSON 배열 (증상 태그)
    note TEXT DEFAULT '',               -- 자유 메모
    side_effects TEXT DEFAULT '',       -- 약 부작용 메모
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(date)
  );

  -- 회복 루틴 정의
  CREATE TABLE IF NOT EXISTS routines (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'etc', -- exercise | meditation | sleep | social | sunlight | etc
    target_per_week INTEGER DEFAULT 7,
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  -- 루틴 수행 기록
  CREATE TABLE IF NOT EXISTS routine_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    routine_id INTEGER NOT NULL,
    date TEXT NOT NULL,                 -- YYYY-MM-DD
    duration_min INTEGER,
    note TEXT DEFAULT '',
    FOREIGN KEY (routine_id) REFERENCES routines(id) ON DELETE CASCADE,
    UNIQUE(routine_id, date)
  );
`);

// 처음 실행 시 기본 루틴 시드
const routineCount = db.prepare('SELECT COUNT(*) AS c FROM routines').get().c;
if (routineCount === 0) {
  const seed = db.prepare(
    'INSERT INTO routines (name, category, target_per_week) VALUES (?, ?, ?)'
  );
  const defaults = [
    ['30분 걷기', 'exercise', 5],
    ['명상 / 호흡 10분', 'meditation', 7],
    ['햇볕 쬐기', 'sunlight', 7],
    ['규칙적인 기상', 'sleep', 7],
    ['누군가와 대화하기', 'social', 4],
  ];
  const tx = db.transaction(() => defaults.forEach((d) => seed.run(...d)));
  tx();
}

export default db;
