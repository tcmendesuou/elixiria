import React, { useState } from 'react';
import { useGame } from '../game/GameContext.jsx';
import useNow from '../game/useNow.js';
import { FEVER } from '../data/retention.js';
import { t } from '../i18n/index.js';

// Oferta da Febre da Loja: aparece sozinha de vez em quando, fica 30 s e some.
// O vídeo ainda é simulado (o anúncio de verdade entra na etapa de monetização).
export default function FeverOffer() {
  const { state, dispatch } = useGame();
  const now = useNow(250);
  const [watching, setWatching] = useState(false);
  const offerUntil = state.fever.offerUntil;
  if (!watching && (!offerUntil || offerUntil <= now)) return null;

  const left = Math.max(0, offerUntil - now);
  const watch = () => {
    setWatching(true);
    setTimeout(() => {
      dispatch({ type: 'FEVER_START', now: Date.now() });
      setWatching(false);
    }, 2000);
  };

  if (watching) {
    return (
      <div className="absolute inset-0 z-40 bg-black flex flex-col items-center justify-center gap-3">
        <span className="text-lg font-semibold">{t('fever.watching')}</span>
        <span className="text-xs text-texto2 px-8 text-center">{t('fever.adSoon')}</span>
      </div>
    );
  }

  return (
    <div className="absolute left-3 right-3 z-20 anim-pulo" style={{ top: 'calc(var(--sat) + 74px)' }}>
      <div className="rounded-3xl bg-gradient-to-br from-[#FF8A3D] to-[#C2410C] border-2 border-ouro shadow-2xl p-4 flex flex-col gap-2.5">
        <div className="flex items-center gap-2">
          <h3 className="text-2xl font-bold text-white flex-grow drop-shadow">{t('fever.title')}</h3>
          <button
            type="button"
            aria-label={t('fever.skip')}
            onClick={() => dispatch({ type: 'FEVER_DISMISS', now: Date.now() })}
            className="w-8 h-8 rounded-full bg-[#00000040] text-white text-lg"
          >
            ×
          </button>
        </div>
        <p className="text-[15px] text-white leading-snug">{t('fever.text')}</p>
        <button type="button" onClick={watch} className="min-h-[48px] rounded-2xl bg-white text-[#C2410C] font-bold text-lg active:scale-[0.97]">
          {t('fever.watch')}
        </button>
        <div className="h-1.5 rounded bg-[#00000040] overflow-hidden">
          <div className="h-full bg-white" style={{ width: `${(left / FEVER.offerMs) * 100}%` }} />
        </div>
      </div>
    </div>
  );
}
