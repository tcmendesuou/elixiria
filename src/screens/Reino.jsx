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
      <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${ok ? 'bg-verde text-[#04261A]' : 'bg-[#14081A] border border-[#5A2A6A]'}`}>{ok ? '✓' : ''}</span>
      <span className={ok ? 'text-white' : 'text-[#C9B8F0]'}>{text}</span>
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

  // Estágio da vila pela prosperidade (o mesmo da Oficina)
  const pros = prosperityPct / 100;
  const stage = pros >= 0.67 ? 3 : pros >= 0.34 ? 2 : 1;
  const panel = 'rounded-[18px] border-2 border-[#7A3A7A] bg-gradient-to-b from-[#4A2048] to-[#2E1430]';

  return (
    <div className="relative flex flex-col flex-grow min-h-0">
      <div className="flex flex-col flex-grow px-3 min-h-0 overflow-y-auto pb-3 gap-2.5">
        {/* Vila do reino */}
        <div className="relative shrink-0">
          <Art src={`scenes/reino-${state.realm}.png`} label={current.pt} className="w-full h-auto aspect-[795/460]" rounded="rounded-[20px]" />
          <div className="absolute top-2 left-1/2 -translate-x-1/2 h-[42px] flex items-center justify-center px-6" style={{ minWidth: 200 }}>
            <img src="/assets/ui/placa-madeira.webp" alt="" draggable={false} className="absolute inset-0 w-full h-full" />
            <span className="relative text-[18px] font-bold text-[#FBE7B5] drop-shadow-[0_2px_0_rgba(0,0,0,0.6)] whitespace-nowrap">{current.pt}</span>
          </div>
        </div>

        {/* Estágios da vila */}
        <div className="grid grid-cols-3 gap-2">
          {[1, 2, 3].map((n) => (
            <div key={n} className={`relative transition ${n === stage ? 'scale-105' : n < stage ? 'opacity-80' : 'opacity-40 grayscale'}`}>
              <Art src={`scenes/vila-${state.realm}-nivel-${n}.png`} label={t('reino.stage', { n })} className="w-full h-auto aspect-[235/220]" rounded="rounded-xl" />
              {n === stage && <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 rounded-full bg-verde text-[#04261A] text-[10px] font-bold px-2 py-0.5 whitespace-nowrap">{t('reino.here')}</span>}
            </div>
          ))}
        </div>

        {/* Prosperidade */}
        <div className={`${panel} px-3 py-2.5 flex items-center gap-3`}>
          <img src="/assets/ui/icone-prosperidade.webp" alt="" draggable={false} className="w-[54px] h-auto shrink-0" />
          <div className="flex flex-col gap-1.5 flex-grow min-w-0">
            <div className="flex justify-between items-baseline">
              <span className="text-[17px] font-bold text-white">{t('reino.prosperity')}</span>
              <span className="text-[15px] font-bold text-[#E9D8FF]">{prosperityPct}%</span>
            </div>
            <div className="h-3 rounded-full bg-[#14081A] border border-[#5A2A6A] overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-[#22C55E] to-[#4ADE80]" style={{ width: `${prosperityPct}%` }} />
            </div>
            <span className="text-[12px] text-[#C9B8F0] leading-snug">{t('reino.prosperityHint')}</span>
          </div>
        </div>

        {state.infinite ? (
          <div className={`${panel} border-ouro px-3.5 py-3 text-sm text-white`}>{t('reino.infinite')}</div>
        ) : (
          <RoyalBanner onOpen={() => setRoyalOpen(true)} />
        )}

        {travel.available && next && (
          <div className={`${panel} px-3.5 py-3 flex flex-col gap-2`}>
            <span className="font-bold text-white">{t('reino.travelTitle', { r: next.pt })}</span>
            <Req ok={travel.discoveries.have >= travel.discoveries.need} text={t('reino.reqDiscoveries', { a: Math.min(travel.discoveries.have, travel.discoveries.need), b: travel.discoveries.need })} />
            <Req ok={travel.prosperity} text={t('reino.reqProsperity')} />
            <Req ok={travel.royal} text={t('reino.reqRoyal')} />
            <Button disabled={!canTravel(state)} onClick={() => dispatch({ type: 'TRAVEL', now: Date.now() })}>{t('reino.travel', { r: next.pt })}</Button>
          </div>
        )}

        {/* Reinos */}
        <div className="flex flex-col gap-1.5">
          {[...REALMS.filter((r) => r.version === 'v1'), { id: 'mais', pt: t('reino.more') }].map((r, idx) => {
            const here = r.id === state.realm;
            const done = typeof r.id === 'number' && r.id < state.realm;
            const icon = r.id === 'mais' ? 'scenes/reino-4-icone.png' : `scenes/reino-${r.id}-icone.png`;
            const tag = here ? t('reino.here') : done ? t('reino.done') : r.id === 'mais' ? t('reino.soon') : t('reino.locked');
            return (
              <div
                key={r.id}
                className={`flex items-center gap-2.5 rounded-2xl border-2 px-2 py-1.5 ${here ? 'border-ouro bg-gradient-to-b from-[#5A2A60] to-[#3A1540] shadow-[0_0_10px_rgba(251,191,36,0.35)]' : 'border-[#5A2A6A] bg-gradient-to-b from-[#3E1A44] to-[#2A1236]'}`}
              >
                <span className="w-8 h-8 shrink-0 rounded-full bg-gradient-to-b from-[#8B4FC4] to-[#5A2A8A] border-2 border-[#C9A0F0] text-white font-black flex items-center justify-center">{idx + 1}</span>
                <Art src={icon} label="" className="w-[50px] h-[38px] shrink-0 border-2 border-[#D69A3A] !object-cover" rounded="rounded-xl" />
                <span className="flex-grow text-[15px] font-bold text-white leading-tight min-w-0">{r.pt}</span>
                {here ? (
                  <span className="rounded-full bg-gradient-to-b from-[#34D399] to-[#16A34A] text-[#04261A] text-xs font-bold px-3 py-1.5 whitespace-nowrap">{tag}</span>
                ) : (
                  <span className="flex items-center gap-1 rounded-full bg-[#00000040] border border-[#6A3A7A] text-[#E9D8FF] text-xs font-semibold px-2.5 py-1.5 whitespace-nowrap">
                    {!done && (
                      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="#C9A0F0" aria-hidden="true">
                        <path d="M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h1Zm2 0h6V7a3 3 0 0 0-6 0v3Z" />
                      </svg>
                    )}
                    {tag}
                  </span>
                )}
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
