import React, { useState } from 'react';
import Sheet from '../components/Sheet.jsx';
import Button from '../components/Button.jsx';
import { useGame, dailyAvailable, collectionStatus } from '../game/GameContext.jsx';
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

function Bar({ value, max }) {
  return (
    <div className="h-2 rounded bg-[#2B2452] overflow-hidden">
      <div className="h-full bg-verde" style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
    </div>
  );
}

function Daily() {
  const { state, dispatch } = useGame();
  const can = dailyAvailable(state);
  const next = state.daily.next;
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-texto2">{t('daily.text')}</p>
      <div className="grid grid-cols-4 gap-2">
        {DAILY_REWARDS.map((r, i) => {
          const done = i < next;
          const today = i === next;
          return (
            <div
              key={i}
              className={`rounded-2xl border p-2 flex flex-col items-center gap-1 text-center ${i === 6 ? 'col-span-2' : ''} ${
                today ? 'border-ouro bg-[#3A2A10]' : done ? 'border-borda opacity-50' : 'border-borda bg-fundo2'
              }`}
            >
              <span className="text-xs font-semibold text-texto2">{t('daily.day', { n: i + 1 })}</span>
              <span className="text-[13px] font-bold leading-tight">{rewardText(r)}</span>
              {done && <span className="text-xs text-verde font-semibold">✓</span>}
            </div>
          );
        })}
      </div>
      {can ? (
        <Button onClick={() => dispatch({ type: 'DAILY_CLAIM', now: Date.now() })}>{t('daily.claim')}</Button>
      ) : (
        <p className="text-center text-sm text-texto2">{t('daily.done')}</p>
      )}
    </div>
  );
}

function Missoes() {
  const { state, dispatch, level } = useGame();
  if (level < MISSIONS_FROM_LEVEL) return <p className="text-sm text-texto2 py-4 text-center">{t('missions.locked', { n: MISSIONS_FROM_LEVEL })}</p>;
  const list = state.missions.list;
  const allDone = list.length > 0 && list.every((m) => m.claimed);
  return (
    <div className="flex flex-col gap-2.5">
      <p className="text-sm text-texto2">{t('missions.text')}</p>
      {list.map((m, i) => {
        const cfg = MISSION_POOL.find((p) => p.id === m.id);
        const ready = m.progress >= m.target && !m.claimed;
        return (
          <div key={m.id} className="rounded-2xl bg-fundo2 border border-borda p-3 flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <span className="font-semibold flex-grow">{t(`missions.${m.type}`, { n: m.target })}</span>
              <span className="text-sm text-texto2">{m.progress}/{m.target}</span>
            </div>
            <Bar value={m.progress} max={m.target} />
            <div className="flex items-center gap-2">
              <span className="text-sm text-ouro flex-grow">{rewardText(cfg.reward)}</span>
              {m.claimed ? (
                <span className="text-sm text-verde font-semibold">{t('missions.claimed')}</span>
              ) : (
                <button
                  type="button"
                  disabled={!ready}
                  onClick={() => dispatch({ type: 'MISSION_CLAIM', index: i })}
                  className="px-4 py-1.5 rounded-xl bg-verde text-[#04261A] font-semibold disabled:opacity-40"
                >
                  {t('missions.claim')}
                </button>
              )}
            </div>
          </div>
        );
      })}
      <div className="rounded-2xl border border-ouro p-3 flex items-center gap-2">
        <div className="flex flex-col flex-grow">
          <span className="font-semibold">{t('missions.bonus')}</span>
          <span className="text-sm text-ouro">{rewardText(MISSIONS_BONUS)}</span>
        </div>
        {state.missions.bonus ? (
          <span className="text-sm text-verde font-semibold">{t('missions.claimed')}</span>
        ) : (
          <button
            type="button"
            disabled={!allDone}
            onClick={() => dispatch({ type: 'MISSIONS_BONUS_CLAIM' })}
            className="px-4 py-1.5 rounded-xl bg-ouro text-[#3A2600] font-semibold disabled:opacity-40"
          >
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
    <div className="flex flex-col gap-2.5">
      <p className="text-sm text-texto2">{t('collections.text')}</p>
      {COLLECTIONS.map((c) => {
        const locked = c.realm > state.realm;
        const st = collectionStatus(state, c);
        return (
          <div key={c.id} className={`rounded-2xl bg-fundo2 border border-borda p-3 flex flex-col gap-2 ${locked ? 'opacity-50' : ''}`}>
            <div className="flex items-center gap-2">
              <span className="font-semibold flex-grow">{c.pt}</span>
              <span className="text-sm text-texto2">{locked ? t('collections.lockedRealm', { n: c.realm }) : `${st.have}/${st.need}`}</span>
            </div>
            {!locked && (
              <>
                <Bar value={st.have} max={st.need} />
                {/* Itens da coleção: descobertos aparecem pelo nome, os outros como ??? */}
                <div className="flex flex-wrap gap-1">
                  {c.items.map((id) => (
                    <span key={id} className={`text-xs rounded-full px-2 py-0.5 ${state.discovered.includes(id) ? 'bg-[#2E2660] text-texto' : 'bg-[#1A1534] text-texto2'}`}>
                      {state.discovered.includes(id) ? itemName(ITEM[id]) : '???'}
                    </span>
                  ))}
                </div>
                {st.claimed ? (
                  <span className="text-sm text-verde font-semibold">{t('collections.claimed')}</span>
                ) : (
                  <button
                    type="button"
                    disabled={!st.done}
                    onClick={() => dispatch({ type: 'COLLECTION_CLAIM', id: c.id })}
                    className="self-start px-4 py-1.5 rounded-xl bg-magia text-white font-semibold disabled:opacity-40"
                  >
                    {t('collections.claim', { n: c.reward })}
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
  const [tab, setTab] = useState(startTab);
  return (
    <Sheet title={t('diario.title')} onClose={onClose}>
      <div className="flex gap-1.5 bg-fundo2 rounded-2xl p-1">
        {TABS.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`flex-1 py-2 rounded-xl text-sm font-semibold ${tab === id ? 'bg-ouro text-[#3A2600]' : 'text-texto2'}`}
          >
            {t(`diario.tab.${id}`)}
          </button>
        ))}
      </div>
      {tab === 'daily' && <Daily />}
      {tab === 'missions' && <Missoes />}
      {tab === 'collections' && <Colecoes />}
    </Sheet>
  );
}
