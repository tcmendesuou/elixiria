import React, { useState } from 'react';
import Art from '../components/Art.jsx';
import Button from '../components/Button.jsx';
import { useGame, travelStatus, canTravel } from '../game/GameContext.jsx';
import { REALMS } from '../data/realms.js';
import { ECONOMY } from '../data/economy.js';
import RoyalPanel, { RoyalBanner } from './RoyalPanel.jsx';
import { t } from '../i18n/index.js';

function Req({ ok, text }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${ok ? 'bg-verde text-[#04261A]' : 'bg-[#2B2452] text-texto2'}`}>{ok ? '✓' : ''}</span>
      <span className={ok ? '' : 'text-texto2'}>{text}</span>
    </div>
  );
}

export default function Reino() {
  const { state, dispatch } = useGame();
  const [royalOpen, setRoyalOpen] = useState(false);
  const current = REALMS.find((r) => r.id === state.realm);
  const next = REALMS.find((r) => r.id === state.realm + 1);
  const prosperityPct = Math.round(((state.prosperity?.[state.realm] || 0) / ECONOMY.prosperityGoal) * 100);
  const travel = travelStatus(state);

  return (
    <div className="relative flex flex-col flex-grow min-h-0">
      <div className="flex flex-col flex-grow px-3 min-h-0 overflow-y-auto pb-3 gap-2.5">
        <h1 className="px-1 text-2xl font-bold">{current.pt}</h1>
        <Art src={`scenes/reino-${state.realm}.png`} label="Arte da vila (muda com a prosperidade)" className="w-full h-[150px] shrink-0" rounded="rounded-[20px]" />

        <div className="bg-painel border border-borda rounded-[18px] px-3.5 py-3 flex flex-col gap-1.5">
          <div className="flex justify-between text-sm"><span className="font-semibold">{t('reino.prosperity')}</span><span className="text-texto2">{prosperityPct}%</span></div>
          <div className="h-2.5 rounded-full bg-fundo2"><div className="h-full rounded-full bg-verde" style={{ width: `${prosperityPct}%` }} /></div>
          <span className="text-xs text-texto2">{t('reino.prosperityHint')}</span>
        </div>

        {state.infinite ? (
          <div className="bg-painel border border-ouro2 rounded-[18px] px-3.5 py-3 text-sm">{t('reino.infinite')}</div>
        ) : (
          <RoyalBanner onOpen={() => setRoyalOpen(true)} />
        )}

        {travel.available && next && (
          <div className="bg-painel border border-borda rounded-[18px] px-3.5 py-3 flex flex-col gap-2">
            <span className="font-semibold">{t('reino.travelTitle', { r: next.pt })}</span>
            <Req ok={travel.discoveries.have >= travel.discoveries.need} text={t('reino.reqDiscoveries', { a: Math.min(travel.discoveries.have, travel.discoveries.need), b: travel.discoveries.need })} />
            <Req ok={travel.prosperity} text={t('reino.reqProsperity')} />
            <Req ok={travel.royal} text={t('reino.reqRoyal')} />
            <Button disabled={!canTravel(state)} onClick={() => dispatch({ type: 'TRAVEL', now: Date.now() })}>{t('reino.travel', { r: next.pt })}</Button>
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          {REALMS.map((r) => {
            const tag = r.id === state.realm ? ['bg-verde text-[#04261A]', t('reino.here')]
              : r.id < state.realm ? ['bg-[#2B2452] text-texto2', t('reino.done')]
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

        <button type="button" onClick={() => { if (confirm('Apagar todo o progresso?')) dispatch({ type: 'RESET' }); }} className="mt-2 text-xs text-texto2 underline self-center">
          {t('reino.reset')}
        </button>
      </div>
      {royalOpen && <RoyalPanel onClose={() => setRoyalOpen(false)} />}
    </div>
  );
}
