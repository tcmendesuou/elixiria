import React, { useState } from 'react';

// Mostra a arte em public/assets/<src>. Se o arquivo ainda não existir,
// desenha um quadro tracejado com o nome. Assim, é só colocar a imagem
// na pasta certa que ela aparece no jogo, sem mexer no código.
export default function Art({ src, label, className = '', style, rounded = 'rounded-2xl' }) {
  const [missing, setMissing] = useState(false);
  if (src && !missing) {
    return (
      <img
        src={`/assets/${src}`}
        alt={label || ''}
        draggable={false}
        onError={() => setMissing(true)}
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
