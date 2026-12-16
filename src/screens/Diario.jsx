import React, { useState } from 'react';
import ParchmentFrame from '../components/ParchmentFrame.jsx';
import ArtButton from '../components/ArtButton.jsx';
import Art from '../components/Art.jsx';
import { useGame, dailyAvailable, collectionStatus, journalBadges } from '../game/GameContext.jsx';
import { DAILY_REWARDS, MISSION_POOL, MISSIONS_FROM_LEVEL, MISSIONS_BONUS, COLLECTIONS } from '../data/retention.js';
import { ITEM } from '../data/recipes.js';
import { t, itemName } from '../i18n/index.js';

// Texto de um prêmio: "100 ouro + 1 dica"
export function rewardText(r) {
  const parts = [];
  if (r.gold) parts.push(t('reward.gold', { n: r.gold }));
  if (r.crystals) parts.push(t('reward.crystals', { n: r.crystals }));
  if (r.hints) parts.push(t('reward.hints', { n: r.hints }));
  return parts.join(' + ');
}

// Prêmio com ícones: moeda, cristais e dica
export function RewardIcons({ r, size = 18, className = '' }) {
  const parts = [];
  if (r.gold) parts.push(['gold', r.gold]);
  if (r.crystals) parts.push(['crystals', r.crystals]);
  if (r.hints) parts.push(['hints', r.hints]);
  return (
    <span className={`inline-flex items-center gap-1.5 flex-wrap justify-center ${className}`}>
      {parts.map(([k, n]) => (
        <span key={k} className="inline-flex items-center gap-0.5 font-black text-[#5A3418]">
          {k === 'gold' && <span className="rounded-full bg-gradient-to-b from-[#FFE27A] to-[#E9A21B] border border-[#A86A10]" style={{ width: size, height: size }} aria-hidden="true" />}
          {k === 'crystals' && <img src="/assets/ui/cristais.webp" alt="" className="object-contain" style={{ width: size + 4, height: size + 4 }} />}
          {k === 'hints' && <img src="/assets/ui/pagina-grimorio.webp" alt="" className="object-contain" style={{ width: size + 2, height: size + 2 }} />}
          <span style={{ fontSize: size * 0.8 }}>{n}</span>
          <span className="sr-only">{rewardText({ [k]: n })}</span>
        </span>
      ))}
    </span>
  );
}

function Bar({ value, max }) {
  return (
    <div className="h-2.5 rounded-full bg-[#5A3418]/30 border border-[#B07A3C] overflow-hidden">
      <div className="h-full rounded-full bg-gradient-to-r from-[#22C55E] to-[#4ADE80]" style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
    </div>
  );
}

const CARD = 'rounded-2xl border-2 border-[#B07A3C] bg-[#FBEBC4]';
const GREEN_BTN = 'px-4 py-1.5 rounded-full border-2 border-[#15803D] bg-gradient-to-b from-[#4ADE80] to-[#16A34A] text-[#04261A] font-black shadow-[0_2px_0_#0F5A2A] disabled:opacity-40 disabled:shadow-none';

function Daily() {
  const { state, dispatch } = useGame();
  const can = dailyAvailable(state);
  const next = state.daily.next;
  return (
    <div className="flex flex-col gap-3">
      <p className="text-[13px] text-[#6B4220] text-center leading-snug">{t('daily.text')}</p>
      <div className="grid grid-cols-4 gap-2">
        {DAILY_REWARDS.map((r, i) => {
          const done = i < next;
          const today = i === next;
          const big = i === 6;
          return (
            <div
              key={i}
              className={`relative rounded-2xl border-2 p-1.5 flex flex-col items-center gap-1 text-center ${big ? 'col-span-2' : ''} ${
                today ? 'border-ouro bg-[#FFF3D0] shadow-[0_0_12px_rgba(251,191,36,0.8)]' : done ? 'border-[#B07A3C] bg-[#E9D3A0] opacity-70' : 'border-[#B07A3C] bg-[#FBEBC4]'
              }`}
            >
              <span className={`text-[11px] font-black rounded-full px-2 ${today ? 'bg-gradient-to-b from-[#8B4FC4] to-[#5A2A8A] text-white' : 'text-[#8A6A2E]'}`}>{t('daily.day', { n: i + 1 })}</span>
              {big ? (
                <img src="/assets/forest/bau-peca.webp" alt="" className="h-[40px] w-auto drop-shadow" />
              ) : (
                <span className="h-[6px]" />
              )}
              <RewardIcons r={r} size={big ? 18 : 16} />
              {done && (
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="w-9 h-9 rounded-full bg-verde border-2 border-white text-[#04261A] font-black text-lg flex items-center justify-center shadow">✓</span>
                </span>
              )}
            </div>
          );
        })}
      </div>
      {can ? (
        <ArtButton kind="dourado" onClick={() => dispatch({ type: 'DAILY_CLAIM', now: Date.now() })}>{t('daily.claim')}</ArtButton>
      ) : (
        <p className="text-center text-[14px] font-semibold text-[#6B4220]">{t('daily.done')}</p>
      )}
    </div>
  );
}

