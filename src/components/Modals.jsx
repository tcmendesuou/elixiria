import React, { useEffect, useRef, useState } from 'react';
import Button from './Button.jsx';
import { useGame } from '../game/GameContext.jsx';
import { LEVEL_UNLOCKS } from '../data/levels.js';
import { t } from '../i18n/index.js';
import { genderOf } from '../data/characters.js';

// Aviso de nível novo do mago
export function LevelUpModal() {
  const { level, state } = useGame();
  const prev = useRef(level);
  const [show, setShow] = useState(null);
  useEffect(() => {
    if (level > prev.current && state.onboarded) setShow(level);
    prev.current = level;
  }, [level, state.onboarded]);
  if (!show) return null;
  return (
    <div className="absolute inset-0 z-40 bg-[#0B0818dd] flex items-center px-6">
      <div className="w-full bg-painel border border-borda rounded-[22px] p-6 flex flex-col gap-3 text-center anim-pulo">
        <img src={`/assets/characters/aprendiz-${state.profile.character}/comemorando.webp`} onError={(e) => { if (!e.currentTarget.src.includes('aprendiz-1/')) e.currentTarget.src = '/assets/characters/aprendiz-1/comemorando.webp'; else e.currentTarget.style.display = 'none'; }} alt="" draggable={false} className="h-[150px] w-auto mx-auto -mt-2 object-contain" />
        <p className="text-sm font-semibold text-ouro">{t('levelup.tag')}</p>
        <p className="text-5xl font-bold">{show}</p>
        {LEVEL_UNLOCKS[show] && <p className="text-[15px]">{t('levelup.unlocks')} {LEVEL_UNLOCKS[show]}</p>}
        <Button onClick={() => setShow(null)}>{t('common.continue')}</Button>
      </div>
    </div>
  );
}

// Cartas do mentor nos marcos (mudar de reino, Modo Infinito)
export function LetterModal() {
  const { state, dispatch } = useGame();
  if (!state.letter) return null;
  const key = state.letter;
  return (
    <div className="absolute inset-0 z-40 bg-[#0B0818dd] flex items-center px-5">
      <div className="w-full bg-[#F3E6C4] text-[#3B2A12] rounded-[18px] p-6 flex flex-col gap-3.5 shadow-2xl">
        <p className="text-[13px] font-semibold tracking-wider text-[#8A6A2E]">{t('letter.tag')}</p>
        <h1 className="text-2xl font-bold">{t('letter.hello', { dear: t(`letter.dear.${genderOf(state.profile.character)}`) })}</h1>
        <p className="text-[17px] leading-relaxed">{t(`letter.${key}`)}</p>
        <p className="text-[17px] font-semibold">{t('letter.sign')}</p>
        <Button onClick={() => dispatch({ type: 'CLOSE_LETTER' })}>{t('common.continue')}</Button>
      </div>
    </div>
  );
}
