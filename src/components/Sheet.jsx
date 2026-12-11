import React from 'react';

// Painel que sobe de baixo, por cima da tela
export default function Sheet({ title, subtitle, onClose, children }) {
  return (
    <div className="absolute inset-0 z-30 flex flex-col">
      <button type="button" aria-label="Fechar" className="absolute inset-0 bg-[#0B0818cc]" onClick={onClose} />
      <div className="relative mt-auto max-h-[88%] bg-painel rounded-t-[26px] border-t border-borda px-4 pt-4 flex flex-col gap-3.5 overflow-y-auto" style={{ paddingBottom: 'calc(var(--sab) + 24px)' }}>
        <div className="flex items-center gap-2.5">
          <div className="flex flex-col flex-grow">
            <h2 className="text-2xl font-bold">{title}</h2>
            {subtitle && <span className="text-sm text-texto2">{subtitle}</span>}
          </div>
          <button type="button" onClick={onClose} aria-label="Fechar" className="w-10 h-10 rounded-xl bg-fundo2 text-xl">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}
