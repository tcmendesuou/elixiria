import React from 'react';
import { useGame } from '../game/GameContext.jsx';

function Chip({ color, icon, value, label }) {
  return (
    <div className="flex items-center gap-1 bg-painel border border-borda rounded-full py-1 pl-1 pr-2" title={label}>
      {icon
        ? <img src={`/assets/${icon}`} alt="" aria-hidden="true" className="w-5 h-5 object-contain" />
        : <span className="w-4 h-4 rounded-full inline-block" style={{ background: color }} aria-hidden="true" />}
      <span className="text-sm font-semibold">{value}</span>
      <span className="sr-only">{label}</span>
    </div>
  );
}

export default function Hud({ onMenu }) {
  const { state, level } = useGame();
  return (
    <div className="flex items-center gap-1.5 px-2.5 pb-2 relative z-10" style={{ paddingTop: 'calc(var(--sat) + 12px)' }}>
      <div className="w-11 h-11 relative flex items-center justify-center font-bold text-white text-[17px] shrink-0" title="Nível do mago">
        <img src="/assets/ui/moldura-nivel.webp" alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-contain" />
        <span className="relative" style={{ textShadow: '0 0 2px #3A1458, 1px 1px 0 #3A1458, -1px -1px 0 #3A1458, 1px -1px 0 #3A1458, -1px 1px 0 #3A1458' }}>{level}</span>
      </div>
      <Chip icon="ui/moeda.webp" value={state.gold.toLocaleString('pt-BR')} label="Ouro" />
      <Chip icon="ui/cristais.webp" value={state.crystals} label="Cristais" />
      <Chip icon="ui/vida.webp" value={`${state.lives.count}/5`} label="Vidas" />
      <div className="flex-grow" />
      <button type="button" onClick={onMenu} aria-label="Configurações" className="w-10 h-10 rounded-xl bg-painel border border-borda text-lg">≡</button>
    </div>
  );
}
