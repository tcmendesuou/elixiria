import React from 'react';
import Art from '../components/Art.jsx';
import { useGame } from '../game/GameContext.jsx';
import { REALMS } from '../data/realms.js';
import { ECONOMY } from '../data/economy.js';
import { t } from '../i18n/index.js';

export default function Reino() {
  const { state, dispatch } = useGame();
  const current = REALMS.find((r) => r.id === state.realm);
  const prosperityPct = Math.round(((state.prosperity?.[state.realm] || 0) / ECONOMY.prosperityGoal) * 100);
  return (
    <div className="flex flex-col flex-grow px-3 min-h-0 overflow-y-auto pb-3">
      <h1 className="px-1 text-2xl font-bold">{current.pt}</h1>
      <Art src={`scenes/reino-${state.realm}.png`} label="Arte da vila (muda com a prosperidade)" className="w-full h-[170px] mt-2.5 shrink-0" rounded="rounded-[20px]" />

      <div className="mt-2.5 bg-painel border border-borda rounded-[18px] px-3.5 py-3 flex flex-col gap-1.5">
        <div className="flex justify-between text-sm"><span className="font-semibold">{t('reino.prosperity')}</span><span className="text-texto2">{prosperityPct}%</span></div>
        <div className="h-2.5 rounded-full bg-fundo2"><div className="h-full rounded-full bg-verde" style={{ width: `${prosperityPct}%` }} /></div>
      </div>

      <div className="mt-2.5 flex flex-col gap-1.5">
        {REALMS.map((r) => {
          const tag = r.id === state.realm ? ['bg-verde text-[#04261A]', t('reino.here')]
            : r.version === 'v1' ? ['bg-[#2B2452] text-texto2', t('reino.locked')]
            : ['bg-[#2B2452] text-texto2', t('reino.soon')];
          return (
            <div key={r.id} className={`flex items-center gap-2.5 bg-fundo2 rounded-[14px] px-2.5 py-2 ${r.id === state.realm ? '' : 'opacity-55'}`}>
              <Art src={`scenes/reino-${r.id}-icone.png`} label={String(r.id)} className="w-11 h-11" rounded="rounded-xl" />
              <span className="flex-grow font-semibold">{r.pt}</span>
              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tag[0]}`}>{tag[1]}</span>
            </div>
          );
        })}
      </div>

      <button type="button" onClick={() => { if (confirm('Apagar todo o progresso?')) dispatch({ type: 'RESET' }); }} className="mt-4 text-xs text-texto2 underline self-center">
        {t('reino.reset')}
      </button>
    </div>
  );
}
