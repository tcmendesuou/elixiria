import React, { useEffect, useMemo, useState } from 'react';
import Art from '../components/Art.jsx';
import { useGame, canProduce, jobDuration } from '../game/GameContext.jsx';
import { formatTime } from '../game/useNow.js';
import Button from '../components/Button.jsx';
import { ITEMS } from '../data/items.js';
import { ITEM, findFusion, findProcess, discoverableNow, ingredientsOf, needsPage, PAGE_SECTOR } from '../data/recipes.js';
import { STATIONS } from '../data/stations.js';
import { t, itemName } from '../i18n/index.js';

const ORACLE_GOLD = 200;
const FILTERS = ['all', 'base', 'silvestre', 'criado'];

// Cores do pergaminho (arte do Lab)
const PARCH = 'linear-gradient(180deg,#F7E4B8 0%,#EBC98F 100%)';

function ItemCard({ item, count, onTap, selected }) {
  const qty = item.type === 'base' ? null : count || 0;
  return (
    <button
      type="button"
      onClick={onTap}
      className={`relative flex flex-col items-center justify-end aspect-[110/128] rounded-[12px] border-2 pb-1 px-0.5 min-w-0 shadow-[0_2px_0_#8B5A2B] active:scale-95 transition-transform ${
        selected ? 'border-ouro ring-2 ring-ouro' : 'border-[#B07A3C]'
      }`}
      style={{ background: PARCH }}
    >
      <Art src={`items/${item.id}.png`} label="" className="absolute left-[12%] right-[12%] top-[7%] w-[76%] h-[58%] text-[9px]" rounded="rounded-lg" />
      <span className="relative text-[11px] font-bold text-[#6B2A7A] leading-tight text-center truncate w-full">
        {itemName(item)}
        {qty !== null && qty > 1 ? ` ×${qty}` : ''}
      </span>
      {qty === 0 && <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#B07A3C]" aria-label="sem estoque" />}
    </button>
  );
}

// Item ainda não descoberto do reino: cadeado
function LockedCard() {
  return (
    <div
      className="flex flex-col items-center justify-end aspect-[110/128] rounded-[12px] border-2 border-[#8B5A2B] pb-1 shadow-[0_2px_0_#6B4220]"
      style={{ background: 'linear-gradient(180deg,#C99A5E 0%,#A8763F 100%)' }}
      aria-label="Item ainda não descoberto"
    >
      <svg viewBox="0 0 24 24" className="w-[44%] mb-auto mt-[18%]" fill="#6B4220" aria-hidden="true">
        <path d="M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h1Zm2 0h6V7a3 3 0 0 0-6 0v3Zm3 4a1.5 1.5 0 0 0-.75 2.8V18h1.5v-1.2A1.5 1.5 0 0 0 12 14Z" />
      </svg>
      <span className="text-[11px] font-bold text-[#4A2A0E]">???</span>
    </div>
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
    // Mostra o que já foi descoberto e também o que está no estoque (ex.: silvestres da floresta)
    return ITEMS.filter((it) => discovered.includes(it.id) || (state.inventory[it.id] || 0) > 0).filter((it) => {
      if (filter === 'all') return true;
      if (filter === 'criado') return it.type === 'fusao' || it.type === 'processo';
      return it.type === filter;
    });
  }, [discovered, filter, state.inventory]);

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
    } else if (needsPage(found)) {
      // Receita do Grimório: só vale depois de achar a página na floresta
      setResult({ kind: 'locked', text: t('lab.needPage', { n: PAGE_SECTOR[found] }) });
      setShake(true);
      setTimeout(() => setShake(false), 320);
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
    if (!options.length) {
      // Nada a descobrir agora: avisa se falta construir uma estação ou achar um ingrediente na floresta
      const known = new Set(discovered);
      const left = ITEMS.filter((it) => it.realm === state.realm && !known.has(it.id) && it.type !== 'base');
      const needStation = left.find((it) => it.type === 'processo' && known.has(it.a) && !built.includes(it.via));
      const needWild = left.some((it) => it.type === 'silvestre' || needsPage(it.id));
      const text = !left.length
        ? t('lab.oracleAll')
        : needStation
          ? t('lab.oracleStation', { art: needStation.via === 'estufa' || needStation.via === 'forja' ? 'a' : 'o', s: STATIONS[needStation.via].pt })
          : needWild
            ? t('lab.oracleForest')
            : t('lab.oracleNone');
      setResult({ kind: 'info', text });
      return;
    }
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
  // Na aba Todos, os itens que faltam descobrir no reino aparecem com cadeado
  const lockedCount = filter === 'all' ? realmItems.filter((it) => !discovered.includes(it.id) && !((state.inventory[it.id] || 0) > 0)).length : 0;

  return (
    <div className="relative flex flex-col flex-grow min-h-0">
      {/* Fundo do laboratório */}
      <img src="/assets/scenes/lab.webp" alt="" draggable={false} className="absolute inset-x-0 top-0 w-full h-[58%] object-cover pointer-events-none" />
      <div className="absolute inset-x-0 top-0 h-[58%] bg-gradient-to-b from-[#0B081844] via-[#0B081822] to-[#0B0818] pointer-events-none" />

      <div className="relative px-3 pt-1 flex items-center justify-between gap-2">
        <Art src="ui/titulo-lab.png" label={t('lab.title')} className="h-[46px] w-auto" />
        <span className="rounded-full border-2 border-[#C98A3A] bg-gradient-to-b from-[#4A2A18] to-[#2E1A10] text-[#F7E4B8] text-sm font-bold px-3 py-1 shadow">
          {t('lab.count', { a: discovered.filter((id) => ITEM[id].realm <= state.realm).length, b: realmItems.length })}
        </span>
      </div>

      {/* Mesa de mistura */}
      <div className="relative flex items-center justify-center gap-1.5 pt-2 px-3">
        <SlotBox id={a} onClear={() => setA(null)} />
        <span className="text-3xl font-black text-ouro drop-shadow-[0_2px_0_#7A4A10]">+</span>
        <SlotBox id={b} onClear={() => setB(null)} />
        <span className="text-3xl font-black text-ouro drop-shadow-[0_2px_0_#7A4A10]">=</span>
        <div className={`relative w-[112px] h-[82px] flex items-center justify-center ${shake ? 'anim-tremer' : ''}`}>
          <img
            src={`/assets/ui/${result?.kind === 'new' ? 'lab-slot-brilho' : 'lab-slot'}.webp`}
            alt=""
            draggable={false}
            className={`absolute pointer-events-none ${result?.kind === 'new' ? 'w-[112px] h-[82px] object-fill' : 'w-[74px] h-[70px]'}`}
          />
          {resultItem && (
            <div className={`relative w-[52px] h-[52px] ${result.kind === 'new' ? 'anim-pulo' : ''}`}>
              <Art src={`items/${resultItem.id}.png`} label={itemName(resultItem)} className="w-full h-full text-[10px]" rounded="rounded-lg" />
            </div>
          )}
          {result?.kind === 'new' && (
            <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-gradient-to-b from-[#9B1C3A] to-[#6B0F26] border border-ouro text-[#FFE9B0] text-[11px] font-bold px-2 py-0.5 shadow">
              {t('lab.new')}
            </span>
          )}
        </div>
      </div>
      <p className={`relative text-center text-sm min-h-[20px] px-4 pt-4 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] ${result?.kind === 'new' ? 'text-ouro font-semibold' : 'text-[#E4DEFF]'}`}>
        {result ? (result.kind === 'new' ? itemName(resultItem) : `${result.text}${resultItem ? ' ' + itemName(resultItem) : ''}`) : ''}
      </p>

      {resultItem && (result.kind === 'new' || result.kind === 'known') && <div className="relative mt-1"><ProduceBar itemId={resultItem.id} /></div>}

      {/* Estações e Oráculo */}
      <div className="relative flex items-center gap-1.5 px-3 py-1.5 flex-wrap">
        <span className="text-[13px] text-[#E4DEFF] drop-shadow">{t('lab.station')}</span>
        {['caldeirao', 'estufa', 'alambique'].filter((s2) => built.includes(s2)).map((s2) => (
          <button
            key={s2}
            type="button"
            onClick={() => tapStation(s2)}
            disabled={!built.includes(s2)}
            className="rounded-full border-2 border-[#7A3A7A] bg-gradient-to-b from-[#5A2560] to-[#3A1540] text-[#F3E0FF] px-3 py-1 text-[13px] font-semibold shadow disabled:opacity-40"
          >
            {STATIONS[s2].pt}
          </button>
        ))}
        <button
          type="button"
          onClick={oracle}
          className="ml-auto rounded-full border-2 border-[#A86A10] bg-gradient-to-b from-[#FFD45C] to-[#F2A81D] text-[#5A1E6A] px-3 py-1 text-[13px] font-bold shadow"
        >
          {t('lab.oracle')} {state.hints > 0 ? `(${state.hints})` : ''}
        </button>
      </div>

      {/* Estoque / Grimório no pergaminho */}
      <div
        className="relative mx-2.5 mt-1 mb-2 rounded-[20px] border-[3px] border-[#8B5A2B] p-2.5 flex flex-col gap-2 flex-grow min-h-0 shadow-[inset_0_0_18px_rgba(120,70,20,0.35)]"
        style={{ background: 'linear-gradient(180deg,#EBC992 0%,#DDB273 100%)' }}
      >
        <div className="shrink-0 flex gap-1 p-1 rounded-full bg-[#5A3418] border border-[#3A2010] text-[13px] font-bold self-start max-w-full overflow-x-auto">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full px-3 py-1 whitespace-nowrap ${filter === f ? 'bg-gradient-to-b from-[#FFD45C] to-[#F2A81D] text-[#4A2A0E]' : 'text-[#F7E4B8]'}`}
            >
              {t(`lab.filter.${f}`)}
            </button>
          ))}
          {(a || b) && (
            <button type="button" onClick={clear} className="rounded-full px-3 py-1 text-[#F7E4B8] underline whitespace-nowrap">{t('lab.clear')}</button>
          )}
        </div>
        <div className="grid grid-cols-5 gap-1.5 overflow-y-auto pr-0.5 pb-1">
          {list.map((it) => (
            <ItemCard key={it.id} item={it} count={state.inventory[it.id]} selected={a === it.id || b === it.id} onTap={() => tapItem(it.id)} />
          ))}
          {Array.from({ length: lockedCount }, (_, k) => <LockedCard key={`l${k}`} />)}
        </div>
        <div className="shrink-0 flex items-center gap-2 rounded-xl border border-[#C99A5E] bg-[#F7E4B8] px-2.5 py-1.5">
          <span className="w-6 h-6 shrink-0 rounded-full bg-[#B07A3C] text-[#F7E4B8] font-bold flex items-center justify-center text-sm">i</span>
          <span className="text-[12px] leading-tight text-[#4A2A0E]">{t('lab.tapTwo')}</span>
        </div>
      </div>
    </div>
  );
}

function SlotBox({ id, onClear }) {
  const it = id ? ITEM[id] : null;
  return (
    <button type="button" onClick={onClear} aria-label={it ? itemName(it) : 'Espaço vazio'} className="relative w-[74px] h-[70px] flex items-center justify-center shrink-0">
      <img src="/assets/ui/lab-slot.webp" alt="" draggable={false} className="absolute inset-0 w-full h-full pointer-events-none" />
      {it && <Art src={`items/${it.id}.png`} label={itemName(it)} className="relative w-[50px] h-[50px] text-[10px]" rounded="rounded-lg" />}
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
