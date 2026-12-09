import React, { useState } from 'react';
import Sheet from '../components/Sheet.jsx';
import Art from '../components/Art.jsx';
import Button from '../components/Button.jsx';
import { useGame, canProduce, jobDuration } from '../game/GameContext.jsx';
import useNow, { formatTime } from '../game/useNow.js';
import { ITEMS } from '../data/items.js';
import { ITEM, ingredientsOf } from '../data/recipes.js';
import { STATIONS } from '../data/stations.js';
import { ECONOMY } from '../data/economy.js';
import { t, itemName } from '../i18n/index.js';

export default function StationPanel({ station, onClose }) {
  const { state, dispatch, level } = useGame();
  const now = useNow();
  const st = STATIONS[station];
  const lvl = state.stations[station];
  const cfg = st.levels[lvl];
  const nextCfg = st.levels[lvl + 1];
  const [batch, setBatch] = useState(1);

  // Ainda não construída
  if (!cfg) {
    const realmOk = state.realm >= st.unlock.realm;
    const levelOk = level >= st.unlock.mageLevel;
    const first = st.levels[1];
    return (
      <Sheet title={st.pt} subtitle={t('station.notBuilt')} onClose={onClose}>
        <Art src={`stations/${station}-1.png`} label={st.pt} className="w-32 h-32 self-center" rounded="rounded-[24px]" />
        {!realmOk && <p className="text-center text-texto2">{t('oficina.lockedRealm', { n: st.unlock.realm })}</p>}
        {realmOk && !levelOk && <p className="text-center text-texto2">{t('oficina.lockedLevel', { n: st.unlock.mageLevel })}</p>}
        {realmOk && levelOk && first && (
          <Button disabled={state.gold < first.cost} onClick={() => dispatch({ type: 'BUILD_STATION', station })}>
            {t('station.build', { cost: first.cost.toLocaleString('pt-BR') })}
          </Button>
        )}
      </Sheet>
    );
  }

  const recipes = ITEMS.filter((it) => it.station === station && state.discovered.includes(it.id));
  const jobs = state.jobs[station];
  const freeQueues = cfg.queues - jobs.length;

  return (
    <Sheet title={st.pt} subtitle={t('station.info', { lvl, q: cfg.queues, b: cfg.batch })} onClose={onClose}>
      {/* Produzindo */}
      <div className="flex flex-col gap-2">
        <span className="text-sm font-semibold text-ouro">{t('station.producing')}</span>
        {jobs.map((j, i) => {
          const left = (j.end - now) / 1000;
          const pct = Math.min(100, ((now - j.start) / (j.end - j.start)) * 100);
          const cost = Math.max(1, Math.ceil(left / 60 / ECONOMY.crystalsPerMinutes));
          return (
            <div key={i} className="flex items-center gap-2.5 bg-fundo2 rounded-[14px] p-2.5">
              <Art src={`items/${j.item}.png`} label={itemName(ITEM[j.item])} className="w-11 h-11 text-[10px]" rounded="rounded-xl" />
              <div className="flex flex-col gap-1.5 flex-grow">
                <span className="text-[15px] font-semibold">{j.qty} {itemName(ITEM[j.item])} · {formatTime(left)}</span>
                <div className="h-2 rounded bg-[#2B2452]"><div className="h-full rounded bg-verde" style={{ width: `${pct}%` }} /></div>
              </div>
              <button type="button" disabled={state.crystals < cost} onClick={() => dispatch({ type: 'ACCELERATE', station, index: i, cost, now: Date.now() })} className="bg-magia text-white rounded-xl px-2.5 py-2 text-[13px] font-semibold disabled:opacity-40">
                {t('station.speedup', { n: cost })}
              </button>
            </div>
          );
        })}
        {Array.from({ length: freeQueues }).map((_, i) => (
          <div key={`f${i}`} className="border-[1.5px] border-dashed border-borda rounded-[14px] p-3 text-center text-sm text-texto2">{t('station.freeQueue')}</div>
        ))}
        {nextCfg && <div className="text-center text-xs text-texto2">{t('station.moreQueues', { n: lvl + 1 })}</div>}
      </div>

      {/* Receitas */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-ouro">{t('station.recipes')}</span>
          <div className="flex items-center gap-2 text-[15px]">
            <span className="text-texto2">{t('station.batch')}</span>
            <button type="button" onClick={() => setBatch((b) => Math.max(1, b - 1))} className="w-8 h-8 rounded-[10px] bg-fundo2">-</button>
            <b className="w-4 text-center">{batch}</b>
            <button type="button" onClick={() => setBatch((b) => Math.min(cfg.batch, b + 1))} className="w-8 h-8 rounded-[10px] bg-fundo2">+</button>
          </div>
        </div>
        {recipes.length === 0 && <p className="text-sm text-texto2">{t('station.noRecipes')}</p>}
        {recipes.map((it) => {
          const reason = canProduce(state, station, it.id, batch);
          const ings = ingredientsOf(it.id);
          const recipeText = it.type === 'fusao' ? `${itemName(ITEM[it.a])} + ${itemName(ITEM[it.b])}` : `${itemName(ITEM[it.a])} → ${st.pt}`;
          return (
            <div key={it.id} className="flex items-center gap-2.5 bg-fundo2 rounded-[14px] px-2.5 py-2">
              <Art src={`items/${it.id}.png`} label={itemName(it)} className="w-11 h-11 text-[10px]" rounded="rounded-xl" />
              <div className="flex flex-col flex-grow min-w-0">
                <span className="text-base font-semibold">{itemName(it)} <span className="text-xs text-texto2">({state.inventory[it.id] || 0})</span></span>
                <span className="text-[13px] text-texto2 truncate">{recipeText} · {formatTime(jobDuration(state, station, it.id, batch) / 1000)}</span>
                {ings.length > 0 && (
                  <span className="text-xs text-texto2">
                    {ings.map((g) => `${itemName(ITEM[g])} ${state.inventory[g] || 0}/${batch}`).join(' · ')}
                  </span>
                )}
              </div>
              {reason === 'ingredients' ? (
                <span className="text-xs text-rosa w-20 text-right">{t('station.missing')}</span>
              ) : (
                <Button kind="green" className="!min-h-[40px] !text-[15px] !px-3.5" disabled={!!reason} onClick={() => dispatch({ type: 'PRODUCE', station, item: it.id, qty: batch, now: Date.now() })}>
                  {t('station.produce')}
                </Button>
              )}
            </div>
          );
        })}
      </div>

      {nextCfg && (
        <Button kind="ghost" className="!text-base" disabled={state.gold < nextCfg.cost || (nextCfg.mageLevel && level < nextCfg.mageLevel)} onClick={() => dispatch({ type: 'BUILD_STATION', station })}>
          {nextCfg.mageLevel && level < nextCfg.mageLevel
            ? t('station.upgradeLocked', { n: lvl + 1, m: nextCfg.mageLevel })
            : t('station.upgrade', { n: lvl + 1, cost: nextCfg.cost.toLocaleString('pt-BR') })}
        </Button>
      )}
    </Sheet>
  );
}
