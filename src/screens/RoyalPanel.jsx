import React from 'react';
import ParchmentFrame from '../components/ParchmentFrame.jsx';
import ArtButton from '../components/ArtButton.jsx';
import Art from '../components/Art.jsx';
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
    <button
      type="button"
      onClick={onOpen}
      className="relative w-full rounded-[18px] border-2 border-ouro bg-gradient-to-b from-[#5A2A60] to-[#3A1540] pl-2 pr-2.5 py-2 flex items-center gap-2.5 text-left shadow-[0_0_10px_rgba(251,191,36,0.25)]"
    >
      <Art src={`clients/${cfg.client}.png`} label={cfg.clientName} className="w-[60px] h-[56px] text-[9px] shrink-0" rounded="rounded-xl" />
      <div className="flex flex-col flex-grow min-w-0">
        <span className="text-[12px] font-bold text-ouro leading-tight">{cfg.clientName}</span>
        <span className="text-[16px] font-black text-white leading-tight">{t('royal.title')}</span>
        <span className="text-[12px] text-[#E4DEFF] truncate">{cfg.story} · {sub}</span>
      </div>
      <img src="/assets/ui/pagina-grimorio.webp" alt="" draggable={false} className="w-[42px] h-auto shrink-0" />
      {ready && <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-verde border-2 border-white" aria-label={t('order.ready')} />}
    </button>
  );
}

// Item de uma etapa (pergaminho)
function StepItem({ id, qty, have, done }) {
  const ok = done || have >= qty;
  return (
    <div className={`flex items-center gap-2 rounded-xl border px-2 py-1.5 ${ok ? 'border-[#2E8B57] bg-[#DDF3DF]' : 'border-[#C99A5E] bg-[#FFF3D6]'}`}>
      <Art src={`items/${id}.png`} label={itemName(ITEM[id])} className="w-9 h-9 text-[8px]" rounded="rounded-lg" />
      <div className="flex flex-col min-w-0">
        <span className="text-[13px] font-bold text-[#4A2A0E] truncate">{itemName(ITEM[id])}</span>
        <span className={`text-[12px] font-semibold ${ok ? 'text-[#1F6B3A]' : 'text-[#9A3A1A]'}`}>{done ? qty : Math.min(have, qty)}/{qty}</span>
      </div>
    </div>
  );
}

export default function RoyalPanel({ onClose }) {
  const { state, dispatch, level } = useGame();
  const now = useNow();
  const cfg = ROYAL[state.realm];
  const r = state.royal;
  if (!cfg) return null;
  const expired = r && now > r.deadline;
  const reward = t('royal.reward', { g: cfg.gold.toLocaleString('pt-BR'), c: cfg.crystals });

  // Cabeçalho: quem pede e a história
  const head = (
    <div className="flex items-center gap-3 pr-10">
      <Art src={`clients/${cfg.client}.png`} label={cfg.clientName} className="w-[64px] h-[64px] text-[9px] shrink-0" rounded="rounded-2xl" />
      <div className="flex flex-col min-w-0">
        <span className="text-[16px] font-black text-[#5A1E6A]">{cfg.clientName}</span>
        <span className="text-[13px] text-[#6B4220] leading-snug">{cfg.story}</span>
      </div>
    </div>
  );

  if (state.royalDone[state.realm]) {
    return (
      <ParchmentFrame title={t('royal.title')} onClose={onClose}>
        {head}
        <p className="text-center text-2xl font-black text-[#7A4A08]">{t('royal.doneTitle')}</p>
        <p className="text-center text-[15px] text-[#4A2A0E]">{t('royal.doneText', { g: cfg.gold.toLocaleString('pt-BR'), c: cfg.crystals })}</p>
        <ArtButton kind="dourado" onClick={onClose}>{t('common.continue')}</ArtButton>
      </ParchmentFrame>
    );
  }

  // Ainda não aceita: encomenda lacrada (o jogador só descobre o pedido ao abrir)
  if (!r) {
    return (
      <ParchmentFrame title={t('royal.title')} onClose={onClose}>
        {head}
        <div className="flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-[#B07A3C] bg-[#FFF3D6]/60 px-3 py-4">
          <img src="/assets/ui/pagina-grimorio.webp" alt="" draggable={false} className="w-[70px] h-auto" />
          <span className="text-[17px] font-black text-[#5A1E6A]">{t('royal.sealedTitle')}</span>
          <span className="text-[13px] text-center text-[#6B4220] leading-snug">{t('royal.sealedText', { n: cfg.steps.length, h: cfg.hours })}</span>
        </div>
        <p className="text-center text-[14px] font-bold text-[#7A4A08]">{reward}</p>
        {level >= cfg.mageLevel
          ? <ArtButton kind="dourado" onClick={() => dispatch({ type: 'ROYAL_START', now: Date.now() })}>{t('royal.open', { h: cfg.hours })}</ArtButton>
          : <p className="text-center text-[14px] text-[#6B4220]">{t('royal.lockedLevel', { n: cfg.mageLevel })}</p>}
      </ParchmentFrame>
    );
  }

  const items = cfg.steps[r.step];
  return (
    <ParchmentFrame title={t('royal.title')} onClose={onClose} scroll>
      {head}
      {cfg.steps.map((stepItems, i) => {
        const done = i < r.step;
        const current = i === r.step;
        return (
          <div key={i} className={`rounded-2xl border-2 px-3 py-2.5 flex flex-col gap-2 ${current ? 'border-ouro bg-[#FFF3D6]' : 'border-[#C99A5E] bg-[#F7E4B8]/70'}`}>
            <span className="text-[14px] font-bold text-[#4A2A0E]">{t('royal.step', { n: i + 1 })}{done ? ' · ✓' : ''}</span>
            {current || done ? (
              <div className="grid grid-cols-2 gap-1.5">
                {stepItems.map((it) => <StepItem key={it.id} id={it.id} qty={it.qty} have={state.inventory[it.id] || 0} done={done} />)}
              </div>
            ) : (
              <span className="text-[13px] text-[#8A6A3E]">{t('royal.hiddenStep')}</span>
            )}
          </div>
        );
      })}
      <p className="text-center text-[14px] font-bold text-[#7A4A08]">{reward}</p>
      {!expired ? (
        <>
          <p className="text-center text-[13px] text-[#6B4220]">{t('royal.timeLeft', { t: formatTime((r.deadline - now) / 1000) })}</p>
          <ArtButton kind="dourado" disabled={missingFor({ items }, state.inventory).length > 0} onClick={() => dispatch({ type: 'ROYAL_DELIVER', now: Date.now() })}>
            {t('royal.deliver', { n: r.step + 1 })}
          </ArtButton>
        </>
      ) : (
        <>
          <p className="text-center text-[14px] text-[#9A1A3A]">{t('royal.expiredText')}</p>
          <ArtButton kind="dourado" onClick={() => dispatch({ type: 'ROYAL_RESTART', now: Date.now() })}>{t('royal.restart')}</ArtButton>
        </>
      )}
    </ParchmentFrame>
  );
}
