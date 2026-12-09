import React from 'react';
import Sheet from '../components/Sheet.jsx';
import Art from '../components/Art.jsx';
import Button from '../components/Button.jsx';
import { useGame } from '../game/GameContext.jsx';
import useNow, { formatTime } from '../game/useNow.js';
import { missingFor } from '../game/orders.js';
import { ROYAL } from '../data/royal.js';
import { ITEM } from '../data/recipes.js';
import { t, itemName } from '../i18n/index.js';

// Card da Encomenda Real (usado na Oficina e no Reino)
export function RoyalBanner({ onOpen }) {
  const { state, level } = useGame();
  const now = useNow();
  const cfg = ROYAL[state.realm];
  if (!cfg || state.royalDone[state.realm]) return null;
  const r = state.royal;
  let sub;
  if (!r) sub = level >= cfg.mageLevel ? t('royal.available') : t('royal.lockedLevel', { n: cfg.mageLevel });
  else if (now > r.deadline) sub = t('royal.expired');
  else sub = t('royal.progress', { s: r.step + 1, t: formatTime((r.deadline - now) / 1000) });
  const ready = r && now <= r.deadline && missingFor({ items: cfg.steps[r.step] }, state.inventory).length === 0;
  return (
    <button type="button" onClick={onOpen} className="w-full bg-painel border-[1.5px] border-ouro2 rounded-[18px] px-3.5 py-2.5 flex items-center gap-2.5 text-left">
      <Art src={`clients/${cfg.client}.png`} label={cfg.clientName} className="w-11 h-11 text-[9px] shrink-0" rounded="rounded-full" />
      <div className="flex flex-col flex-grow min-w-0">
        <span className="text-[15px] font-bold">{t('royal.title')}</span>
        <span className="text-[13px] text-texto2 truncate">{sub}</span>
      </div>
      {ready && <span className="w-3.5 h-3.5 rounded-full bg-verde shrink-0" aria-label={t('order.ready')} />}
    </button>
  );
}

export default function RoyalPanel({ onClose }) {
  const { state, dispatch, level } = useGame();
  const now = useNow();
  const cfg = ROYAL[state.realm];
  const r = state.royal;
  if (!cfg) return null;
  const expired = r && now > r.deadline;

  if (state.royalDone[state.realm]) {
    return (
      <Sheet title={t('royal.title')} subtitle={cfg.clientName} onClose={onClose}>
        <p className="text-center text-2xl font-bold text-ouro">{t('royal.doneTitle')}</p>
        <p className="text-center text-[15px]">{t('royal.doneText', { g: cfg.gold.toLocaleString('pt-BR'), c: cfg.crystals })}</p>
        <Button onClick={onClose}>{t('common.continue')}</Button>
      </Sheet>
    );
  }

  return (
    <Sheet title={t('royal.title')} subtitle={`${cfg.clientName} · ${cfg.story}`} onClose={onClose}>
      <div className="flex flex-col gap-2">
        {cfg.steps.map((items, i) => {
          const done = r && i < r.step;
          const current = r && i === r.step;
          return (
            <div key={i} className={`rounded-[14px] p-3 flex flex-col gap-1.5 ${current ? 'bg-fundo2 border border-ouro2' : 'bg-fundo2'} ${!current && !done ? 'opacity-60' : ''}`}>
              <span className="text-sm font-semibold">{t('royal.step', { n: i + 1 })}{done ? ' · ✓' : ''}</span>
              <div className="flex flex-wrap gap-1.5">
                {items.map((it) => {
                  const have = state.inventory[it.id] || 0;
                  return (
                    <span key={it.id} className={`rounded-full px-2.5 py-1 text-[13px] ${done || have >= it.qty ? 'bg-[#0f3b2e] text-[#A7F3D0]' : 'bg-[#3a1f3a] text-[#F9A8D4]'}`}>
                      {itemName(ITEM[it.id])} {done ? it.qty : Math.min(have, it.qty)}/{it.qty}
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <p className="text-sm text-texto2 text-center">
        {t('royal.reward', { g: cfg.gold.toLocaleString('pt-BR'), c: cfg.crystals })}
      </p>

      {!r && (
        level >= cfg.mageLevel
          ? <Button onClick={() => dispatch({ type: 'ROYAL_START', now: Date.now() })}>{t('royal.accept', { h: cfg.hours })}</Button>
          : <p className="text-center text-texto2">{t('royal.lockedLevel', { n: cfg.mageLevel })}</p>
      )}
      {r && !expired && (
        <>
          <p className="text-center text-sm">{t('royal.timeLeft', { t: formatTime((r.deadline - now) / 1000) })}</p>
          <Button kind="green" disabled={missingFor({ items: cfg.steps[r.step] }, state.inventory).length > 0} onClick={() => dispatch({ type: 'ROYAL_DELIVER', now: Date.now() })}>
            {t('royal.deliver', { n: r.step + 1 })}
          </Button>
        </>
      )}
      {r && expired && (
        <>
          <p className="text-center text-sm text-rosa">{t('royal.expiredText')}</p>
          <Button onClick={() => dispatch({ type: 'ROYAL_RESTART', now: Date.now() })}>{t('royal.restart')}</Button>
        </>
      )}
    </Sheet>
  );
}
