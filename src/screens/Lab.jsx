import React, { useEffect, useMemo, useState } from 'react';
import Art from '../components/Art.jsx';
import { useGame, canProduce, jobDuration } from '../game/GameContext.jsx';
import { formatTime } from '../game/useNow.js';
import Button from '../components/Button.jsx';
import { ITEMS } from '../data/items.js';
import { ITEM, findFusion, findProcess, discoverableNow, ingredientsOf } from '../data/recipes.js';
import { STATIONS } from '../data/stations.js';
import { t, itemName } from '../i18n/index.js';

const ORACLE_GOLD = 200;
const FILTERS = ['all', 'base', 'silvestre', 'criado'];

function ItemCard({ item, count, onTap, selected }) {
  const qty = item.type === 'base' ? '∞' : count || 0;
  return (
    <button type="button" onClick={onTap} className="flex flex-col items-center gap-1 min-w-0">
      <div className={`relative w-full aspect-square rounded-[14px] ${selected ? 'ring-2 ring-ouro' : ''}`}>
        <Art src={`items/${item.id}.png`} label={itemName(item)} className="w-full h-full text-[10px]" rounded="rounded-[14px]" />
        <span className="absolute -top-1 -right-1 min-w-[22px] h-[22px] px-1 rounded-full bg-noite border border-borda text-[11px] font-semibold flex items-center justify-center">{qty}</span>
      </div>
      <span className="text-xs truncate w-full text-center">{itemName(item)}</span>
    </button>
  );
}

