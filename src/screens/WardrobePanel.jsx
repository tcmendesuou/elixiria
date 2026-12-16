import React, { useState } from 'react';
import ParchmentFrame from '../components/ParchmentFrame.jsx';
import Art from '../components/Art.jsx';
import { useGame } from '../game/GameContext.jsx';
import { SLOTS, OUTFITS, bonusText, wardrobeBonus } from '../data/wardrobe.js';
import { t } from '../i18n/index.js';

// Uma peça do guarda-roupa
function OutfitCard({ o }) {
  const { state, dispatch, level } = useGame();
  const owned = state.wardrobe.owned.includes(o.id);
  const worn = state.wardrobe.equipped[o.slot] === o.id;
  const locked = level < o.mageLevel;
  const cost = o.price.crystals ? `${o.price.crystals} cristais` : `${(o.price.gold || 0).toLocaleString('pt-BR')} ouro`;
  const canPay = o.price.crystals ? state.crystals >= o.price.crystals : state.gold >= (o.price.gold || 0);
  return (
    <div className={`flex flex-col items-center gap-1 rounded-2xl border-2 p-2 ${worn ? 'border-[#2E8B57] bg-[#DDF3DF]' : 'border-[#C99A5E] bg-[#FFF3D6]'} ${locked ? 'opacity-60' : ''}`}>
      <Art src={`outfits/${o.id}.png`} label={o.pt} className="w-[64px] h-[64px] text-[9px]" rounded="rounded-xl" />
      <span className="text-[13px] font-bold text-[#4A2A0E] text-center leading-tight">{o.pt}</span>
      <span className="text-[11px] text-[#6B4220] text-center leading-tight min-h-[26px]">{bonusText(o.bonus)}</span>
      {locked ? (
        <span className="text-[12px] font-semibold text-[#8A6A3E]">🔒 {t('wardrobe.level', { n: o.mageLevel })}</span>
      ) : owned ? (
        <button
          type="button"
          onClick={() => dispatch({ type: 'EQUIP_OUTFIT', id: o.id, slot: o.slot, on: !worn })}
          className={`w-full rounded-xl py-1 text-[12px] font-bold border-2 ${worn ? 'border-[#2E8B57] bg-white text-[#1F6B3A]' : 'border-ouro bg-gradient-to-b from-[#FFE08A] to-[#F2A81D] text-[#4A1E5A]'}`}
        >
          {worn ? t('wardrobe.remove') : t('wardrobe.wear')}
        </button>
      ) : (
        <button
          type="button"
          disabled={!canPay}
          onClick={() => dispatch({ type: 'BUY_OUTFIT', id: o.id })}
          className="w-full rounded-xl py-1 text-[12px] font-bold border-2 border-[#1F6B3A] bg-gradient-to-b from-[#4ADE80] to-[#16A34A] text-[#04261A] disabled:opacity-50"
        >
          {cost}
        </button>
      )}
    </div>
  );
}

// Guarda-roupa: abas Normais / Especiais e as partes da roupa
export default function WardrobePanel({ onClose }) {
  const { state } = useGame();
  const [kind, setKind] = useState('normal'); // normal | special
  const [slot, setSlot] = useState(SLOTS[0].id);
  const list = OUTFITS.filter((o) => o.slot === slot && !!o.special === (kind === 'special')).sort((a, b) => a.mageLevel - b.mageLevel);
  const total = bonusText(wardrobeBonus(state));

  const header = (
    <div className="flex flex-col gap-2 mr-10 shrink-0">
      <div className="flex gap-1 p-1 rounded-full bg-[#5A3418] border border-[#3A2010] text-[14px] font-bold">
        {['normal', 'special'].map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setKind(k)}
            className={`flex-1 rounded-full py-1.5 ${kind === k ? 'bg-gradient-to-b from-[#FFD45C] to-[#F2A81D] text-[#4A2A0E]' : 'text-[#F7E4B8]'}`}
          >
            {k === 'normal' ? t('wardrobe.normal') : `✨ ${t('wardrobe.special')}`}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <ParchmentFrame title={t('wardrobe.title')} onClose={onClose} header={header} height="min(74vh, 640px)">
      {/* Partes da roupa */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-1 px-1 shrink-0">
        {SLOTS.map((s) => {
          const worn = !!state.wardrobe.equipped[s.id];
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setSlot(s.id)}
              className={`relative shrink-0 rounded-full px-3 py-1 text-[13px] font-bold border-2 ${slot === s.id ? 'border-[#5A1E6A] bg-[#5A1E6A] text-white' : 'border-[#C99A5E] bg-[#FFF3D6] text-[#4A2A0E]'}`}
            >
              {s.pt}
              {worn && <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-verde border border-white" />}
            </button>
          );
        })}
      </div>

      <p className="text-[12px] text-center text-[#6B4220] shrink-0">{total ? t('wardrobe.total', { b: total }) : t('wardrobe.none')}</p>

      {list.length ? (
        <div className="grid grid-cols-3 gap-2">
          {list.map((o) => <OutfitCard key={o.id} o={o} />)}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-[#B07A3C] bg-[#FFF3D6]/60 px-3 py-8">
          <span className="text-[34px]">🧵</span>
          <span className="text-[15px] font-bold text-[#5A1E6A] text-center">{t('wardrobe.soonTitle')}</span>
          <span className="text-[13px] text-[#6B4220] text-center">{t('wardrobe.soonText')}</span>
        </div>
      )}
    </ParchmentFrame>
  );
}
