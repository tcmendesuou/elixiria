import React, { useEffect, useMemo, useRef, useState } from 'react';
import Art from '../components/Art.jsx';
import { wardrobeBonus } from '../data/wardrobe.js';
import { useGame } from '../game/GameContext.jsx';
import {
  COLS, ROWS, createBoard, findRuns, findMove, swap, adjacent, canMove, clearStep, rainbowCells, collapse, hasMove, shuffle, isPiece, isObstacle,
} from '../game/match3.js';
import { sfx, unlockAudio, buzz } from '../game/sfx.js';
import { ITEM } from '../data/recipes.js';
import { goalText, OUTLINE } from './Floresta.jsx';
import { t, itemName } from '../i18n/index.js';

const PIECE_COLORS = ['#F87171', '#60A5FA', '#34D399', '#FBBF24', '#C084FC', '#E5E7EB'];
const DROP_CHANCE = 0.55;
const EXTRA_MOVES_COST = 15;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Obstáculo de cada setor (nome na Tabela Mestre) → arte
const OBSTACLE_ART = { Musgo: 'musgo', 'Terra batida': 'terra', Raiz: 'raiz', 'Casca de árvore': 'casca', Gelo: 'gelo', 'Rocha de cristal': 'rocha' };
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

// Botão com a arte roxa ou dourada e o texto por cima
function ArtButton({ kind, onClick, disabled, children }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className="relative w-[92%] aspect-[477/109] active:scale-[0.97] transition-transform disabled:opacity-45">
      <img src={`/assets/ui/botao-${kind}.webp`} alt="" draggable={false} className="absolute inset-0 w-full h-full" />
      <span className={`relative text-[17px] font-black ${kind === 'dourado' ? 'text-[#4A2A0E]' : 'text-white drop-shadow-[0_2px_0_rgba(0,0,0,0.5)]'}`}>{children}</span>
    </button>
  );
}

// Painel dos achados: até 3 itens nos espaços da moldura; o resto (e cristais) embaixo
const SLOTS_X = ['7.3%', '37.1%', '66.9%'];
function ResultBag({ items, crystals, title }) {
  const list = Object.entries(items);
  const extra = list.slice(3);
  return (
    <div className="relative w-full aspect-[520/357] max-w-[360px]">
      <img src="/assets/ui/painel-achados.webp" alt="" draggable={false} className="absolute inset-0 w-full h-full" />
      <span className="absolute left-0 right-0 top-[13%] text-center text-[15px] font-bold text-ouro">{title}</span>
      {list.length === 0 && (
        <span className="absolute left-0 right-0 top-[52%] text-center text-[14px] text-[#C9B8F0]">{t('match.bagEmpty')}</span>
      )}
      {list.slice(0, 3).map(([id, n], k) => (
        <div key={id} className="absolute top-[39%] h-[41%] w-[26.4%] flex flex-col items-center justify-center gap-0.5" style={{ left: SLOTS_X[k] }}>
          <Art src={`items/${id}.png`} label={itemName(ITEM[id])} className="w-[58%] h-[58%] text-[9px]" rounded="rounded-lg" />
          <span className="text-[13px] font-bold text-white leading-none">{itemName(ITEM[id])}</span>
          <span className="text-[14px] font-black text-ouro leading-none">×{n}</span>
        </div>
      ))}
      {(extra.length > 0 || crystals > 0) && (
        <span className="absolute left-[6%] right-[6%] top-[83%] text-center text-[12px] text-[#E9D8FF] truncate">
          {[...extra.map(([id, n]) => `${itemName(ITEM[id])} ×${n}`), crystals > 0 ? t('reward.crystals', { n: crystals }) : null].filter(Boolean).join(' · ')}
        </span>
      )}
    </div>
  );
}

