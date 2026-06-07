import React, { createContext, useContext, useState, useCallback } from 'react';

// 간단한 토스트
const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }) {
  const [msg, setMsg] = useState(null);
  const show = useCallback((m) => {
    setMsg(m);
    setTimeout(() => setMsg(null), 2200);
  }, []);
  return (
    <ToastCtx.Provider value={show}>
      {children}
      {msg && <div className="toast">{msg}</div>}
    </ToastCtx.Provider>
  );
}

// 1~5 또는 0~3 등 점수 선택기
export function Scale({ value, onChange, labels }) {
  return (
    <div className="scale">
      {labels.map((label, i) => (
        <button
          key={i}
          type="button"
          className={value === i ? 'on' : ''}
          onClick={() => onChange(i)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

// 1~5 라벨 점수
export function Rating({ value, onChange }) {
  return (
    <div className="scale">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          className={value === n ? 'on' : ''}
          onClick={() => onChange(value === n ? null : n)}
        >
          {n}
        </button>
      ))}
    </div>
  );
}
