import React, { useState } from 'react';
import { ToastProvider } from './ui.jsx';
import Dashboard from './components/Dashboard.jsx';
import Gratitude from './components/Gratitude.jsx';
import Symptoms from './components/Symptoms.jsx';
import Meds from './components/Meds.jsx';
import Hads from './components/Hads.jsx';
import Routines from './components/Routines.jsx';
import Report from './components/Report.jsx';

const TABS = [
  { id: 'dash', label: '홈', C: Dashboard },
  { id: 'gratitude', label: '감사일기', C: Gratitude },
  { id: 'symptoms', label: '오늘 증상', C: Symptoms },
  { id: 'meds', label: '복용약', C: Meds },
  { id: 'routines', label: '회복 루틴', C: Routines },
  { id: 'hads', label: '자가점검', C: Hads },
  { id: 'report', label: '진료 요약', C: Report },
];

export default function App() {
  const [tab, setTab] = useState('dash');
  const Active = TABS.find((t) => t.id === tab).C;

  return (
    <ToastProvider>
      <div className="app">
        <header className="top">
          <h1>🌿 회복 다이어리</h1>
          <p>오늘의 나를 가만히 기록해요. 작은 기록이 회복의 길이 됩니다.</p>
        </header>
        <nav className="tabs">
          {TABS.map((t) => (
            <button
              key={t.id}
              className={tab === t.id ? 'active' : ''}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>
        <Active goto={setTab} />
      </div>
    </ToastProvider>
  );
}
