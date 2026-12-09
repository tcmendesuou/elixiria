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
const SPECIAL_MARK = { row: '═', col: '║', bomb: '✹', rainbow: '✦' };
const DROP_CHANCE = 0.55;
const EXTRA_MOVES_COST = 15;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function PieceView({ cell, realm, selected }) {
  const [noImg, setNoImg] = useState(false);
  if (!cell) return <div className="aspect-square" />;
  if (isObstacle(cell)) {
    const src = cell.chest ? 'forest/bau.png' : `forest/obstaculo-${realm}.png`;
    return (
      <div className={`relative aspect-square rounded-[10px] flex items-center justify-center text-[11px] font-bold ${cell.chest ? 'bg-[#B45309] border-2 border-[#F59E0B] text-white' : 'bg-[#3F6B3A] border-2 border-[#5E9256] text-[#DFF5D8]'}`}>
        {!noImg ? <img src={`/assets/${src}`} alt="" className="w-full h-full object-contain" onError={() => setNoImg(true)} draggable={false} /> : cell.chest ? 'baú' : ''}
        {cell.ob > 1 && <span className="absolute text-[10px]">×{cell.ob}</span>}
      </div>
    );
  }
  return (
    <div className={`relative aspect-square rounded-full flex items-center justify-center ${selected ? 'ring-[3px] ring-white scale-110' : ''} transition-transform`}
      style={{ background: noImg ? (cell.s === 'rainbow' ? '#F8FAFC' : PIECE_COLORS[cell.c]) : 'transparent', boxShadow: noImg ? 'inset 0 -4px 0 #00000033' : 'none' }}>
      {!noImg && (
        <img src={`/assets/forest/peca-${realm}-${cell.s === 'rainbow' ? 'arco' : cell.c}.png`} alt="" draggable={false} className="w-full h-full object-contain" onError={() => setNoImg(true)} />
      )}
      {cell.s && <span className="absolute text-white text-lg font-bold drop-shadow" style={{ color: cell.s === 'rainbow' ? '#8B5CF6' : 'white' }}>{SPECIAL_MARK[cell.s]}</span>}
    </div>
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
      setBoard(res.board);
      await wait(170);
      b = collapse(res.board);
      setBoard(b);
      await wait(170);
    }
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

  const onDown = (r, c, e) => {
    pointer.current = { r, c, x: e.clientX, y: e.clientY };
  };
  const onUp = (r, c, e) => {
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

  const bagList = (items) => Object.entries(items).map(([k, v]) => `${itemName(ITEM[k])} ×${v}`).join(' · ') || t('match.bagEmpty');
  const pageItem = sector.page && !replay ? ITEM[sector.page] : null;

  return (
    <div className="flex flex-col flex-grow min-h-0">
      {/* Topo: sair, jogadas, meta */}
      <div className="flex items-center gap-2.5 px-3.5 pt-4 pb-2">
        <button type="button" onClick={exitMidGame} aria-label={t('match.exit')} className="w-10 h-10 rounded-xl bg-painel border border-borda font-bold">II</button>
        <div className="flex flex-col items-center bg-painel border border-borda rounded-[14px] px-3.5 py-1.5">
          <span className="text-[11px] text-texto2">{t('match.moves')}</span>
          <span className="text-[22px] font-bold leading-none">{moves}</span>
        </div>
        <div className="flex-grow flex flex-col gap-1 bg-painel border border-borda rounded-[14px] px-3 py-2">
          <span className="text-[13px] flex items-center gap-1.5">
            {goal.type === 'collect' && <span className="w-3.5 h-3.5 rounded-full inline-block" style={{ background: PIECE_COLORS[targetColor] }} />}
            {goalText(goal)} · {Math.min(progress, goal.target)}/{goal.target}{goal.chest ? (chestOpen ? ' · baú ✓' : ' · baú') : ''}
          </span>
          <div className="h-2 rounded bg-fundo2"><div className="h-full rounded bg-verde" style={{ width: `${Math.min(100, (progress / goal.target) * 100)}%` }} /></div>
        </div>
      </div>

      {/* Tabuleiro */}
      <div className="mx-3 my-1.5 bg-fundo2 border border-borda rounded-[18px] p-2 grid grid-cols-7 gap-[5px] touch-none">
        {board.map((row, r) =>
          row.map((cell, c) => (
            <div
              key={cell ? cell.id : `e${r}-${c}`}
              className="relative"
              onPointerDown={(e) => isPiece(cell) && onDown(r, c, e)}
              onPointerUp={(e) => onUp(r, c, e)}
            >
              <PieceView cell={cell} realm={realm} selected={selected && selected[0] === r && selected[1] === c} />
            </div>
          ))
        )}
      </div>

      {/* Sacola */}
      <div className="mx-3 mt-1 flex flex-col gap-1.5 bg-painel border border-borda rounded-2xl px-3 py-2.5">
        <span className="text-[13px] font-semibold text-ouro">{t('match.bag')}</span>
        <span className="text-[13px]">{bagList(bag)}{crystalsWon ? ` · ${crystalsWon} cristais` : ''}</span>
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
