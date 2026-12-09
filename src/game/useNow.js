import { useEffect, useState } from 'react';

// Relógio que atualiza a tela a cada segundo (para barras de tempo)
export default function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

export function formatTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  if (sec < 60) return `0:${String(sec).padStart(2, '0')}`;
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
}