function Missoes() {
  const { state, dispatch, level } = useGame();
  if (level < MISSIONS_FROM_LEVEL) return <p className="text-[14px] text-[#6B4220] py-6 text-center">{t('missions.locked', { n: MISSIONS_FROM_LEVEL })}</p>;
  const list = state.missions.list;
  const allDone = list.length > 0 && list.every((m) => m.claimed);
  return (
    <div className="flex flex-col gap-2">
      <p className="text-[13px] text-[#6B4220] text-center">{t('missions.text')}</p>
      {list.map((m, i) => {
        const cfg = MISSION_POOL.find((p) => p.id === m.id);
        const ready = m.progress >= m.target && !m.claimed;
        return (
          <div key={m.id} className={`${CARD} p-2.5 flex flex-col gap-1.5 ${m.claimed ? 'opacity-70' : ''}`}>
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#4A2A0E] flex-grow leading-tight">{t(`missions.${m.type}`, { n: m.target })}</span>
              <span className="text-[13px] font-black text-[#6B4220]">{m.progress}/{m.target}</span>
            </div>
            <Bar value={m.progress} max={m.target} />
            <div className="flex items-center gap-2">
              <RewardIcons r={cfg.reward} className="flex-grow !justify-start" />
              {m.claimed ? (
                <span className="text-[13px] font-black text-[#15803D]">✓ {t('missions.claimed')}</span>
              ) : (
                <button type="button" disabled={!ready} onClick={() => dispatch({ type: 'MISSION_CLAIM', index: i })} className={GREEN_BTN}>
                  {t('missions.claim')}
                </button>
              )}
            </div>
          </div>
        );
      })}
      <div className="rounded-2xl border-2 border-ouro bg-[#FFF3D0] p-2.5 flex items-center gap-2 shadow-[0_0_8px_rgba(251,191,36,0.5)]">
        <img src="/assets/forest/bau-peca.webp" alt="" className="w-10 h-auto" />
        <div className="flex flex-col flex-grow">
          <span className="font-bold text-[#4A2A0E] leading-tight">{t('missions.bonus')}</span>
          <RewardIcons r={MISSIONS_BONUS} className="!justify-start" />
        </div>
        {state.missions.bonus ? (
          <span className="text-[13px] font-black text-[#15803D]">✓ {t('missions.claimed')}</span>
        ) : (
          <button type="button" disabled={!allDone} onClick={() => dispatch({ type: 'MISSIONS_BONUS_CLAIM' })} className={GREEN_BTN}>
            {t('missions.claim')}
          </button>
        )}
      </div>
    </div>
  );
}

function Colecoes() {
  const { state, dispatch } = useGame();
  return (
    <div className="flex flex-col gap-2">
      <p className="text-[13px] text-[#6B4220] text-center">{t('collections.text')}</p>
      {COLLECTIONS.map((c) => {
        const locked = c.realm > state.realm;
        const st = collectionStatus(state, c);
        return (
          <div key={c.id} className={`${CARD} p-2.5 flex flex-col gap-1.5 ${locked ? 'opacity-55' : ''}`}>
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#4A2A0E] flex-grow">{c.pt}</span>
              <span className="text-[13px] font-black text-[#6B4220]">{locked ? t('collections.lockedRealm', { n: c.realm }) : `${st.have}/${st.need}`}</span>
            </div>
            {!locked && (
              <>
                <Bar value={st.have} max={st.need} />
                {/* Itens: descobertos com ícone, os outros como ? */}
                <div className="flex flex-wrap gap-1">
                  {c.items.map((id) => {
                    const known = state.discovered.includes(id);
                    return (
                      <span key={id} title={known ? itemName(ITEM[id]) : '???'} className={`w-8 h-8 rounded-lg border flex items-center justify-center ${known ? 'border-[#B07A3C] bg-[#FFF6DC]' : 'border-[#8B5A2B] bg-[#C99A5E]'}`}>
                        {known ? <Art src={`items/${id}.png`} label="" className="w-7 h-7" rounded="rounded" /> : <span className="text-[13px] font-black text-[#5A3418]">?</span>}
                      </span>
                    );
                  })}
                </div>
                {st.claimed ? (
                  <span className="text-[13px] font-black text-[#15803D]">✓ {t('collections.claimed')}</span>
                ) : (
                  <button type="button" disabled={!st.done} onClick={() => dispatch({ type: 'COLLECTION_CLAIM', id: c.id })} className={`${GREEN_BTN} self-start flex items-center gap-1`}>
                    {t('collections.claimShort')} <img src="/assets/ui/cristais.webp" alt="" className="w-5 h-5" /> {c.reward}
                  </button>
                )}
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}

const TABS = ['daily', 'missions', 'collections'];

// Diário do mago: presentes diários, missões e coleções
export default function Diario({ startTab = 'daily', onClose }) {
  const { state, level } = useGame();
  const badges = journalBadges(state, level);
  // Abre direto na aba que tem prêmio esperando
  const [tab, setTab] = useState(() => (badges[startTab] ? startTab : TABS.find((id) => badges[id]) || startTab));
  const tabs = (
    <div className="flex gap-1 p-1 rounded-full bg-[#5A3418] border border-[#3A2010] text-[14px] font-bold mr-10 shrink-0">
      {TABS.map((id) => (
        <button
          key={id}
          type="button"
          onClick={() => setTab(id)}
          className={`relative flex-1 rounded-full py-1.5 ${tab === id ? 'bg-gradient-to-b from-[#FFD45C] to-[#F2A81D] text-[#4A2A0E]' : 'text-[#F7E4B8]'}`}
        >
          {t(`diario.tab.${id}`)}
          {badges[id] > 0 && <span className="absolute -top-1 right-1 w-3.5 h-3.5 rounded-full bg-[#E11D48] border-2 border-[#F7E4B8]" />}
        </button>
      ))}
    </div>
  );
  return (
    <ParchmentFrame title={t('diario.title')} onClose={onClose} header={tabs} height="min(72vh, 620px)">
      {tab === 'daily' && <Daily />}
      {tab === 'missions' && <Missoes />}
      {tab === 'collections' && <Colecoes />}
    </ParchmentFrame>
  );
}
