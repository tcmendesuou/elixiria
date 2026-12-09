import React, { useEffect, useState } from 'react';

// Mostra a arte em public/assets/<src>. Procura primeiro a versão .webp
// (mais leve) e depois a .png. Se nenhuma existir, desenha um quadro
// tracejado com o nome. Assim, é só colocar a imagem na pasta certa.
function candidates(src) {
  if (!src) return [];
  if (src.endsWith('.png')) return [src.replace(/\.png$/, '.webp'), src];
  return [src];
}

export default function Art({ src, label, className = '', style, rounded = 'rounded-2xl' }) {
  const list = candidates(src);
  const [idx, setIdx] = useState(0);
  useEffect(() => setIdx(0), [src]);
  if (idx < list.length) {
    return (
      <img
        src={`/assets/${list[idx]}`}
        alt={label || ''}
        draggable={false}
        onError={() => setIdx((i) => i + 1)}
        className={`object-contain ${className}`}
        style={style}
      />
    );
  }
  return (
    <div
      className={`flex items-center justify-center text-center bg-[#2B2452] border-[1.5px] border-dashed border-[#5B4FA0] text-[#B8AEE8] text-xs p-1 box-border ${rounded} ${className}`}
      style={style}
      aria-label={label}
    >
      {label}
    </div>
  );
}
