import React, { useEffect, useRef, useState } from 'react';
import Button from '../components/Button.jsx';
import Sheet from '../components/Sheet.jsx';
import { useGame, LIVES_MAX, LIFE_MS } from '../game/GameContext.jsx';
import useNow, { formatTime } from '../game/useNow.js';
import { sectorsOf } from '../data/forest.js';
import { ITEM } from '../data/recipes.js';
import { t, itemName } from '../i18n/index.js';

const REFILL_COST = 40;

// Contorno do número feito com sombras (o contorno de fonte deixava as letras 'emendadas')
export const OUTLINE = (c, w) => [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [0, 1], [-1, 0], [1, 0]].map(([x, y]) => `${x * w}px ${y * w}px 0 ${c}`).join(', ');

export function goalText(goal) {
  if (goal.type === 'collect') return t('forest.goalCollect', { n: goal.target });
  return goal.chest ? t('forest.goalBlocksChest', { n: goal.target }) : t('forest.goalBlocks', { n: goal.target });
}

// Pontos da trilha na arte do mapa (em % da imagem), do setor 1 (embaixo) para cima.
// 5 setores por pedaço de mapa, bem espaçados; o mapa se repete (espelhado) quantas vezes precisar para caber todos os setores.
const PATH_1 = [
  { x: 45, y: 91 },
  { x: 28, y: 77 },
  { x: 62, y: 57 },
  { x: 50, y: 39 },
  { x: 76, y: 24 },
];
// Trilha do mapa do reino 2 (Bosque das Ervas)
const PATH_2 = [
  { x: 45, y: 93 },
  { x: 58, y: 72 },
  { x: 54, y: 51 },
  { x: 45, y: 35 },
  { x: 62, y: 13 },
];
// Mapa de cada reino: arte, trilha e proporção (altura / largura). Reino sem mapa usa o do reino 1.
const MAPS = {
  1: { img: 'forest/mapa-1.webp', path: PATH_1, ratio: 784 / 504 },
  2: { img: 'forest/mapa-2.webp', path: PATH_2, ratio: 1920 / 1080 },
};

function SectorMarker({ s, stars, state: st, selected, onTap, refEl }) {
  return (
    <button
      ref={refEl}
      type="button"
      onClick={onTap}
      aria-label={t('forest.sector', { n: s.sector })}
      className={`absolute -translate-x-1/2 -translate-y-[62%] flex flex-col items-center ${selected ? 'scale-110' : ''} transition-transform`}
      style={{ left: `${s._x}%`, top: s._top }}
    >
      <span className={`relative block ${st === 'atual' ? 'w-[74px]' : 'w-[62px]'}`}>
        <img src={`/assets/forest/setor-${st}.webp`} alt="" draggable={false} className="w-full h-auto drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)]" />
        <span
          className={`absolute left-0 right-0 text-center font-black leading-none ${st === 'atual' ? 'top-[25%] text-[30px] text-[#4A1E5A]' : 'top-[16%] translate-x-[3px] text-[26px] text-white'}`}
          style={{ textShadow: st === 'atual' ? '0 2px 0 rgba(0,0,0,0.25)' : OUTLINE('#2A123A', 1.5) + ', 0 3px 0 rgba(0,0,0,0.35)' }}
        >
          {s.sector}
        </span>
      </span>
      {stars > 0 && <img src={`/assets/ui/estrelas-${stars}.webp`} alt={`${stars} estrelas`} draggable={false} className="w-[58px] h-auto -mt-2.5" />}
      {s.royal && stars === 0 && <img src="/assets/forest/bau.webp" alt={t('forest.chest')} draggable={false} className="absolute -right-6 -top-2 w-[38px] h-auto drop-shadow" />}
    </button>
  );
}

