import React from 'react';

// Painel de pergaminho com a faixa roxa do título (mesmo visual do Pedido)
// header = parte fixa no topo (ex.: abas); height = altura fixa (o conteúdo rola por dentro, sem barra)
export default function ParchmentFrame({ title, onClose, children, scroll = false, header = null, height = null }) {
  return (
    <div className="absolute inset-0 z-30 flex flex-col justify-end">
      <button type="button" aria-label="Fechar" className="absolute inset-0 bg-[#0B0818cc]" onClick={onClose} />
      <div className="relative mx-2 flex flex-col items-center max-h-[94%] min-h-0" style={{ marginBottom: 'calc(var(--sab) + 8px)' }}>
        <div className="relative z-10 w-[86%] aspect-[527/174] -mb-[9%] shrink-0 pointer-events-none">
          <img src="/assets/ui/faixa-titulo.webp" alt="" draggable={false} className="absolute inset-0 w-full h-full" />
          <span className="absolute left-[14%] right-[11%] top-[50%] bottom-[16%] flex items-center justify-center text-center font-black text-[#FBE7B5] text-[19px] leading-tight drop-shadow-[0_2px_0_rgba(0,0,0,0.6)] truncate">
            {title}
          </span>
        </div>
        {/* O X fica fora da área que rola: sempre no canto, mesmo depois do scroll */}
        <div
          className={`relative w-full rounded-[22px] border-[3px] border-[#8B5A2B] pt-9 pb-3 px-3 flex flex-col gap-3 min-h-0 shadow-[inset_0_0_22px_rgba(120,70,20,0.35),0_8px_24px_rgba(0,0,0,0.5)] ${height ? '' : ''}`}
          style={{ background: 'linear-gradient(180deg,#F4DDA8 0%,#E6C084 100%)', ...(height ? { height } : {}) }}
        >
          <button type="button" onClick={onClose} aria-label="Fechar" className="absolute z-20 top-2 right-2 w-10 h-10">
            <img src="/assets/ui/botao-fechar.webp" alt="" draggable={false} className="w-full h-full" />
          </button>
          {header}
          <div className={`flex flex-col gap-3 min-h-0 ${scroll || height ? 'overflow-y-auto no-scrollbar flex-grow' : ''}`}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
