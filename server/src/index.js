import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

import './db.js';
import gratitude from './routes/gratitude.js';
import meds from './routes/meds.js';
import hads from './routes/hads.js';
import symptoms from './routes/symptoms.js';
import routines from './routes/routines.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/gratitude', gratitude);
app.use('/api/meds', meds);
app.use('/api/hads', hads);
app.use('/api/symptoms', symptoms);
app.use('/api/routines', routines);

// 프로덕션: 빌드된 클라이언트 서빙
const clientDist = path.join(__dirname, '..', '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

app.listen(PORT, () => {
  console.log(`회복 다이어리 서버 실행 중: http://localhost:${PORT}`);
});