export default function Floresta({ onPlay }) {
  const { state, dispatch } = useGame();
  const now = useNow();
  const [pick, setPick] = useState(null); // setor escolhido no mapa
  const [noLives, setNoLives] = useState(false);
  const [mapW, setMapW] = useState(390);
  const currentRef = useRef(null);
  const mapRef = useRef(null);
  const sectors = sectorsOf(state.realm);
  const prog = state.forest[state.realm] || {};
  const current = sectors.find((s) => !prog[s.sector])?.sector || sectors.length + 1;
  const lives = state.lives.count;
  const nextLife = lives < LIVES_MAX ? (state.lives.lastTs + LIFE_MS - now) / 1000 : 0;
  const open = sectors.find((s) => s.sector === (pick || Math.min(current, sectors.length)));

  // Mapa: quantos pedaços de arte empilhados e onde fica cada setor
  const map = MAPS[state.realm] || MAPS[1];
  const PATH = map.path;
  const segH = mapW * map.ratio;
  const segments = Math.ceil(sectors.length / PATH.length);
  const placed = sectors.map((s, i) => {
    const seg = Math.floor(i / PATH.length);
    const p = PATH[i % PATH.length];
    const mirrored = seg % 2 === 1;
    return { ...s, _x: mirrored ? 100 - p.x : p.x, _top: (segments - 1 - seg) * segH + (p.y / 100) * segH };
  });

  // Largura do mapa (para posicionar os setores) e abrir já no setor atual
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return undefined;
    const ro = new ResizeObserver(() => setMapW(map.clientWidth));
    ro.observe(map);
    setMapW(map.clientWidth);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const map = mapRef.current;
    const node = currentRef.current;
    if (map && node) map.scrollTop = node.offsetTop - map.clientHeight * 0.55;
    else if (map) map.scrollTop = map.scrollHeight;
  }, [segH]);

  const play = (s) => {
    // Toda partida custa 1 vida, cobrada ao entrar
    if (lives <= 0) { setNoLives(true); return; }
    dispatch({ type: 'LOSE_LIFE', now: Date.now() });
    onPlay(s);
  };

  const forestName = t(`forest.name.${state.realm}`);
  return (
    <div className="relative flex flex-col flex-grow min-h-0">
      {/* Mapa da floresta (rola na vertical) */}
      <div ref={mapRef} className="relative flex-grow min-h-0 overflow-y-auto overflow-x-hidden">
        {/* Espaço em cima (título) e embaixo (setor 1 aparecer inteiro) */}
        <div className="relative" style={{ height: segH * segments, marginTop: 40, marginBottom: 36 }}>
          {Array.from({ length: segments }, (_, k) => {
            const seg = segments - 1 - k; // de cima para baixo
            return (
              <img
                key={k}
                src={`/assets/${map.img}`}
                alt=""
                draggable={false}
                className="absolute left-0 w-full pointer-events-none"
                style={{ top: k * segH, height: segH, transform: seg % 2 === 1 ? 'scaleX(-1)' : undefined }}
              />
            );
          })}
          {/* Emenda entre os pedaços do mapa, disfarçada com folhagem */}
          {Array.from({ length: segments - 1 }, (_, k) => (
            <div key={`e${k}`} className="absolute left-0 right-0 pointer-events-none" style={{ top: (k + 1) * segH - 34, height: 68 }}>
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#1F3A12cc] to-transparent" />
              <img src="/assets/forest/vegetacao.webp" alt="" draggable={false} className="absolute inset-x-0 top-1/2 -translate-y-1/2 w-full h-auto" />
            </div>
          ))}
          {placed.map((s) => {
            const stars = prog[s.sector] || 0;
            const st = s.sector === current ? 'atual' : s.sector < current ? 'feito' : 'trancado';
            return (
              <SectorMarker
                key={s.sector}
                s={s}
                stars={stars}
                state={st}
                selected={open?.sector === s.sector}
                refEl={s.sector === current ? currentRef : null}
                onTap={() => setPick(s.sector)}
              />
            );
          })}
        </div>
      </div>

      {/* Título da floresta e próxima vida, por cima do mapa */}
      <div className="absolute top-1 left-2 right-2 flex items-center justify-between gap-2 pointer-events-none">
        <div className="relative h-[44px] flex items-center justify-center px-5" style={{ minWidth: 190 }}>
          <img src="/assets/ui/placa-madeira.webp" alt="" draggable={false} className="absolute inset-0 w-full h-full" />
          <span className="relative text-[18px] font-bold text-[#FBE7B5] drop-shadow-[0_2px_0_rgba(0,0,0,0.6)] whitespace-nowrap">{forestName}</span>
        </div>
        <span className="rounded-full border-2 border-[#C98A3A] bg-gradient-to-b from-[#4A2A18] to-[#2E1A10] text-[#F7E4B8] text-[13px] font-bold px-3 py-1 shadow whitespace-nowrap">
          {lives < LIVES_MAX ? t('forest.nextLife', { t: formatTime(nextLife) }) : t('forest.livesFull')}
        </span>
      </div>

      {/* Painel do setor escolhido */}
      {open && (
        <div className="relative mx-2 mb-2 -mt-3 rounded-[22px] border-[3px] border-[#8B5A2B] bg-gradient-to-b from-[#4A2048] to-[#2E1430] px-3 pt-2 pb-3 flex flex-col gap-1.5 shadow-[0_-6px_18px_rgba(0,0,0,0.45)]">
          <div className="flex items-center gap-2">
            <div className="relative h-[38px] flex items-center justify-center px-5" style={{ minWidth: 120 }}>
              <img src="/assets/ui/placa-madeira.webp" alt="" draggable={false} className="absolute inset-0 w-full h-full" />
              <span className="relative text-[19px] font-black text-[#FBE7B5] drop-shadow-[0_2px_0_rgba(0,0,0,0.6)]">{t('forest.sector', { n: open.sector })}</span>
            </div>
            <span className="ml-auto text-[13px] font-semibold text-[#E9D8FF] bg-[#00000040] rounded-full px-3 py-1">{t('forest.moves', { n: open.moves })}</span>
          </div>
          <p className="text-[15px] font-bold text-white">
            {t('forest.goal')}: <span className="text-ouro">{goalText(open.goal)}</span>
          </p>
          <p className="text-[13px] text-[#E4DEFF] leading-snug">
            {t('forest.drops')}: {open.drops.map((d) => itemName(ITEM[d])).join(', ')}
          </p>
          {open.royal && <p className="text-[13px] text-ouro">{t('forest.royal')}</p>}
          <p className="text-[12px] text-[#C9B8F0]">{prog[open.sector] ? t('forest.replay') : open.page ? t('forest.pageHint') : ''}</p>
          {open.sector > current ? (
            <p className="text-center text-sm text-[#C9B8F0] py-2">{t('forest.lockedSector', { n: current })}</p>
          ) : (
            <button
              type="button"
              onClick={() => play(open)}
              className="mt-1 min-h-[52px] rounded-full border-2 border-[#A86A10] bg-gradient-to-b from-[#FFD45C] to-[#F2A81D] text-[#4A2A0E] text-[17px] font-black shadow-[0_4px_0_#9A5A08] active:translate-y-[2px] active:shadow-[0_2px_0_#9A5A08]"
            >
              {t('forest.play')}
            </button>
          )}
        </div>
      )}

      {noLives && (
        <Sheet title={t('forest.noLives')} subtitle={t('forest.nextLife', { t: formatTime(nextLife) })} onClose={() => setNoLives(false)}>
          <Button kind="magic" onClick={() => { dispatch({ type: 'GAIN_LIFE' }); setNoLives(false); }}>{t('forest.videoLife')}</Button>
          <Button disabled={state.crystals < REFILL_COST} onClick={() => { dispatch({ type: 'REFILL_LIVES', cost: REFILL_COST, now: Date.now() }); setNoLives(false); }}>
            {t('forest.refill', { n: REFILL_COST })}
          </Button>
          <span className="text-center text-xs text-texto2">{t('reward.adSoon')}</span>
        </Sheet>
      )}
    </div>
  );
}