export default function Lab() {
  const { state, dispatch } = useGame();
  const [a, setA] = useState(null);
  const [b, setB] = useState(null);
  const [result, setResult] = useState(null); // { kind, id?, text }
  const [filter, setFilter] = useState('all');
  const [shake, setShake] = useState(false);

  const built = Object.entries(state.stations).filter(([, lvl]) => lvl > 0).map(([id]) => id);
  const realmItems = ITEMS.filter((it) => it.realm <= state.realm);
  const discovered = state.discovered;

  const list = useMemo(() => {
    return ITEMS.filter((it) => discovered.includes(it.id)).filter((it) => {
      if (filter === 'all') return true;
      if (filter === 'criado') return it.type === 'fusao' || it.type === 'processo';
      return it.type === filter;
    });
  }, [discovered, filter]);

  const finish = (found) => {
    if (!found) {
      const misses = state.labMisses + 1;
      dispatch({ type: 'LAB_MISS' });
      const reachable = discoverableNow(discovered, state.realm, built);
      const used = [a, b].filter(Boolean);
      const almost = misses % 3 === 0 && reachable.some((it) => used.includes(it.a) || used.includes(it.b));
      setResult({ kind: almost ? 'almost' : 'miss', text: almost ? t('lab.almost') : t('lab.nothing') });
      setShake(true);
      setTimeout(() => setShake(false), 320);
    } else if (ITEM[found].realm > state.realm) {
      setResult({ kind: 'locked', text: t('lab.lockedRealm') });
    } else if (discovered.includes(found)) {
      setResult({ kind: 'known', id: found, text: t('lab.known') });
    } else {
      dispatch({ type: 'DISCOVER', id: found });
      setResult({ kind: 'new', id: found, text: t('lab.new') });
      if (navigator.vibrate) navigator.vibrate(30);
    }
  };

  // Dois itens nos slots: mistura depois de 300 ms
  useEffect(() => {
    if (a && b) {
      const timer = setTimeout(() => finish(findFusion(a, b)), 300);
      return () => clearTimeout(timer);
    }
  }, [a, b]); // eslint-disable-line react-hooks/exhaustive-deps

  const tapItem = (id) => {
    if (a && b) { setA(id); setB(null); setResult(null); return; }
    if (!a) { setA(id); setResult(null); return; }
    setB(id);
  };

  const tapStation = (station) => {
    if (!a || b) return;
    finish(findProcess(a, station));
  };

  const clear = () => { setA(null); setB(null); setResult(null); };

  const oracle = () => {
    const options = discoverableNow(discovered, state.realm, built);
    if (!options.length) { setResult({ kind: 'info', text: t('lab.oracleNone') }); return; }
    if (state.hints > 0) dispatch({ type: 'USE_HINT' });
    else if (state.gold >= ORACLE_GOLD) dispatch({ type: 'SPEND_GOLD', amount: ORACLE_GOLD });
    else { setResult({ kind: 'info', text: `Oráculo: 1 dica grátis, ou ${ORACLE_GOLD} ouro` }); return; }
    const pick = options[Math.floor(Math.random() * options.length)];
    const text = pick.type === 'fusao'
      ? t('lab.oracleHint', { a: itemName(ITEM[pick.a]), b: itemName(ITEM[pick.b]) })
      : t('lab.oracleProcess', { a: itemName(ITEM[pick.a]), s: STATIONS[pick.via].pt });
    setResult({ kind: 'info', text });
  };

  const resultItem = result?.id ? ITEM[result.id] : null;

  return (
    <div className="flex flex-col flex-grow min-h-0">
      <div className="px-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t('lab.title')}</h1>
        <span className="text-sm text-texto2">{t('lab.count', { a: discovered.filter((id) => ITEM[id].realm <= state.realm).length, b: realmItems.length })}</span>
      </div>

      {/* Mesa de mistura */}
      <div className="flex items-center justify-center gap-2.5 pt-3 pb-1 px-4">
        <SlotBox id={a} onClear={() => setA(null)} />
        <span className="text-2xl text-texto2">+</span>
        <SlotBox id={b} onClear={() => setB(null)} />
        <span className="text-2xl text-texto2">=</span>
        <div className={`flex flex-col items-center gap-1 w-[92px] ${shake ? 'anim-tremer' : ''}`}>
          {resultItem ? (
            <div className={result.kind === 'new' ? 'anim-pulo' : ''}>
              <Art src={`items/${resultItem.id}.png`} label={itemName(resultItem)} className="w-[88px] h-[88px] border-[2.5px] border-ouro" rounded="rounded-full" />
            </div>
          ) : (
            <Art src="stations/caldeirao-pesquisa.png" label="Caldeirão de pesquisa" className="w-[88px] h-[88px]" rounded="rounded-full" />
          )}
        </div>
      </div>
      <p className={`text-center text-sm min-h-[20px] px-4 ${result?.kind === 'new' ? 'text-ouro font-semibold' : 'text-texto2'}`}>
        {result ? `${result.text}${resultItem ? ' ' + itemName(resultItem) : ''}` : t('lab.tapTwo')}
      </p>

      {resultItem && (result.kind === 'new' || result.kind === 'known') && <ProduceBar itemId={resultItem.id} />}

      {/* Estações e Oráculo */}
      <div className="flex items-center gap-2 px-4 py-1.5 flex-wrap">
        <span className="text-[13px] text-texto2">{t('lab.station')}</span>
        {['caldeirao', 'estufa', 'alambique'].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => tapStation(s)}
            disabled={!built.includes(s)}
            className="bg-painel border border-borda rounded-full px-2.5 py-1.5 text-[13px] disabled:opacity-40"
          >
            {STATIONS[s].pt}
          </button>
        ))}
        <button type="button" onClick={clear} className="text-[13px] text-texto2 underline">{t('lab.clear')}</button>
        <button type="button" onClick={oracle} className="ml-auto bg-ouro text-[#3A2600] rounded-full px-3 py-1.5 text-[13px] font-semibold">
          {t('lab.oracle')} {state.hints > 0 ? `(${state.hints})` : ''}
        </button>
      </div>

      {/* Estoque / Grimório */}
      <div className="mx-3 mt-1 mb-2 bg-painel border border-borda rounded-[20px] p-3 flex flex-col gap-2.5 flex-grow min-h-0">
        <div className="flex gap-1.5 text-[13px] font-semibold">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full px-3 py-1.5 ${filter === f ? 'bg-ouro text-[#3A2600]' : 'bg-fundo2'}`}
            >
              {t(`lab.filter.${f}`)}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-5 gap-2 overflow-y-auto pr-1 pt-1">
          {list.map((it) => (
            <ItemCard key={it.id} item={it} count={state.inventory[it.id]} selected={a === it.id || b === it.id} onTap={() => tapItem(it.id)} />
          ))}
        </div>
      </div>
    </div>
  );
}

function SlotBox({ id, onClear }) {
  const it = id ? ITEM[id] : null;
  return (
    <button type="button" onClick={onClear} className="w-[72px] h-[72px] rounded-[18px] border-2 border-dashed border-borda flex items-center justify-center overflow-hidden">
      {it ? <Art src={`items/${it.id}.png`} label={itemName(it)} className="w-full h-full text-[11px]" rounded="rounded-[16px]" /> : <span className="text-texto2 text-xs">vazio</span>}
    </button>
  );
}

const PREP = { caldeirao: 'no', estufa: 'na', alambique: 'no', forja: 'na' };

// Produzir direto do Lab: escolhe a quantidade e manda para a estação do item
function ProduceBar({ itemId }) {
  const { state, dispatch } = useGame();
  const it = ITEM[itemId];
  const [qty, setQty] = useState(1);
  const [sent, setSent] = useState(null);
  if (it.type !== 'fusao' && it.type !== 'processo') return null;
  const station = it.station;
  const st = STATIONS[station];
  const cfg = st.levels[state.stations[station]];
  if (!cfg) return <p className="mx-4 mb-1 text-center text-[13px] text-texto2">{t('lab.needStation', { s: st.pt })}</p>;
  const ings = ingredientsOf(itemId);
  const maxByIngredients = ings.length ? Math.min(...ings.map((g) => state.inventory[g] || 0)) : Infinity;
  const max = Math.max(1, Math.min(cfg.batch, maxByIngredients));
  const q = Math.min(qty, max);
  const reason = canProduce(state, station, itemId, q);
  const go = () => {
    dispatch({ type: 'PRODUCE', station, item: itemId, qty: q, now: Date.now() });
    setSent(q);
    setTimeout(() => setSent(null), 2500);
  };
  return (
    <div className="mx-3 mb-1 bg-painel border border-borda rounded-2xl px-3 py-2.5 flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <span className="text-[13px] text-texto2 flex-grow">{t('lab.produceIn', { p: PREP[station], s: st.pt })} · {formatTime(jobDuration(state, station, itemId, q) / 1000)}</span>
        <button type="button" onClick={() => setQty(Math.max(1, q - 1))} className="w-8 h-8 rounded-[10px] bg-fundo2">-</button>
        <b className="w-6 text-center">{q}</b>
        <button type="button" onClick={() => setQty(Math.min(max, q + 1))} className="w-8 h-8 rounded-[10px] bg-fundo2">+</button>
        <button type="button" onClick={() => setQty(max)} className="px-2 h-8 rounded-[10px] bg-fundo2 text-xs">{t('lab.max')}</button>
      </div>
      {ings.length > 0 && (
        <span className="text-xs text-texto2">{ings.map((g) => `${itemName(ITEM[g])}: ${state.inventory[g] || 0}/${q}`).join(' · ')}</span>
      )}
      {sent ? (
        <p className="text-center text-sm text-verde font-semibold">{t('lab.sent', { n: sent, i: itemName(it), p: PREP[station], s: st.pt })}</p>
      ) : (
        <Button kind="green" className="!min-h-[44px] !text-base" disabled={!!reason} onClick={go}>
          {reason === 'queues' ? t('lab.busy', { s: st.pt }) : reason === 'ingredients' ? t('station.missing') : t('lab.produce', { n: q, i: itemName(it) })}
        </Button>
      )}
    </div>
  );
}