export default function Partida({ sector, onExit }) {
  const { state, dispatch } = useGame();
  const realm = sector.realm;
  const replay = !!(state.forest[realm] || {})[sector.sector];
  const targetColor = useMemo(() => sector.sector % (sector.colors || 5), [sector]);
  const [board, setBoard] = useState(() => createBoard(sector.goal, { colors: sector.colors, layers: sector.layers }));
  const [moves, setMoves] = useState(() => sector.moves + wardrobeBonus(state).moves); // roupa pode dar jogadas extras
  const [hits, setHits] = useState(0);
  const [collected, setCollected] = useState(0);
  const [chestOpen, setChestOpen] = useState(!sector.goal.chest);
  const [bag, setBag] = useState({});
  const [crystalsWon, setCrystalsWon] = useState(0);
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const [phase, setPhase] = useState('play'); // play | won | offer | lost
  const [newsSeen, setNewsSeen] = useState(false); // tela de novidade já vista
  const [lostNews, setLostNews] = useState([]); // silvestres novos achados numa derrota
  const [confirmExit, setConfirmExit] = useState(false);
  const [videoUsed, setVideoUsed] = useState(false);
  const [boughtMoves, setBoughtMoves] = useState(false);
  const pointer = useRef(null);
  const [sparks, setSparks] = useState([]); // brilhos onde peças sumiram
  const [wand, setWand] = useState(false); // Varinha ativa: o próximo toque quebra a peça
  const boosters = state.boosters || { varinha: 0, embaralhar: 0 };
  // Animações
  const boardRef = useRef(null);
  const [clearing, setClearing] = useState(() => new Set()); // peças estourando
  const [spawn, setSpawn] = useState({}); // peças novas começam acima do tabuleiro (id → linhas acima)
  const [drag, setDrag] = useState(null); // peça sendo arrastada { r, c, dx, dy }
  const [combo, setCombo] = useState(null); // texto de combo { n, k }
  const [newSpecials, setNewSpecials] = useState(() => new Set());
  const [shaking, setShaking] = useState(false);
  const [hint, setHint] = useState(null); // dica depois de alguns segundos parado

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
        if (Math.random() < DROP_CHANCE * (1 + wardrobeBonus(state).drop)) {
          const d = sector.drops[Math.floor(Math.random() * sector.drops.length)];
          acc.bag[d] = (acc.bag[d] || 0) + 1;
        }
      }
    }
  };

  const shake = () => {
    setShaking(true);
    setTimeout(() => setShaking(false), 360);
  };

  // Cascata animada: estoura → especiais nascem → peças caem → novas entram por cima
  const runCascade = async (start, pivots, forced) => {
    let b = start;
    const acc = { hits: 0, collected: 0, bag: {}, crystals: 0, chest: false };
    let first = true;
    let step = 0;
    while (true) {
      const res = clearStep(b, first ? pivots : [], first ? forced : null);
      first = false;
      if (!res) break;
      acc.collected += res.colorsCleared[targetColor];
      addDrops(res.hits, acc);

      // O que estourou nesta rodada
      const gone = new Set();
      const fx = [];
      let fired = false;
      for (let r = 0; r < b.length; r++)
        for (let c = 0; c < COLS; c++) {
          const old = b[r][c];
          if (old && (!res.board[r][c] || res.board[r][c].id !== old.id)) {
            fx.push({ r, c, k: `${Date.now()}-${r}-${c}` });
            if (isPiece(old)) {
              gone.add(old.id);
              if (old.s) fired = true;
            }
          }
        }
      sfx.pop(step);
      buzz(10);
      if (res.hits.length) sfx.crack();
      if (fired) {
        sfx.boom();
        shake();
        buzz(40);
      }
      if (step >= 1) setCombo({ n: step, k: Date.now() });
      setClearing(gone);
      setSparks(fx);
      await wait(200);

      // Peças especiais que nasceram desta combinação
      const before = new Set(b.flat().filter(Boolean).map((x) => x.id));
      const born = res.board.flat().filter((x) => x && x.s && !before.has(x.id)).map((x) => x.id);
      if (born.length) {
        sfx.special();
        setNewSpecials(new Set(born));
      }
      setClearing(new Set());
      setBoard(res.board);
      await wait(70);

      // Queda: as peças descem e as novas entram por cima de cada coluna
      const after = collapse(res.board);
      const had = new Set(res.board.flat().filter(Boolean).map((x) => x.id));
      const sp = {};
      for (let c = 0; c < COLS; c++) {
        const fresh = [];
        for (let r = 0; r < after.length; r++) if (after[r][c] && !had.has(after[r][c].id)) fresh.push(after[r][c].id);
        fresh.forEach((id) => (sp[id] = fresh.length));
      }
      setSpawn(sp);
      setBoard(after);
      await wait(40);
      setSpawn({});
      await wait(300);
      b = after;
      step++;
    }
    setSparks([]);
    setNewSpecials(new Set());
    if (!hasMove(b)) {
      sfx.shuffle();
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
      // Troca sem combinação: vai e volta
      setBoard(swapped);
      sfx.invalid();
      await wait(230);
      setBoard(board);
      await wait(200);
      setBusy(false);
      return;
    }
    sfx.swap();
    setBoard(swapped);
    await wait(240);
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
    if (done) {
      sfx.win();
      setPhase('won');
    } else if (left <= 0) setPhase('offer');
    setBusy(false);
  };

  // Varinha: quebra a peça (ou uma camada do obstáculo) tocada, sem gastar jogada
  const useWand = async (r, c) => {
    if (busy || phase !== 'play' || !board[r][c]) return;
    setWand(false);
    setBusy(true);
    dispatch({ type: 'USE_BOOSTER', id: 'varinha' });
    sfx.magic();
    const acc = await runCascade(board, [], [[r, c]]);
    applyResult(acc, moves);
  };
  const useShuffle = () => {
    if (busy || phase !== 'play' || boosters.embaralhar <= 0) return;
    dispatch({ type: 'USE_BOOSTER', id: 'embaralhar' });
    sfx.shuffle();
    setBoard(shuffle(board));
  };

  // Toque e arraste: a peça acompanha o dedo e troca ao passar de meia casa
  const cellAt = (e) => {
    const rect = boardRef.current.getBoundingClientRect();
    const w = rect.width / COLS;
    const h = rect.height / ROWS;
    return { r: Math.floor((e.clientY - rect.top) / h), c: Math.floor((e.clientX - rect.left) / w), w, h };
  };
  const inside = (r, c) => r >= 0 && c >= 0 && r < ROWS && c < COLS;

  const onDown = (e) => {
    unlockAudio();
    setHint(null);
    if (phase !== 'play') return;
    const p = cellAt(e);
    if (!inside(p.r, p.c)) return;
    if (wand) {
      useWand(p.r, p.c);
      return;
    }
    if (busy || !isPiece(board[p.r][p.c])) return;
    pointer.current = { ...p, x: e.clientX, y: e.clientY };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignora */ }
  };
  const onMove = (e) => {
    const p = pointer.current;
    if (!p) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
    const horiz = Math.abs(dx) > Math.abs(dy);
    const d = horiz ? Math.max(-p.w, Math.min(p.w, dx)) : Math.max(-p.h, Math.min(p.h, dy));
    setDrag({ r: p.r, c: p.c, dx: horiz ? d : 0, dy: horiz ? 0 : d });
    if (Math.abs(d) > (horiz ? p.w : p.h) * 0.45) {
      pointer.current = null;
      setDrag(null);
      const to = horiz ? [p.r, p.c + Math.sign(dx)] : [p.r + Math.sign(dy), p.c];
      if (inside(to[0], to[1])) trySwap([p.r, p.c], to);
    }
  };
  const onUp = (e) => {
    const p = pointer.current;
    pointer.current = null;
    setDrag(null);
    if (!p) return;
    const moved = Math.abs(e.clientX - p.x) > 10 || Math.abs(e.clientY - p.y) > 10;
    if (moved) return;
    // Toque: seleciona e toca na vizinha para trocar
    if (selected && (selected[0] !== p.r || selected[1] !== p.c)) trySwap(selected, [p.r, p.c]);
    else {
      sfx.tap();
      setSelected(selected ? null : [p.r, p.c]);
    }
  };

  // Dica: depois de 6 s parado, uma jogada possível pulsa
  useEffect(() => {
    if (busy || phase !== 'play' || wand) return undefined;
    const id = setTimeout(() => setHint(findMove(board)), 6000);
    return () => clearTimeout(id);
  }, [board, busy, phase, wand]);
  const hintIds = new Set(hint ? hint.map(([r, c]) => board[r]?.[c]?.id).filter(Boolean) : []);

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
    sfx.lose();
    // Mesmo perdendo, o que achou pela 1ª vez vira descoberta: mostra antes de salvar
    setLostNews(Object.keys(finalBag(true)).filter((k) => ITEM[k]?.type === 'silvestre' && !state.discovered.includes(k)).map((id) => ({ id })));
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
  // Sair no meio: abre a confirmação do próprio jogo (sem a caixa feia do Android)
  const exitMidGame = () => setConfirmExit(true);
  // +5 jogadas assistindo vídeo, a qualquer momento (1 vez por partida)
  const videoMoves = () => {
    if (videoUsed) return;
    setVideoUsed(true);
    setMoves((m) => m + 5);
  };

  const forestName = t(`forest.name.${realm}`);
  const bagList = (items) => Object.entries(items).map(([k, v]) => `${itemName(ITEM[k])} ×${v}`).join(' · ') || t('match.bagEmpty');
  const pageItem = sector.page && !replay ? ITEM[sector.page] : null;
  const pageKnown = !!pageItem && state.discovered.includes(pageItem.id);
  // Novidades desta vitória: página nova do Grimório + silvestres achados pela 1ª vez
  const news = phase === 'won'
    ? [
        ...(pageItem && !pageKnown ? [{ id: pageItem.id, page: true }] : []),
        ...Object.keys(finalBag(replay)).filter((k) => ITEM[k]?.type === 'silvestre' && !state.discovered.includes(k)).map((id) => ({ id })),
      ]
    : phase === 'lost' ? lostNews : [];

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

      {/* Título: floresta e setor, com Sair (X) à esquerda e +5 jogadas (vídeo) à direita */}
      <div className="relative flex flex-col items-center" style={{ paddingTop: 'calc(var(--sat) + 12px)' }}>
        <button type="button" onClick={exitMidGame} aria-label={t('match.exit')} className="absolute left-3 w-[44px] h-[44px]" style={{ top: 'calc(var(--sat) + 12px)' }}>
          <img src="/assets/ui/botao-fechar.webp" alt="" draggable={false} className="w-full h-full" />
        </button>
        {phase === 'play' && !videoUsed && (
          <button
            type="button"
            onClick={videoMoves}
            aria-label={t('match.videoMovesTop')}
            className="absolute right-3 flex flex-col items-center justify-center w-[56px] h-[56px] rounded-2xl border-2 border-ouro bg-gradient-to-b from-[#8B3FD1] to-[#5A1E8A] shadow-[0_3px_0_#3A1050] anim-dica"
            style={{ top: 'calc(var(--sat) + 8px)' }}
          >
            <span className="text-[18px] font-black leading-none text-white">+5</span>
            <span className="text-[10px] font-semibold leading-tight text-[#FBE7B5]">▶ {t('match.video')}</span>
          </button>
        )}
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
      <div className={`relative mx-2.5 my-1 rounded-[20px] border-[3px] p-1.5 bg-[#1E0F26ee] shadow-[0_0_0_2px_#5A3418,0_6px_16px_rgba(0,0,0,0.5)] ${wand ? 'border-ouro' : 'border-[#C98A3A]'} ${shaking ? 'anim-tabuleiro' : ''}`}>
        <div
          ref={boardRef}
          className="relative w-full touch-none select-none overflow-hidden rounded-[12px]"
          style={{ aspectRatio: `${COLS} / ${ROWS}` }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        >
          {/* Casas do tabuleiro */}
          <div className="absolute inset-0 grid grid-cols-7 grid-rows-9 gap-[3px] pointer-events-none">
            {Array.from({ length: COLS * ROWS }, (_, k) => <div key={k} className="rounded-[9px] bg-[#2E1A3A]" />)}
          </div>
          {/* Peças (cada uma desliza para a sua casa) */}
          {board.map((row, r) =>
            row.map((cell, c) => {
              if (!cell) return null;
              const dragging = drag && drag.r === r && drag.c === c;
              const up = spawn[cell.id] || 0;
              const anim = clearing.has(cell.id) ? 'anim-sumir' : newSpecials.has(cell.id) ? 'anim-nascer' : hintIds.has(cell.id) ? 'anim-dica' : '';
              return (
                <div
                  key={cell.id}
                  className="absolute left-0 top-0 p-[1.5px] pointer-events-none"
                  style={{
                    width: `${100 / COLS}%`,
                    height: `${100 / ROWS}%`,
                    transform: `translate(calc(${c * 100}% + ${dragging ? drag.dx : 0}px), calc(${(r - up) * 100}% + ${dragging ? drag.dy : 0}px))`,
                    transition: dragging || up ? 'none' : 'transform 280ms cubic-bezier(.34,1.25,.64,1)',
                    zIndex: dragging ? 5 : 1,
                  }}
                >
                  <div className={`w-full h-full ${anim}`}>
                    <PieceView cell={cell} obstacle={sector.obstacle} selected={selected && selected[0] === r && selected[1] === c} />
                  </div>
                </div>
              );
            })
          )}
          {/* Brilhos das peças que sumiram */}
          {sparks.map((f) => (
            <span
              key={f.k}
              className="absolute pointer-events-none anim-brilho rounded-full z-10"
              style={{
                left: `${(f.c * 100) / COLS}%`,
                top: `${(f.r * 100) / ROWS}%`,
                width: `${100 / COLS}%`,
                height: `${100 / ROWS}%`,
                background: 'radial-gradient(circle, #FFF8D6 0%, #FFD45Ccc 35%, #FF9F1C55 60%, transparent 72%)',
              }}
            />
          ))}
          {/* Texto de combo */}
          {combo && (
            <span
              key={combo.k}
              className="absolute left-1/2 top-1/2 z-20 pointer-events-none anim-combo whitespace-nowrap text-[34px] font-black text-[#FFE27A]"
              style={{ textShadow: `${OUTLINE('#5A1E6A', 2)}, 0 4px 0 #3A1050, 0 0 18px rgba(255,200,80,0.8)` }}
            >
              {t(`match.combo.${Math.min(combo.n, 5)}`)}
            </span>
          )}
        </div>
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
      <div className="relative flex gap-3 px-3 pt-3" style={{ paddingBottom: 'calc(var(--sab) + 12px)' }}>
        <BoosterButton icon="varinha" label={t('match.wand')} count={boosters.varinha} active={wand} onClick={() => setWand(!wand)} />
        <BoosterButton icon="embaralhar" label={t('match.shuffle')} count={boosters.embaralhar} onClick={useShuffle} />
      </div>

      {/* Confirmação de saída */}
      {confirmExit && phase === 'play' && (
        <div className="absolute inset-0 z-40 flex items-center justify-center px-6 bg-[#0B0818cc]">
          <div className="w-full rounded-[22px] border-[3px] border-[#C98A3A] bg-gradient-to-b from-[#3A1A48] to-[#24102E] p-4 flex flex-col gap-3 shadow-[0_8px_24px_rgba(0,0,0,0.6)]">
            <span className="text-[20px] font-bold text-ouro text-center">{t('match.exitTitle')}</span>
            <p className="text-[15px] text-[#E9D8FF] text-center leading-snug">{t('match.exitConfirm')}</p>
            <ArtButton kind="dourado" onClick={() => setConfirmExit(false)}>{t('match.keepPlaying')}</ArtButton>
            <ArtButton kind="roxo" onClick={() => { setConfirmExit(false); giveUp(); }}>{t('match.exit')}</ArtButton>
          </div>
        </div>
      )}

      {/* Novidade! Aparece grande antes do resultado quando acha algo pela primeira vez */}
      {news.length > 0 && !newsSeen && (
        <button type="button" onClick={() => setNewsSeen(true)} className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-4 px-6 bg-[#0B0818ee]">
          <span className="text-[30px] font-black text-ouro text-center leading-tight anim-nascer" style={{ textShadow: '0 3px 0 #5A1E6A, 0 0 24px rgba(251,191,36,0.7)' }}>
            {t('match.newTitle')}
          </span>
          <div className="flex flex-wrap justify-center gap-4">
            {news.map((n, k) => (
              <div key={n.id} className="flex flex-col items-center gap-1.5 anim-nascer" style={{ animationDelay: `${200 + k * 220}ms`, animationFillMode: 'backwards' }}>
                <div className="relative w-[128px] h-[128px] flex items-center justify-center">
                  <img src="/assets/ui/brilhos.webp" alt="" draggable={false} className="absolute -inset-6 w-[176px] max-w-none opacity-90 pointer-events-none" />
                  <span className="absolute inset-2 rounded-full bg-[radial-gradient(circle,rgba(251,191,36,0.45),transparent_70%)]" />
                  <Art src={`items/${n.id}.png`} label={itemName(ITEM[n.id])} className="relative w-[104px] h-[104px]" rounded="rounded-2xl" />
                </div>
                <span className="text-[18px] font-bold text-white text-center">{itemName(ITEM[n.id])}</span>
                <span className="text-[12px] font-semibold text-[#E9D8FF] bg-[#5A2A6A] rounded-full px-2.5 py-0.5">{n.page ? t('match.newRecipe') : t('match.newIngredient')}</span>
              </div>
            ))}
          </div>
          <span className="text-[13px] text-[#C9B8F0] mt-2">{t('match.tapContinue')}</span>
        </button>
      )}

      {/* Fim de partida */}
      {phase !== 'play' && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center px-4 overflow-y-auto">
          <img src="/assets/ui/resultado-fundo.webp" alt="" draggable={false} className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-[#12081Acc]" />
          <div className="relative w-full flex flex-col items-center gap-2.5 py-4">
            {/* Faixa do título */}
            <div className="relative w-[88%] aspect-[527/174]">
              <img src="/assets/ui/faixa-titulo.webp" alt="" draggable={false} className="absolute inset-0 w-full h-full" />
              <span className="absolute left-[14%] right-[11%] top-[50%] bottom-[16%] flex items-center justify-center text-center font-black text-[#FBE7B5] text-[clamp(15px,5vw,22px)] leading-tight drop-shadow-[0_2px_0_rgba(0,0,0,0.6)]">
                {phase === 'won' ? t('match.won', { n: sector.sector }) : phase === 'offer' ? t('match.outOfMoves') : t('match.lost')}
              </span>
            </div>

            {phase === 'won' && (
              <>
                {/* Estrelas */}
                <div className="relative flex items-end justify-center gap-1 -mt-1">
                  <img src="/assets/ui/brilhos.webp" alt="" draggable={false} className="absolute -inset-x-6 top-0 w-[calc(100%+48px)] opacity-80 pointer-events-none" />
                  {[0, 1, 2].map((k) => (
                    <img
                      key={k}
                      src={`/assets/ui/${k < stars ? 'estrela-dourada' : 'estrela-roxa'}.webp`}
                      alt=""
                      draggable={false}
                      className={`relative anim-pulo ${k === 1 ? 'w-[84px] -mb-1' : 'w-[64px]'}`}
                      style={{ animationDelay: `${k * 180}ms`, animationFillMode: 'backwards' }}
                    />
                  ))}
                </div>

                {/* Achados */}
                <ResultBag items={finalBag(replay)} crystals={crystalsWon} title={t('match.bag')} />
                {replay && <p className="text-xs text-[#C9B8F0]">{t('match.replayHalf')}</p>}

                {/* Nova página do Grimório */}
                {pageItem && (
                  <div className="relative w-full aspect-[985/178]">
                    <img src="/assets/ui/cartao-pagina.webp" alt="" draggable={false} className="absolute inset-0 w-full h-full" />
                    <div className="absolute left-[21%] right-[6%] top-[14%] bottom-[16%] flex flex-col justify-center text-[#3B2A12] leading-tight">
                      <span className="text-[11px] font-bold tracking-wide text-[#8A6A2E]">{pageKnown ? t('match.pageKnown') : t('match.page')}</span>
                      <span className="text-[15px] font-black">
                        {itemName(pageItem)}
                        {pageItem.type === 'fusao' ? ` = ${itemName(ITEM[pageItem.a])} + ${itemName(ITEM[pageItem.b])}` : ''}
                      </span>
                    </div>
                  </div>
                )}

                <ArtButton kind="roxo" onClick={() => finishWin(true)}>{t('match.double')}</ArtButton>
                <ArtButton kind="dourado" onClick={() => finishWin(false)}>{t('common.continue')}</ArtButton>
              </>
            )}

            {phase === 'offer' && (
              <>
                <p className="text-[15px] text-[#E9D8FF] text-center">{t('match.remaining', { n: Math.max(0, goal.target - progress) })}</p>
                <ResultBag items={bag} crystals={crystalsWon} title={t('match.bag')} />
                {!boughtMoves && <ArtButton kind="roxo" onClick={() => buyMoves(true)}>{t('match.videoMoves')}</ArtButton>}
                <ArtButton kind="dourado" disabled={state.crystals < EXTRA_MOVES_COST} onClick={() => buyMoves(false)}>{t('match.crystalMoves', { n: EXTRA_MOVES_COST })}</ArtButton>
                <button type="button" onClick={giveUp} className="text-[15px] font-semibold text-[#E9D8FF] underline py-1">{t('match.giveUp')}</button>
                <p className="text-xs text-[#C9B8F0] text-center">{t('match.loseLife')}</p>
              </>
            )}

            {phase === 'lost' && (
              <>
                <ResultBag items={finalBag(true)} crystals={0} title={t('match.keptHalf')} />
                <ArtButton kind="dourado" onClick={onExit}>{t('common.continue')}</ArtButton>
              </>
            )}
            <span className="text-[11px] text-[#C9B8F0] text-center">{t('reward.adSoon')}</span>
          </div>
        </div>
      )}
    </div>
  );
}
