// Lógica pura do match-3 da floresta (sem tela). Tabuleiro 7 x 9.
// Célula: peça { c: cor 0-4, s: especial, id } | obstáculo { ob: camadas, chest, id } | null (vazio)
export const COLS = 7;
export const ROWS = 9;
export const MAX_COLORS = 6;
let COLORS = 5; // cores em jogo na partida atual (5 no reino 1, 6 nos reinos 2 e 3)

let uid = 1;
const nextId = () => uid++;
const isPiece = (cell) => cell && cell.ob === undefined;
const isObstacle = (cell) => cell && cell.ob !== undefined;
const randColor = () => Math.floor(Math.random() * COLORS);
const clone = (b) => b.map((row) => row.slice());

export function newPiece(c = randColor(), s = null) {
  return { c, s, id: nextId() };
}

// Monta o tabuleiro: obstáculos (com camadas) + peças sem combinação inicial.
// opts.colors = cores em jogo; opts.layers = [mín, máx] de camadas por obstáculo (até 3).
export function createBoard(goal, opts = {}) {
  COLORS = opts.colors || 5;
  const [minL, maxL] = opts.layers || [1, 2];
  const board = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  // Meta de blocos = golpes totais; espalha em obstáculos de minL a maxL camadas (máx. 30 casas)
  const blocks = goal.type === 'blocks' ? goal.target : 6 * minL;
  const avg = (minL + maxL) / 2;
  const cellsCount = Math.min(30, Math.max(Math.ceil(blocks / maxL), Math.round(blocks / avg)));
  const layers = Array(cellsCount).fill(Math.max(1, Math.min(minL, Math.floor(blocks / cellsCount))));
  let rest = blocks - layers.reduce((a, b) => a + b, 0);
  for (let i = 0; rest > 0 && i < cellsCount * 3; i++) {
    if (layers[i % cellsCount] < 3) { layers[i % cellsCount]++; rest--; }
  }

  const spots = [];
  for (let r = 2; r < ROWS; r++) for (let c = 0; c < COLS; c++) spots.push([r, c]);
  spots.sort(() => Math.random() - 0.5);
  layers.forEach((l, i) => {
    const [r, c] = spots[i];
    board[r][c] = { ob: Math.min(l, 3), max: Math.min(l, 3), chest: false, id: nextId() };
  });
  if (goal.chest) {
    const [r, c] = spots[cellsCount];
    board[r][c] = { ob: 2, max: 2, chest: true, id: nextId() };
  }
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      if (board[r][c]) continue;
      let color;
      do {
        color = randColor();
      } while (
        (c >= 2 && isPiece(board[r][c - 1]) && isPiece(board[r][c - 2]) && board[r][c - 1].c === color && board[r][c - 2].c === color) ||
        (r >= 2 && isPiece(board[r - 1][c]) && isPiece(board[r - 2][c]) && board[r - 1][c].c === color && board[r - 2][c].c === color)
      );
      board[r][c] = newPiece(color);
    }
  if (!hasMove(board)) return createBoard(goal, opts);
  return board;
}

// Sequências de 3 ou mais da mesma cor
export function findRuns(board) {
  const runs = [];
  const same = (a, b) => isPiece(a) && isPiece(b) && a.s !== 'rainbow' && b.s !== 'rainbow' && a.c === b.c;
  for (let r = 0; r < ROWS; r++) {
    let start = 0;
    for (let c = 1; c <= COLS; c++) {
      if (c < COLS && same(board[r][c], board[r][start])) continue;
      if (c - start >= 3) runs.push({ dir: 'h', cells: Array.from({ length: c - start }, (_, i) => [r, start + i]) });
      start = c;
    }
  }
  for (let c = 0; c < COLS; c++) {
    let start = 0;
    for (let r = 1; r <= ROWS; r++) {
      if (r < ROWS && same(board[r][c], board[start][c])) continue;
      if (r - start >= 3) runs.push({ dir: 'v', cells: Array.from({ length: r - start }, (_, i) => [start + i, c]) });
      start = r;
    }
  }
  return runs;
}

export function swap(board, a, b) {
  const next = clone(board);
  const tmp = next[a[0]][a[1]];
  next[a[0]][a[1]] = next[b[0]][b[1]];
  next[b[0]][b[1]] = tmp;
  return next;
}

export const adjacent = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;
export const canMove = (board, a, b) => isPiece(board[a[0]][a[1]]) && isPiece(board[b[0]][b[1]]);

