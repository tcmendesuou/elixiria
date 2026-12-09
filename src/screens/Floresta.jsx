import React, { useEffect, useRef, useState } from 'react';
import Art from '../components/Art.jsx';
import Button from '../components/Button.jsx';
import Sheet from '../components/Sheet.jsx';
import { useGame, LIVES_MAX, LIFE_MS } from '../game/GameContext.jsx';
import useNow, { formatTime } from '../game/useNow.js';
import { sectorsOf } from '../data/forest.js';
import { REALMS } from '../data/realms.js';
import { ITEM } from '../data/recipes.js';
import { t, itemName } from '../i18n/index.js';

const REFILL_COST = 40;

export function goalText(goal) {
  if (goal.type === 'collect') return t('forest.goalCollect', { n: goal.target });
  return goal.chest ? t('forest.goalBlocksChest', { n: goal.target }) : t('forest.goalBlocks', { n: goal.target });
}

export default function Floresta({ onPlay }) {
  const { state, dispatch } = useGame();
  const now = useNow();
  const [open, setOpen] = useState(null);
  const [noLives, setNoLives] = useState(false);
  const currentRef = useRef(null);
  const mapRef = useRef(null);
  const realm = REALMS.find((r) => r.id === state.realm);
  const sectors = sectorsOf(state.realm);
  const prog = state.forest[state.realm] || {};
  const current = sectors.find((s) => !prog[s.sector])?.sector || 16;
  const lives = state.lives.count;
  const nextLife = lives < LIVES_MAX ? (state.lives.lastTs + LIFE_MS - now) / 1000 : 0;

  // Abre o mapa já mostrando o setor atual
  useEffect(() => {
    const map = mapRef.current;
    const node = currentRef.current;
    if (map) map.scrollTop = node ? node.offsetTop - map.clientHeight / 2 : map.scrollHeight;
  }, []);

  const play = (s) => {
    const free = s.freeLife;
    if (!free && lives <= 0) { setNoLives(true); return; }
    setOpen(null);
    onPlay(s);
  };

  // Trilha em zigue-zague, de baixo (setor 1) para cima
  const xs = [50, 25, 50, 75];
  return (
    <div className="flex flex-col flex-grow px-3 min-h-0">
      <div className="px-1 flex items-baseline justify-between">
        <div className="flex flex-col">
          <h1 className="text-2xl font-bold leading-tight">{t('forest.title')}</h1>
          <span className="text-[13px] text-texto2">{realm.pt}</span>
        </div>
        <span className="text-[13px] text-texto2">{lives < LIVES_MAX ? t('forest.nextLife', { t: formatTime(nextLife) }) : t('forest.livesFull')}</span>
      </div>
      <div className="relative flex-grow mt-2.5 mb-3 min-h-0">
        <Art src={`forest/mapa-${state.realm}.png`} label="" className="absolute inset-0 w-full h-full opacity-50 !object-cover" rounded="rounded-[20px]" />
        <div ref={mapRef} className="absolute inset-0 overflow-y-auto rounded-[20px]">
        <div className="relative flex flex-col-reverse py-6 gap-3">
          {sectors.map((s, i) => {
            const stars = prog[s.sector] || 0;
            const done = stars > 0;
            const isCurrent = s.sector === current;
            const locked = s.sector > current;
            return (
              <div key={s.sector} ref={isCurrent ? currentRef : null} className="relative h-[62px]">
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => setOpen(s)}
                  className="absolute -translate-x-1/2 flex flex-col items-center"
                  style={{ left: `${xs[i % 4]}%` }}
                >
                  <span
                    className={`w-[54px] h-[54px] rounded-full flex items-center justify-center text-xl font-bold ${
                      done ? 'bg-verde text-[#04261A]' : isCurrent ? 'bg-ouro text-[#3A2600] ring-[5px] ring-[#FBBF2455]' : 'bg-[#2B2452] text-texto2'
                    }`}
                  >
                    {s.sector}
                  </span>
                  {done && <span className="text-[11px] text-ouro">{'★'.repeat(stars)}{'☆'.repeat(3 - stars)}</span>}
                  {s.royal && !done && <span className="text-[10px] bg-ouro2 text-white rounded px-1.5 mt-0.5">{t('forest.chest')}</span>}
                </button>
              </div>
            );
          })}
        </div>
        </div>
      </div>

      {open && (
        <Sheet title={t('forest.sector', { n: open.sector })} subtitle={t('forest.moves', { n: open.moves })} onClose={() => setOpen(null)}>
          <p className="text-[15px]">{t('forest.goal')}: {goalText(open.goal)}</p>
          <p className="text-[13px] text-texto2">
            {t('forest.drops')}: {open.drops.map((d) => itemName(ITEM[d])).join(', ')}
          </p>
          {open.royal && <p className="text-[13px] text-ouro">{t('forest.royal')}</p>}
          {prog[open.sector] ? (
            <p className="text-[13px] text-texto2">{t('forest.replay')}</p>
          ) : (
            open.page && <p className="text-[13px] text-texto2">{t('forest.pageHint')}</p>
          )}
          <Button onClick={() => play(open)}>
            {open.freeLife ? t('forest.playFree') : t('forest.play')}
          </Button>
        </Sheet>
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
