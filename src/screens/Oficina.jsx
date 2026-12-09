import React from 'react';
import Art from '../components/Art.jsx';
import { useGame } from '../game/GameContext.jsx';
import { STATIONS } from '../data/stations.js';
import { t } from '../i18n/index.js';

function Station({ id, size = 96 }) {
  const { state, level } = useGame();
  const st = STATIONS[id];
  const lvl = state.stations[id] || 0;
  let status = '';
  if (lvl === 0) {
    if (state.realm < st.unlock.realm) status = t('oficina.lockedRealm', { n: st.unlock.realm });
    else if (level < st.unlock.mageLevel) status = t('oficina.lockedLevel', { n: st.unlock.mageLevel });
    else status = t('oficina.build');
  } else status = `Nível ${lvl}`;
  return (
    <button type="button" className={`flex flex-col items-center gap-1 ${lvl === 0 ? 'opacity-55' : ''}`}>
      <Art src={`stations/${id}-${Math.max(lvl, 1)}.png`} label={st.pt} style={{ width: size, height: size }} rounded="rounded-[20px]" />
      <span className="text-sm font-semibold">{st.pt}</span>
      <span className="text-xs text-texto2">{status}</span>
    </button>
  );
}

// Clientes de exemplo: os pedidos de verdade entram na Etapa 2
const SAMPLE_CLIENTS = [
  { id: 'merlin', order: '2 Lama' },
  { id: 'luna', order: '1 Vapor' },
];

export default function Oficina() {
  const { state } = useGame();
  return (
    <div className="relative flex flex-col flex-grow px-3.5 pt-1 min-h-0">
      <Art src="scenes/oficina-1.png" label="" className="absolute inset-0 w-full h-full opacity-35 !object-cover" rounded="rounded-none" />

      <div className="relative flex justify-between items-center">
        <button type="button" className="bg-magia text-white rounded-full px-3.5 py-2 text-sm font-semibold">{t('oficina.fever')}</button>
        <span className="text-sm text-texto2 truncate px-2">{state.profile.shopName}</span>
        <button type="button" className="bg-painel border border-borda rounded-full px-3.5 py-2 text-sm font-semibold">{t('oficina.orders')} ({SAMPLE_CLIENTS.length})</button>
      </div>

      <div className="relative flex justify-center mt-2">
        <Station id="caldeirao" size={140} />
      </div>
      <div className="relative flex justify-between mt-3">
        <Station id="estufa" />
        <Station id="alambique" />
        <Station id="forja" />
      </div>

      <p className="relative text-center text-xs text-texto2 mt-3">{t('oficina.soon')}</p>

      {/* Clientes chegando da esquerda para a direita */}
      <div className="relative flex justify-start gap-4 items-end mt-auto px-2 overflow-x-auto">
        {SAMPLE_CLIENTS.map((c) => (
          <div key={c.id} className="flex flex-col items-center gap-1.5 w-[100px] shrink-0">
            <div className="bg-white text-[#2A1E4A] rounded-xl px-2.5 py-1.5 text-[13px] font-semibold">{c.order}</div>
            <Art src={`clients/${c.id}.png`} label="Cliente" className="w-[88px] h-[104px]" rounded="rounded-t-[44px] rounded-b-[14px]" />
          </div>
        ))}
      </div>

      {/* Bancada com o mago e o mascote */}
      <div className="relative flex items-end gap-2.5 bg-[#5B3A1E] border-t-[6px] border-[#7A5230] rounded-t-[10px] -mx-3.5 px-4 pt-2 h-[92px] box-border">
        <Art src={`characters/aprendiz-${state.profile.character}.png`} label="Mago na bancada" className="w-[88px] h-[84px]" rounded="rounded-t-[40px]" />
        <Art src="mascot/dormindo.png" label="Mascote" className="w-[54px] h-[44px]" rounded="rounded-[20px]" />
        <span className="ml-auto mb-3.5 text-[13px] text-[#F3E6C4]">{t('oficina.counter')}</span>
      </div>
    </div>
  );
}
