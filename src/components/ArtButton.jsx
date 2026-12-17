import React from 'react';

// Botão com a arte roxa ou dourada (public/assets/ui/botao-*.webp) e o texto por cima
export default function ArtButton({ kind = 'dourado', onClick, disabled, className = 'w-full', children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`relative mx-auto aspect-[477/109] active:scale-[0.97] transition-transform disabled:opacity-45 ${className}`}
    >
      <img src={`/assets/ui/botao-${kind}.webp`} alt="" draggable={false} className="absolute inset-0 w-full h-full" />
      <span className={`relative text-[17px] font-black ${kind === 'dourado' ? 'text-[#4A2A0E]' : 'text-white drop-shadow-[0_2px_0_rgba(0,0,0,0.5)]'}`}>{children}</span>
    </button>
  );
}
