import React, { useMemo, useRef, useState } from 'react';
import Art from '../components/Art.jsx';
import Button from '../components/Button.jsx';
import { useGame } from '../game/GameContext.jsx';
import {
  COLS, createBoard, findRuns, swap, adjacent, canMove, clearStep, rainbowCells, collapse, hasMove, shuffle, isPiece, isObstacle,
} from '../game/match3.js';
import { ITEM } from '../data/recipes.js';
import { goalText } from './Floresta.jsx';
import { t, itemName } from '../i18n/index.js';

const PIECE_COLORS = ['#F87171', '#60A5FA', '#34D399', '#FBBF24', '#C084FC'];
const DROP_CHANCE = 0.55;
const EXTRA_MOVES_COST = 15;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Obstáculo de cada setor (nome na Tabela Mestre) → arte
const OBSTACLE_ART = { Musgo: 'musgo', 'Terra batida': 'terra', Raiz: 'raiz', 'Casca de árvore': 'raiz', Gelo: 'gelo', 'Rocha de cristal': 'gelo' };
const SYMBOL = { row: 'esp-linha-simbolo', col: 'esp-coluna-simbolo', bomb: 'esp-bomba-simbolo' };

function PieceView({ cell, obstacle, selected }) {
  if (!cell) return <div className="aspect-square" />;
  if (isObstacle(cell)) {
    // 3 estágios: inteiro → rachado → quase quebrando
    const max = cell.max || cell.ob;
    const stage = Math.min(3, Math.max(1, 3 - (max - cell.ob)));
    const src = cell.chest ? 'forest/bau-peca.webp' : `forest/${OBSTACLE_ART[obstacle] || 'musgo'}-${stage}.webp`;
    return (
      <div className="relative aspect-square flex items-center justify-center">
        <img src={`/assets/${src}`} alt="" draggable={false} className={`w-full h-full object-contain ${cell.chest ? 'p-[6%] drop-shadow-[0_0_6px_rgba(255,200,80,0.9)]' : ''}`} />
        {cell.chest && cell.ob < max && <span className="absolute inset-0 rounded-lg ring-2 ring-ouro/70" />}
      </div>
    );
  }
  const rainbow = cell.s === 'rainbow';
  return (
    <div className={`relative aspect-square flex items-center justify-center transition-transform ${selected ? 'scale-110' : ''}`}>
      {selected && <span className="absolute inset-0 rounded-full bg-white/35 blur-[3px]" />}
      <img
        src={`/assets/forest/${rainbow ? 'esp-arco' : `peca-${cell.c}`}.webp`}
        alt=""
        draggable={false}
        className="relative w-[92%] h-[92%] object-contain drop-shadow-[0_2px_2px_rgba(0,0,0,0.45)]"
      />
      {SYMBOL[cell.s] && <img src={`/assets/forest/${SYMBOL[cell.s]}.webp`} alt="" draggable={false} className="absolute w-[68%] h-[68%] object-contain" />}
    </div>
  );
}

// Botão de ajuda (Varinha / Embaralhar) com o contador
function BoosterButton({ icon, label, count, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={count <= 0}
      className={`relative flex-1 flex items-center gap-2 rounded-2xl border-2 px-2.5 py-1.5 shadow-[0_3px_0_#2A0F30] disabled:opacity-40 ${
        active ? 'border-ouro bg-gradient-to-b from-[#7A3A8A] to-[#4A1E5A]' : 'border-[#7A3A7A] bg-gradient-to-b from-[#5A2560] to-[#3A1540]'
      }`}
    >
      <img src={`/assets/ui/${icon}.webp`} alt="" draggable={false} className="w-9 h-9 object-contain" />
      <span className="text-[15px] font-bold text-[#F3E0FF]">{label}</span>
      <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-magia border-2 border-white text-white text-xs font-bold flex items-center justify-center">{count}</span>
    </button>
  );
}