// Uma rodada de limpeza. Retorna null se não há nada para limpar.
// pivots: células trocadas pelo jogador (onde nascem os especiais)
export function clearStep(board, pivots = [], forced = null) {
  const runs = forced ? [] : findRuns(board);
  if (!runs.length && !forced) return null;
  const next = clone(board);
  const key = (r, c) => r * COLS + c;
  const toClear = new Set();
  const created = new Map(); // key → peça especial nova

  if (forced) forced.forEach(([r, c]) => toClear.add(key(r, c)));

  // Especiais que nascem das combinações
  const inH = new Map();
  const inV = new Map();
  for (const run of runs) {
    for (const [r, c] of run.cells) {
      toClear.add(key(r, c));
      (run.dir === 'h' ? inH : inV).set(key(r, c), run);
    }
  }
  const pivotIn = (run) => run.cells.find(([r, c]) => pivots.some(([pr, pc]) => pr === r && pc === c)) || run.cells[Math.floor(run.cells.length / 2)];
  for (const run of runs) {
    const [r, c] = pivotIn(run);
    const color = board[r][c].c;
    if (run.cells.length >= 5) created.set(key(r, c), newPiece(color, 'rainbow'));
    else if (run.cells.length === 4 && !created.has(key(r, c))) created.set(key(r, c), newPiece(color, run.dir === 'h' ? 'row' : 'col'));
  }
  for (const k of inH.keys())
    if (inV.has(k) && !created.has(k)) {
      const r = Math.floor(k / COLS);
      const c = k % COLS;
      created.set(k, newPiece(board[r][c].c, 'bomb'));
    }

  // Expande os especiais atingidos (podem disparar em cadeia)
  const hitObstacles = new Map(); // key → golpes
  // Varinha: obstáculo tocado leva um golpe direto
  if (forced) forced.forEach(([r, c]) => isObstacle(board[r][c]) && hitObstacles.set(key(r, c), 1));
  const queue = [...toClear];
  const seen = new Set();
  while (queue.length) {
    const k = queue.pop();
    if (seen.has(k)) continue;
    seen.add(k);
    const r = Math.floor(k / COLS);
    const c = k % COLS;
    const cell = board[r][c];
    if (!isPiece(cell) || created.has(k) && !forced) continue;
    let area = [];
    if (cell.s === 'row') area = Array.from({ length: COLS }, (_, i) => [r, i]);
    if (cell.s === 'col') area = Array.from({ length: ROWS }, (_, i) => [i, c]);
    if (cell.s === 'bomb') for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) area.push([r + dr, c + dc]);
    if (cell.s === 'rainbow') {
      const color = randColor();
      for (let rr = 0; rr < ROWS; rr++) for (let cc = 0; cc < COLS; cc++) if (isPiece(board[rr][cc]) && board[rr][cc].c === color) area.push([rr, cc]);
    }
    for (const [ar, ac] of area) {
      if (ar < 0 || ac < 0 || ar >= ROWS || ac >= COLS) continue;
      const ak = key(ar, ac);
      if (isObstacle(board[ar][ac])) hitObstacles.set(ak, 1);
      else if (isPiece(board[ar][ac])) {
        toClear.add(ak);
        queue.push(ak);
      }
    }
  }

  // Limpa as peças e marca os obstáculos vizinhos
  const colorsCleared = Array(MAX_COLORS).fill(0);
  for (const k of toClear) {
    const r = Math.floor(k / COLS);
    const c = k % COLS;
    const cell = board[r][c];
    if (!isPiece(cell)) continue;
    colorsCleared[cell.c]++;
    next[r][c] = created.get(k) || null;
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nc >= 0 && nr < ROWS && nc < COLS && isObstacle(board[nr][nc])) hitObstacles.set(key(nr, nc), 1);
    }
  }
  for (const [k, cell] of created) if (!toClear.has(k)) next[Math.floor(k / COLS)][k % COLS] = cell;

  // Golpeia os obstáculos (uma camada por rodada)
  const hits = [];
  for (const k of hitObstacles.keys()) {
    const r = Math.floor(k / COLS);
    const c = k % COLS;
    const ob = next[r][c];
    if (!isObstacle(ob)) continue;
    const layers = ob.ob - 1;
    hits.push({ r, c, chest: ob.chest, opened: layers <= 0 });
    next[r][c] = layers <= 0 ? null : { ...ob, ob: layers };
  }
  return { board: next, colorsCleared, hits };
}

// Troca com peça arco-íris: limpa todas da outra cor
export function rainbowCells(board, a, b) {
  const pa = board[a[0]][a[1]];
  const pb = board[b[0]][b[1]];
  const cells = [a, b];
  if (pa.s === 'rainbow' && pb.s === 'rainbow') {
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (isPiece(board[r][c])) cells.push([r, c]);
    return cells;
  }
  const color = pa.s === 'rainbow' ? pb.c : pa.c;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (isPiece(board[r][c]) && board[r][c].c === color) cells.push([r, c]);
  return cells;
}

// Gravidade: peças caem (passando pelos obstáculos) e novas entram por cima
export function collapse(board) {
  const next = clone(board);
  for (let c = 0; c < COLS; c++) {
    const slots = [];
    for (let r = 0; r < ROWS; r++) if (!isObstacle(next[r][c])) slots.push(r);
    const pieces = slots.map((r) => next[r][c]).filter(Boolean);
    const missing = slots.length - pieces.length;
    const fresh = Array.from({ length: missing }, () => newPiece());
    const column = [...fresh, ...pieces];
    slots.forEach((r, i) => {
      next[r][c] = column[i];
    });
  }
  return next;
}

// Uma jogada possível (para a dica): [[r, c], [r2, c2]] ou null
export function findMove(board) {
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      if (!isPiece(board[r][c])) continue;
      for (const [dr, dc] of [[0, 1], [1, 0]]) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= ROWS || nc >= COLS || !isPiece(board[nr][nc])) continue;
        if (board[r][c].s === 'rainbow' || board[nr][nc].s === 'rainbow') return [[r, c], [nr, nc]];
        if (findRuns(swap(board, [r, c], [nr, nc])).length) return [[r, c], [nr, nc]];
      }
    }
  return null;
}

export function hasMove(board) {
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      if (!isPiece(board[r][c])) continue;
      if (board[r][c].s === 'rainbow') return true;
      for (const [dr, dc] of [[0, 1], [1, 0]]) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= ROWS || nc >= COLS || !isPiece(board[nr][nc])) continue;
        if (findRuns(swap(board, [r, c], [nr, nc])).length) return true;
      }
    }
  return false;
}

// Embaralha as cores mantendo obstáculos e especiais
export function shuffle(board) {
  let next;
  let tries = 0;
  do {
    next = board.map((row) => row.map((cell) => (isPiece(cell) && !cell.s ? newPiece() : cell)));
    tries++;
  } while ((findRuns(next).length || !hasMove(next)) && tries < 50);
  return next;
}

export const countObstacles = (board) => board.flat().filter(isObstacle).length;
export { isPiece, isObstacle };