export default function Partida({ sector, onExit }) {
  const { state, dispatch } = useGame();
  const realm = sector.realm;
  const replay = !!(state.forest[realm] || {})[sector.sector];
  const targetColor = useMemo(() => sector.sector % 5, [sector]);
  const [board, setBoard] = useState(() => createBoard(sector.goal));
  const [moves, setMoves] = useState(sector.moves);
  const [hits, setHits] = useState(0);
  const [collected, setCollected] = useState(0);
  const [chestOpen, setChestOpen] = useState(!sector.goal.chest);
  const [bag, setBag] = useState({});
  const [crystalsWon, setCrystalsWon] = useState(0);
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const [phase, setPhase] = useState('play'); // play | won | offer | lost
  const [boughtMoves, setBoughtMoves] = useState(false);
  const pointer = useRef(null);
  const [sparks, setSparks] = useState([]); // brilhos onde peças sumiram
  const [wand, setWand] = useState(false); // Varinha ativa: o próximo toque quebra a peça
  const boosters = state.boosters || { varinha: 0, embaralhar: 0 };

  const goal = sector.goal;
  const progress = goal.type === 'collect' ? collected : hits;
  const goalDone = progress >= goal.target && chestOpen;

  const addDrops = (stepHits, acc) => {
    for (const h of stepHits) {
      if (h.chest) {
        if (h.opened) {
          acc.chest = true;
          if (Math.random() < 0.6) {
            const rare = sector.drops[sector.drops.length - 1];
            acc.bag[rare] = (acc.bag[rare] || 0) + 2;
          } else acc.crystals += 5;
        }
      } else {
        acc.hits++;
        if (Math.random() < DROP_CHANCE) {
          const d = sector.drops[Math.floor(Math.random() * sector.drops.length)];
          acc.bag[d] = (acc.bag[d] || 0) + 1;
        }
      }
    }
  };

  const runCascade = async (start, pivots, forced) => {
    let b = start;
    const acc = { hits: 0, collected: 0, bag: {}, crystals: 0, chest: false };
    let first = true;
    while (true) {
      const res = clearStep(b, first ? pivots : [], first ? forced : null);
      first = false;
      if (!res) break;
      acc.collected += res.colorsCleared[targetColor];
      addDrops(res.hits, acc);
      // brilho em cada casa que mudou
      const fx = [];
      for (let r = 0; r < b.length; r++)
        for (let c = 0; c < COLS; c++) if (b[r][c] && (!res.board[r][c] || res.board[r][c].id !== b[r][c].id)) fx.push({ r, c, k: `${Date.now()}-${r}-${c}` });
      setSparks(fx);
      setBoard(res.board);
      await wait(170);
      b = collapse(res.board);
      setBoard(b);
      await wait(170);
    }
    setSparks([]);
    if (!hasMove(b)) {
      b = shuffle(b);
      setBoard(b);
    }
    return acc;
  };

  const trySwap = async (a, b2) => {
    if (busy || phase !== 'play') return;
    if (!adjacent(a, b2) || !canMove(board, a, b2)) { setSelected(b2); return; }
    setSelected(null);
    setBusy(true);
    const pa = board[a[0]][a[1]];
    const pb = board[b2[0]][b2[1]];
    const swapped = swap(board, a, b2);
    let forced = null;
    if (pa.s === 'rainbow' || pb.s === 'rainbow') forced = rainbowCells(swapped, a, b2);
    else if (!findRuns(swapped).length) {
      setBoard(swapped);
      await wait(150);
      setBoard(board);
      setBusy(false);
      return;
    }
    setBoard(swapped);
    await wait(120);
    const left = moves - 1;
    setMoves(left);
    const acc = await runCascade(swapped, [a, b2], forced);
    applyResult(acc, left);
  };

  // Soma o resultado de uma jogada (ou da Varinha) e vê se venceu/acabou
  const applyResult = (acc, left) => {
    const newHits = hits + acc.hits;
    const newCollected = collected + acc.collected;
    const newChest = chestOpen || acc.chest;
    setHits(newHits);
    setCollected(newCollected);
    setChestOpen(newChest);
    setCrystalsWon((c) => c + acc.crystals);
    setBag((prev) => {
      const next = { ...prev };
      for (const [k, v] of Object.entries(acc.bag)) next[k] = (next[k] || 0) + v;
      return next;
    });
    const done = (goal.type === 'collect' ? newCollected : newHits) >= goal.target && newChest;
    if (done) setPhase('won');
    else if (left <= 0) setPhase('offer');
    setBusy(false);
  };

  // Varinha: quebra a peça (ou uma camada do obstáculo) tocada, sem gastar jogada
  const useWand = async (r, c) => {
    if (busy || phase !== 'play' || !board[r][c]) return;
    setWand(false);
    setBusy(true);
    dispatch({ type: 'USE_BOOSTER', id: 'varinha' });
    const acc = await runCascade(board, [], [[r, c]]);
    applyResult(acc, moves);
  };
  const useShuffle = () => {
    if (busy || phase !== 'play' || boosters.embaralhar <= 0) return;
    dispatch({ type: 'USE_BOOSTER', id: 'embaralhar' });
    setBoard(shuffle(board));
  };

  const onDown = (r, c, e) => {
    if (wand) return;
    pointer.current = { r, c, x: e.clientX, y: e.clientY };
  };
  const onUp = (r, c, e) => {
    if (wand) { useWand(r, c); return; }
    const p = pointer.current;
    pointer.current = null;
    if (!p) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (Math.abs(dx) > 18 || Math.abs(dy) > 18) {
      const to = Math.abs(dx) > Math.abs(dy) ? [p.r, p.c + Math.sign(dx)] : [p.r + Math.sign(dy), p.c];
      if (to[0] >= 0 && to[1] >= 0 && to[0] < board.length && to[1] < COLS) trySwap([p.r, p.c], to);
      return;
    }
    if (selected && (selected[0] !== r || selected[1] !== c)) trySwap(selected, [r, c]);
    else setSelected(selected ? null : [r, c]);
  };

  const stars = moves / sector.moves >= 0.33 ? 3 : moves / sector.moves >= 0.15 ? 2 : 1;
  const finalBag = (half) => {
    const out = {};
    for (const [k, v] of Object.entries(bag)) {
      const n = half ? Math.floor(v / 2) : v;
      if (n > 0) out[k] = n;
    }
    return out;
  };

  const finishWin = (double) => {
    let items = finalBag(replay);
    if (double) items = Object.fromEntries(Object.entries(items).map(([k, v]) => [k, v * 2]));
    dispatch({ type: 'FINISH_SECTOR', realm, sector: sector.sector, win: true, stars, items, page: replay ? null : sector.page });
    if (crystalsWon) dispatch({ type: 'ADD_CRYSTALS', amount: crystalsWon });
    onExit();
  };
  const giveUp = () => {
    if (!sector.freeLife) dispatch({ type: 'LOSE_LIFE', now: Date.now() });
    dispatch({ type: 'FINISH_SECTOR', realm, sector: sector.sector, win: false, items: finalBag(true) });
    setPhase('lost');
  };
  const buyMoves = (withVideo) => {
    if (!withVideo) {
      if (state.crystals < EXTRA_MOVES_COST) return;
      dispatch({ type: 'SPEND_CRYSTALS', amount: EXTRA_MOVES_COST });
    }
    setMoves(5);
    setBoughtMoves(true);
    setPhase('play');
  };
  const exitMidGame = () => {
    if (window.confirm(t('match.exitConfirm'))) giveUp();
  };

  const forestName = t(`forest.name.${realm}`);
  const bagList = (items) => Object.entries(items).map(([k, v]) => `${itemName(ITEM[k])} ×${v}`).join(' · ') || t('match.bagEmpty');
  const pageItem = sector.page && !replay ? ITEM[sector.page] : null;

  return (
    <div className="relative flex flex-col flex-grow min-h-0">
      {/* Fundo da floresta */}
      <img
        src={`/assets/forest/partida-${realm}.webp`}
        onError={(e) => { if (!e.currentTarget.src.endsWith('partida-1.webp')) e.currentTarget.src = '/assets/forest/partida-1.webp'; }}
        alt=""
        draggable={false}
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
      />
      <div className="absolute inset-0 bg-[#0B081866] pointer-events-none" />

      {/* Título: floresta e setor */}
      <div className="relative flex flex-col items-center pt-3">
        <div className="relative h-[44px] flex items-center justify-center px-6" style={{ minWidth: 220 }}>
          <img src="/assets/ui/placa-madeira.webp" alt="" draggable={false} className="absolute inset-0 w-full h-full" />
          <span className="relative text-[19px] font-bold text-[#FBE7B5] drop-shadow-[0_2px_0_rgba(0,0,0,0.6)]">{forestName}</span>
        </div>
        <div className="relative -mt-1 h-[30px] flex items-center justify-center px-5" style={{ minWidth: 110 }}>
          <img src="/assets/ui/placa-madeira.webp" alt="" draggable={false} className="absolute inset-0 w-full h-full" />
          <span className="relative text-[14px] font-bold text-[#FBE7B5]">{t('forest.sector', { n: sector.sector })}</span>
        </div>
      </div>

      {/* Pausa, jogadas e meta */}
      <div className="relative flex items-stretch gap-2 px-3 pt-2 pb-1.5">
        <button type="button" onClick={exitMidGame} aria-label={t('match.exit')} className="w-[52px] shrink-0">
          <img src="/assets/ui/pausa.webp" alt="" draggable={false} className="w-full h-full object-contain" />
        </button>
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-[#7A3A7A] bg-gradient-to-b from-[#4A2048] to-[#2E1430] px-3.5 py-1">
          <span className="text-[11px] text-[#E9D8FF]">{t('match.moves')}</span>
          <span className="text-[24px] font-black leading-none text-white">{moves}</span>
        </div>
        <div className="flex-grow flex flex-col justify-center gap-1.5 rounded-2xl border-2 border-[#7A3A7A] bg-gradient-to-b from-[#4A2048] to-[#2E1430] px-3 py-1.5 min-w-0">
          <span className="text-[13px] font-bold text-white flex items-center gap-1.5 truncate">
            {goal.type === 'collect' && <img src={`/assets/forest/peca-${targetColor}.webp`} alt="" className="w-4 h-4 shrink-0" />}
            {goalText(goal)} · {Math.min(progress, goal.target)}/{goal.target}
            {goal.chest && <img src="/assets/forest/bau-peca.webp" alt={t('forest.chest')} className={`w-4 h-4 shrink-0 ${chestOpen ? '' : 'opacity-50 grayscale'}`} />}
          </span>
          <div className="h-2.5 rounded-full bg-[#1A0A20] overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-[#22C55E] to-[#4ADE80]" style={{ width: `${Math.min(100, (progress / goal.target) * 100)}%` }} />
          </div>
        </div>
      </div>

      {/* Tabuleiro */}
      <div className={`relative mx-2.5 my-1 rounded-[20px] border-[3px] p-1.5 bg-[#1E0F26ee] shadow-[0_0_0_2px_#5A3418,0_6px_16px_rgba(0,0,0,0.5)] ${wand ? 'border-ouro' : 'border-[#C98A3A]'}`}>
        <div className="grid grid-cols-7 gap-[3px] touch-none">
          {board.map((row, r) =>
            row.map((cell, c) => (
              <div
                key={cell ? cell.id : `e${r}-${c}`}
                className="relative rounded-[9px] bg-[#2E1A3A]"
                onPointerDown={(e) => isPiece(cell) && onDown(r, c, e)}
                onPointerUp={(e) => onUp(r, c, e)}
              >
                <PieceView cell={cell} obstacle={sector.obstacle} selected={selected && selected[0] === r && selected[1] === c} />
              </div>
            ))
          )}
        </div>
        {/* Brilhos das peças que sumiram */}
        {sparks.map((f) => (
          <span
            key={f.k}
            className="absolute pointer-events-none anim-brilho rounded-full"
            style={{
              left: `calc(6px + ${f.c} * (100% - 12px) / 7)`,
              top: `calc(6px + ${f.r} * (100% - 12px) / 9)`,
              width: 'calc((100% - 12px) / 7)',
              aspectRatio: '1',
              background: 'radial-gradient(circle, #FFF8D6 0%, #FFD45Ccc 35%, #FF9F1C55 60%, transparent 72%)',
            }}
          />
        ))}
      </div>

      {/* Achados nesta partida */}
      <div className="relative mx-2.5 mt-1 rounded-2xl border-2 border-[#7A3A7A] bg-gradient-to-b from-[#4A2048ee] to-[#2E1430ee] px-3 py-2 flex flex-col gap-1.5">
        <span className="text-[14px] font-bold text-ouro">{wand ? t('match.wandHint') : t('match.bag')}</span>
        <div className="flex flex-wrap gap-1.5 min-h-[30px]">
          {Object.keys(bag).length === 0 && !crystalsWon && <span className="text-[13px] text-[#C9B8F0]">{t('match.bagEmpty')}</span>}
          {Object.entries(bag).map(([k, v]) => (
            <span key={k} className="flex items-center gap-1 rounded-xl bg-[#00000040] px-2 py-1 text-[13px] font-semibold text-white">
              <Art src={`items/${k}.png`} label="" className="w-6 h-6" rounded="rounded" />
              {itemName(ITEM[k])} ×{v}
            </span>
          ))}
          {crystalsWon > 0 && (
            <span className="flex items-center gap-1 rounded-xl bg-[#00000040] px-2 py-1 text-[13px] font-semibold text-white">
              <img src="/assets/ui/cristais.webp" alt="" className="w-6 h-6 object-contain" />×{crystalsWon}
            </span>
          )}
        </div>
      </div>

      {/* Ajudas */}
      <div className="relative flex gap-3 px-3 pt-3 pb-3">
        <BoosterButton icon="varinha" label={t('match.wand')} count={boosters.varinha} active={wand} onClick={() => setWand(!wand)} />
        <BoosterButton icon="embaralhar" label={t('match.shuffle')} count={boosters.embaralhar} onClick={useShuffle} />
      </div>

      {/* Fim de partida */}
      {phase !== 'play' && (
        <div className="absolute inset-0 z-30 bg-[#0B0818dd] flex flex-col justify-center px-5">
          <div className="bg-painel border border-borda rounded-[22px] p-5 flex flex-col gap-3 text-center">
            {phase === 'won' && (
              <>
                <p className="text-sm text-ouro font-semibold">{t('match.won', { n: sector.sector })}</p>
                <div className="text-5xl text-ouro tracking-[6px]">{'★'.repeat(stars)}<span className="text-[#4B4380]">{'★'.repeat(3 - stars)}</span></div>
                <p className="text-[15px]">{bagList(finalBag(replay))}{crystalsWon ? ` · ${crystalsWon} cristais` : ''}</p>
                {replay && <p className="text-xs text-texto2">{t('match.replayHalf')}</p>}
                {pageItem && (
                  <div className="bg-[#F3E6C4] text-[#3B2A12] rounded-2xl p-3">
                    <p className="text-xs font-semibold text-[#8A6A2E]">{t('match.page')}</p>
                    <p className="text-[17px] font-bold">{itemName(pageItem)}{pageItem.type === 'fusao' ? ` = ${itemName(ITEM[pageItem.a])} + ${itemName(ITEM[pageItem.b])}` : ''}</p>
                  </div>
                )}
                <Button kind="magic" onClick={() => finishWin(true)}>{t('match.double')}</Button>
                <Button onClick={() => finishWin(false)}>{t('common.continue')}</Button>
              </>
            )}
            {phase === 'offer' && (
              <>
                <p className="text-2xl font-bold">{t('match.outOfMoves')}</p>
                <p className="text-sm text-texto2">{t('match.remaining', { n: Math.max(0, goal.target - progress) })}</p>
                {!boughtMoves && <Button kind="magic" onClick={() => buyMoves(true)}>{t('match.videoMoves')}</Button>}
                <Button disabled={state.crystals < EXTRA_MOVES_COST} onClick={() => buyMoves(false)}>{t('match.crystalMoves', { n: EXTRA_MOVES_COST })}</Button>
                <Button kind="ghost" onClick={giveUp}>{t('match.giveUp')}</Button>
                <p className="text-xs text-texto2">{sector.freeLife ? t('match.freeLife') : t('match.loseLife')}</p>
              </>
            )}
            {phase === 'lost' && (
              <>
                <p className="text-2xl font-bold">{t('match.lost')}</p>
                <p className="text-[15px]">{t('match.keptHalf')}: {bagList(finalBag(true))}</p>
                <Button onClick={onExit}>{t('common.continue')}</Button>
              </>
            )}
            <span className="text-[11px] text-texto2">{t('reward.adSoon')}</span>
          </div>
        </div>
      )}
    </div>
  );
}
