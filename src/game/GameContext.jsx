import React, { createContext, useContext, useEffect, useReducer } from 'react';
import { loadSave, writeSave, clearSave } from './storage.js';
import { BASE_IDS, ITEM, ingredientsOf } from '../data/recipes.js';
import { levelFromXp, XP_RULES } from '../data/levels.js';
import { STATIONS } from '../data/stations.js';
import { ECONOMY } from '../data/economy.js';
import { makeOrder, orderGold, missingFor, pickClient } from './orders.js';
import { CLIENT } from '../data/clients.js';
import { sectorsOf } from '../data/forest.js';
import { ROYAL, LAST_V1_REALM } from '../data/royal.js';
import { OFICINA_MAX, oficinaCfg, oficinaKey, reformStatus } from '../data/oficina.js';
import { OUTFIT, wardrobeBonus } from '../data/wardrobe.js';
import { dayKey, DAILY_REWARDS, MISSION_POOL, MISSIONS_PER_DAY, MISSIONS_FROM_LEVEL, MISSIONS_BONUS, COLLECTIONS, FEVER } from '../data/retention.js';

const SAVE_VERSION = 1;
export const LIVES_MAX = 5;
export const LIFE_MS = 20 * 60 * 1000;

export function newGame() {
  return {
    version: SAVE_VERSION,
    onboarded: false,
    profile: { account: null, character: 1, mageName: '' },
    gold: 250,
    crystals: 20,
    hints: 1,
    xp: 0,
    realm: 1,
    discovered: [...BASE_IDS], // silvestres só contam quando o jogador acha na floresta
    inventory: {}, // base é infinita e não entra aqui
    stations: { caldeirao: 1, estufa: 0, alambique: 0, forja: 0 }, // nível de cada estação
    jobs: { caldeirao: [], estufa: [], alambique: [], forja: [] }, // produções em andamento
    clients: [], // pedidos na bancada, da esquerda para a direita
    nextClientAt: 0,
    ordersServed: 0,
    oficina: { level: 1, orders: 0 }, // nível da Oficina no reino atual e pedidos entregues neste nível (prosperidade)
    wardrobe: { owned: [], equipped: {} }, // guarda-roupa: peças compradas e vestidas (1 por parte)
    forest: {}, // { reino: { setor: estrelas } }
    royal: null, // Encomenda Real em andamento: { realm, step, deadline }
    royalDone: {}, // { reino: true }
    infinite: false, // Modo Infinito (depois do último reino da v1)
    letter: null, // carta do mentor para mostrar
    lives: { count: 5, lastTs: Date.now() },
    labMisses: 0,
    // Etapa 5 — retenção
    daily: { next: 0, last: '' }, // próximo dia do daily (0 a 6) e último dia resgatado
    missions: { day: '', list: [], bonus: false }, // missões do dia
    collections: [], // coleções já resgatadas
    fever: { until: 0, offerUntil: 0, nextOfferAt: 0 }, // Febre da Loja
    boosters: { varinha: 3, embaralhar: 3 }, // ajudas da floresta (presente inicial)
    createdAt: Date.now(),
  };
}

export const feverActive = (state, now = Date.now()) => (state.fever?.until || 0) > now;

// Quanto tempo (ms) uma produção leva nesta estação (a Febre da Loja deixa 2x mais rápido)
export function jobDuration(state, station, itemId, qty, now = Date.now()) {
  const speed = (STATIONS[station].levels[state.stations[station]]?.speed || 1) * (feverActive(state, now) ? FEVER.speed : 1) * (1 + wardrobeBonus(state).speed);
  return Math.round(((ITEM[itemId].time || 10) * qty * 1000) / speed);
}

// Ouro de um pedido com os bônus (Febre e Coletar 2x), respeitando o teto de 3x
export function deliverGold(state, order, double, now = Date.now()) {
  const mult = Math.min(FEVER.maxGoldMult, 1 + (double ? 1 : 0) + (feverActive(state, now) ? FEVER.goldBonus : 0));
  return Math.round(orderGold(order, ITEM, state) * mult);
}

// ---------- Retenção ----------
export const dailyAvailable = (state, now = Date.now()) => state.onboarded && state.daily.last !== dayKey(now);

export function collectionStatus(state, col) {
  const have = col.items.filter((id) => state.discovered.includes(id)).length;
  return { have, need: col.items.length, done: have >= col.items.length, claimed: state.collections.includes(col.id) };
}

// Quantas coisas há para resgatar (bolinha no botão do Diário)
// Quantos prêmios esperando em cada aba do Diário
export function journalBadges(state, level, now = Date.now()) {
  const daily = dailyAvailable(state, now) ? 1 : 0;
  let missions = 0;
  if (level >= MISSIONS_FROM_LEVEL) {
    missions += state.missions.list.filter((m) => !m.claimed && m.progress >= m.target).length;
    if (!state.missions.bonus && state.missions.list.length && state.missions.list.every((m) => m.claimed)) missions += 1;
  }
  const collections = COLLECTIONS.filter((c) => c.realm <= state.realm && !state.collections.includes(c.id) && collectionStatus(state, c).done).length;
  return { daily, missions, collections };
}

export function journalBadge(state, level, now = Date.now()) {
  const b = journalBadges(state, level, now);
  return b.daily + b.missions + b.collections;
}

function applyReward(state, r) {
  return { ...state, gold: state.gold + (r.gold || 0), crystals: state.crystals + (r.crystals || 0), hints: state.hints + (r.hints || 0) };
}

function newMissions(level, now) {
  const pool = [...MISSION_POOL].sort(() => Math.random() - 0.5).slice(0, MISSIONS_PER_DAY);
  return { day: dayKey(now), bonus: false, list: pool.map((m) => ({ id: m.id, type: m.type, target: m.target(level), progress: 0, claimed: false })) };
}

// Soma progresso nas missões do dia
function bump(state, type, n = 1) {
  const list = state.missions?.list || [];
  if (!list.some((m) => m.type === type && m.progress < m.target)) return state;
  return {
    ...state,
    missions: { ...state.missions, list: list.map((m) => (m.type === type ? { ...m, progress: Math.min(m.target, m.progress + n) } : m)) },
  };
}

// Pode produzir? Retorna o motivo se não puder
export function canProduce(state, station, itemId, qty) {
  const lvl = state.stations[station];
  const cfg = STATIONS[station].levels[lvl];
  if (!cfg) return 'locked';
  if (state.jobs[station].length >= cfg.queues) return 'queues';
  if (qty > cfg.batch) return 'batch';
  for (const ing of ingredientsOf(itemId)) if ((state.inventory[ing] || 0) < qty) return 'ingredients';
  return null;
}

export function realmDiscoveries(state, realm = state.realm) {
  return state.discovered.filter((id) => ITEM[id].realm === realm && ITEM[id].type !== 'base').length;
}

// Requisitos para viajar ao próximo reino: Oficina no nível máximo do reino + Encomenda Real entregue
export function travelStatus(state) {
  const realm = state.realm;
  return {
    available: realm < LAST_V1_REALM,
    oficina: (state.oficina?.level || 1) >= OFICINA_MAX,
    royal: !!state.royalDone[realm],
  };
}

export function canTravel(state) {
  const s = travelStatus(state);
  return s.available && s.oficina && s.royal;
}

// Nível de estação liberado pela Oficina?
export function stationLevelAllowed(state, station, lvl) {
  const cfg = STATIONS[station]?.levels[lvl];
  return !!cfg && oficinaKey(state) >= cfg.at;
}

function addInv(inv, id, n) {
  const next = { ...inv, [id]: (inv[id] || 0) + n };
  if (next[id] <= 0) delete next[id];
  return next;
}

function tick(state, now) {
  let changed = false;
  let inventory = state.inventory;
  const jobs = { ...state.jobs };
  for (const st of Object.keys(jobs)) {
    const done = jobs[st].filter((j) => j.end <= now);
    if (done.length) {
      changed = true;
      for (const j of done) inventory = addInv(inventory, j.item, j.qty);
      jobs[st] = jobs[st].filter((j) => j.end > now);
    }
  }
  let next = changed ? { ...state, inventory, jobs } : state;

  // Vidas da floresta: volta 1 a cada 20 min
  const lv = next.lives;
  if (lv.count < LIVES_MAX && now - lv.lastTs >= LIFE_MS) {
    const gained = Math.floor((now - lv.lastTs) / LIFE_MS);
    const count = Math.min(LIVES_MAX, lv.count + gained);
    next = { ...next, lives: { count, lastTs: count >= LIVES_MAX ? now : lv.lastTs + gained * LIFE_MS } };
  }

  if (next.onboarded) {
    const level = levelFromXp(next.xp);
    // Missões novas a cada dia (a partir do nível 6)
    if (level >= MISSIONS_FROM_LEVEL && next.missions.day !== dayKey(now)) next = { ...next, missions: newMissions(level, now) };

    // Febre da Loja: oferta aparece sozinha de vez em quando
    const f = next.fever;
    if (f.offerUntil && now > f.offerUntil) {
      next = { ...next, fever: { ...f, offerUntil: 0, nextOfferAt: now + FEVER.intervalMs } };
    } else if (
      !f.offerUntil && f.until <= now && now >= f.nextOfferAt && level >= FEVER.fromLevel &&
      (next.clients.length > 0 || Object.values(next.jobs).some((q) => q.length > 0))
    ) {
      next = { ...next, fever: { ...f, offerUntil: now + FEVER.offerMs } };
    }
  }

  // Clientes chegando (um por vez)
  if (next.onboarded) {
    const level = levelFromXp(next.xp);
    if (next.clients.length < oficinaCfg(next).clients && now >= next.nextClientAt) {
      const order = makeOrder(next, level);
      next = { ...next, clients: [...next.clients, order], nextClientAt: now + 2500 };
    }
  }
  return next;
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_ACCOUNT':
      return { ...state, profile: { ...state.profile, account: action.account } };
    case 'SET_CHARACTER':
      return { ...state, profile: { ...state.profile, character: action.character } };
    case 'SET_MAGE_NAME':
      return { ...state, profile: { ...state.profile, mageName: action.name } };
    case 'LOGOUT':
      // Sai da conta e volta para as telas iniciais (o progresso da oficina fica salvo)
      return { ...state, onboarded: false, profile: { ...state.profile, account: null } };
    case 'FINISH_ONBOARDING':
      return { ...state, onboarded: true, nextClientAt: Date.now() + 1500 };
    case 'DISCOVER': {
      if (state.discovered.includes(action.id)) return state;
      const realm = ITEM[action.id]?.realm || 1;
      return bump({ ...state, discovered: [...state.discovered, action.id], xp: state.xp + XP_RULES.discovery(realm), labMisses: 0 }, 'discover');
    }
    case 'LAB_MISS':
      return { ...state, labMisses: state.labMisses + 1 };
    case 'ADD_ITEMS': {
      let inv = state.inventory;
      for (const [id, n] of Object.entries(action.items)) inv = addInv(inv, id, n);
      return { ...state, inventory: inv, discovered: learnWild(state.discovered, Object.keys(action.items)) };
    }
    case 'ADD_GOLD':
      return { ...state, gold: state.gold + action.amount };
    case 'SPEND_GOLD':
      return state.gold >= action.amount ? { ...state, gold: state.gold - action.amount } : state;
    case 'USE_HINT':
      return state.hints > 0 ? { ...state, hints: state.hints - 1 } : state;

    case 'TICK':
      return tick(state, action.now);

    case 'PRODUCE': {
      const { station, item, qty, now } = action;
      if (canProduce(state, station, item, qty)) return state;
      let inv = state.inventory;
      for (const ing of ingredientsOf(item)) inv = addInv(inv, ing, -qty);
      const queue = state.jobs[station];
      const start = now; // cada fila trabalha em paralelo
      const job = { item, qty, start, end: start + jobDuration(state, station, item, qty, now) };
      return bump({ ...state, inventory: inv, jobs: { ...state.jobs, [station]: [...queue, job] } }, 'produce', qty);
    }
    case 'ACCELERATE': {
      const { station, index, cost, now } = action;
      if (state.crystals < cost) return state;
      const queue = state.jobs[station].map((j, i) => (i === index ? { ...j, end: now } : j));
      return tick({ ...state, crystals: state.crystals - cost, jobs: { ...state.jobs, [station]: queue } }, now);
    }
    case 'BUILD_STATION': {
      const lvl = state.stations[action.station];
      const cfg = STATIONS[action.station].levels[lvl + 1];
      if (!cfg || state.gold < cfg.cost || !stationLevelAllowed(state, action.station, lvl + 1)) return state;
      return { ...state, gold: state.gold - cfg.cost, stations: { ...state.stations, [action.station]: lvl + 1 } };
    }
    case 'BUY_OUTFIT': {
      const o = OUTFIT[action.id];
      if (!o || state.wardrobe.owned.includes(o.id) || levelFromXp(state.xp) < o.mageLevel) return state;
      const gold = o.price.gold || 0;
      const crystals = o.price.crystals || 0;
      if (state.gold < gold || state.crystals < crystals) return state;
      return {
        ...state,
        gold: state.gold - gold,
        crystals: state.crystals - crystals,
        // compra e já veste
        wardrobe: { owned: [...state.wardrobe.owned, o.id], equipped: { ...state.wardrobe.equipped, [o.slot]: o.id } },
      };
    }
    case 'EQUIP_OUTFIT': {
      if (!state.wardrobe.owned.includes(action.id)) return state;
      const equipped = { ...state.wardrobe.equipped };
      if (action.on) equipped[action.slot] = action.id;
      else delete equipped[action.slot];
      return { ...state, wardrobe: { ...state.wardrobe, equipped } };
    }
    case 'REFORM_OFICINA': {
      // Reforma: paga o ouro, sobe um nível e a prosperidade (pedidos) começa de novo
      const st = reformStatus(state, levelFromXp(state.xp));
      if (!st || !st.ready) return state;
      return { ...state, gold: state.gold - st.next.gold, oficina: { level: st.next.level, orders: 0 }, letter: 'reform' };
    }

    case 'DELIVER': {
      const order = state.clients.find((c) => c.id === action.orderId);
      if (!order || missingFor(order, state.inventory).length) return state;
      let inv = state.inventory;
      for (const i of order.items) inv = addInv(inv, i.id, -i.qty);
      const gold = deliverGold(state, order, action.double, action.now);
      const discovered = order.mystery
        ? [...new Set([...state.discovered, ...order.items.map((i) => i.id)])]
        : state.discovered;
      const oficina = { ...state.oficina, orders: (state.oficina?.orders || 0) + 1 };
      const delivered = {
        ...state,
        inventory: inv,
        gold: state.gold + gold,
        xp: state.xp + Math.max(5, XP_RULES.order(gold)),
        discovered,
        oficina,
        ordersServed: state.ordersServed + 1,
        clients: state.clients.filter((c) => c.id !== order.id),
        nextClientAt: action.now + ECONOMY.clientArrivalSec * 1000,
      };
      return bump(bump(delivered, 'deliver'), 'gold', gold);
    }
    case 'REFUSE':
      return {
        ...state,
        clients: state.clients.filter((c) => c.id !== action.orderId),
        nextClientAt: action.now + ECONOMY.refuseWaitSec * 1000,
      };

    case 'ADD_CRYSTALS':
      return { ...state, crystals: state.crystals + action.amount };
    case 'SPEND_CRYSTALS':
      return state.crystals >= action.amount ? { ...state, crystals: state.crystals - action.amount } : state;
    case 'LOSE_LIFE': {
      const lv = state.lives;
      if (lv.count <= 0) return state;
      return { ...state, lives: { count: lv.count - 1, lastTs: lv.count >= LIVES_MAX ? action.now : lv.lastTs } };
    }
    case 'USE_BOOSTER': {
      const n = state.boosters?.[action.id] || 0;
      if (n <= 0) return state;
      return { ...state, boosters: { ...state.boosters, [action.id]: n - 1 } };
    }
    case 'GAIN_LIFE':
      return { ...state, lives: { ...state.lives, count: Math.min(LIVES_MAX, state.lives.count + 1) } };
    case 'REFILL_LIVES':
      if (state.crystals < action.cost) return state;
      return { ...state, crystals: state.crystals - action.cost, lives: { count: LIVES_MAX, lastTs: action.now } };
    case 'FINISH_SECTOR': {
      const { realm, sector, win, stars, items, page } = action;
      let inv = state.inventory;
      for (const [id, n] of Object.entries(items)) inv = addInv(inv, id, n);
      let next = bump({ ...state, inventory: inv, discovered: learnWild(state.discovered, Object.keys(items)) }, 'play');
      if (!win) return next;
      next = bump(next, 'sector');
      const realmProg = { ...(state.forest[realm] || {}) };
      const firstWin = !realmProg[sector];
      realmProg[sector] = Math.max(realmProg[sector] || 0, stars);
      next = { ...next, forest: { ...state.forest, [realm]: realmProg } };
      if (firstWin) {
        next.xp += XP_RULES.sectorFirstWin(realm);
        if (page && !next.discovered.includes(page)) {
          next.discovered = [...next.discovered, page];
          next.xp += XP_RULES.discovery(ITEM[page].realm);
          next = bump(next, 'discover');
        } else if (page) next.gold += 50;
      }
      return next;
    }

    case 'ROYAL_START': {
      const cfg = ROYAL[state.realm];
      if (!cfg || state.royal || state.royalDone[state.realm]) return state;
      return { ...state, royal: { realm: state.realm, step: 0, deadline: action.now + cfg.hours * 3600000 } };
    }
    case 'ROYAL_RESTART': {
      if (!state.royal) return state;
      const cfg = ROYAL[state.royal.realm];
      return { ...state, royal: { ...state.royal, deadline: action.now + cfg.hours * 3600000 } };
    }
    case 'ROYAL_DELIVER': {
      const r = state.royal;
      if (!r || action.now > r.deadline) return state;
      const cfg = ROYAL[r.realm];
      const items = cfg.steps[r.step];
      if (missingFor({ items }, state.inventory).length) return state;
      let inv = state.inventory;
      for (const i of items) inv = addInv(inv, i.id, -i.qty);
      const xp = state.xp + XP_RULES.royalStep(r.realm);
      if (r.step + 1 < cfg.steps.length) return { ...state, inventory: inv, xp, royal: { ...r, step: r.step + 1 } };
      // Última etapa: recompensa e reino concluído
      return {
        ...state, inventory: inv, xp, royal: null,
        gold: state.gold + cfg.gold, crystals: state.crystals + cfg.crystals,
        royalDone: { ...state.royalDone, [r.realm]: true },
        infinite: r.realm >= LAST_V1_REALM ? true : state.infinite,
        letter: r.realm >= LAST_V1_REALM ? 'infinite' : null,
      };
    }
    case 'TRAVEL': {
      if (!canTravel(state)) return state;
      const realm = state.realm + 1;
      // Oficina nova no próximo reino (as estações vão junto, no nível em que estão)
      return { ...state, realm, oficina: { level: 1, orders: 0 }, clients: [], nextClientAt: action.now + 2000, letter: `realm${realm}` };
    }
    // ---------- Etapa 5 — retenção ----------
    case 'DAILY_CLAIM': {
      if (!dailyAvailable(state, action.now)) return state;
      const r = DAILY_REWARDS[state.daily.next];
      return { ...applyReward(state, r), daily: { next: (state.daily.next + 1) % DAILY_REWARDS.length, last: dayKey(action.now) } };
    }
    case 'MISSION_CLAIM': {
      const m = state.missions.list[action.index];
      if (!m || m.claimed || m.progress < m.target) return state;
      const cfg = MISSION_POOL.find((p) => p.id === m.id);
      const list = state.missions.list.map((x, i) => (i === action.index ? { ...x, claimed: true } : x));
      return { ...applyReward(state, cfg.reward), missions: { ...state.missions, list } };
    }
    case 'MISSIONS_BONUS_CLAIM': {
      const ms = state.missions;
      if (ms.bonus || !ms.list.length || !ms.list.every((m) => m.claimed)) return state;
      return { ...applyReward(state, MISSIONS_BONUS), missions: { ...ms, bonus: true } };
    }
    case 'COLLECTION_CLAIM': {
      const col = COLLECTIONS.find((c) => c.id === action.id);
      if (!col || !collectionStatus(state, col).done || state.collections.includes(col.id)) return state;
      return { ...state, crystals: state.crystals + col.reward, collections: [...state.collections, col.id] };
    }
    case 'FEVER_START': {
      // Febre começa: 10 min de produção 2x e +100% de ouro. O que já está produzindo também acelera.
      const now = action.now;
      const jobs = {};
      for (const [st, q] of Object.entries(state.jobs)) {
        jobs[st] = q.map((j) => (j.end > now ? { ...j, end: now + Math.round((j.end - now) / FEVER.speed) } : j));
      }
      const until = now + FEVER.durationMs;
      return { ...state, jobs, fever: { until, offerUntil: 0, nextOfferAt: until + FEVER.intervalMs } };
    }
    case 'FEVER_DISMISS':
      return { ...state, fever: { ...state.fever, offerUntil: 0, nextOfferAt: action.now + FEVER.intervalMs } };

    case 'CLOSE_LETTER':
      return { ...state, letter: null };

    case 'LOAD_SAVE':
      // Troca o progresso deste celular pelo da nuvem
      return hydrate(action.state);

    case 'RESET':
      clearSave();
      return newGame();
    default:
      return state;
  }
}

// Silvestre (ingrediente da floresta) conta como descoberto na primeira vez que o jogador pega
function learnWild(discovered, ids) {
  const add = ids.filter((id) => ITEM[id]?.type === 'silvestre' && !discovered.includes(id));
  return add.length ? [...discovered, ...add] : discovered;
}

// Junta um save (local ou da nuvem) com os valores padrão de um jogo novo
function hydrate(saved) {
  const base = newGame();
  if (!saved || saved.version !== SAVE_VERSION) return { ...base, fever: { ...base.fever, nextOfferAt: Date.now() + FEVER.firstDelayMs } };
  const merged = { ...base, ...saved, jobs: { ...base.jobs, ...(saved.jobs || {}) }, stations: { ...base.stations, ...(saved.stations || {}) } };
  // Saves de antes da Oficina: a prosperidade da vila vira pedidos da Oficina nível 1
  if (!saved.oficina) merged.oficina = { level: 1, orders: Math.round((saved.prosperity?.[merged.realm] || 0) / 6) };
  delete merged.prosperity;
  // Estações construídas pelas regras antigas: a Oficina sobe até o nível que libera cada uma
  for (const [id, lv] of Object.entries(merged.stations || {})) {
    for (let n = 1; n <= lv; n++) {
      const at = STATIONS[id]?.levels[n]?.at;
      if (at && Math.floor(at / 10) === merged.realm && at % 10 > merged.oficina.level) merged.oficina = { ...merged.oficina, level: at % 10 };
    }
  }
  merged.profile = { ...base.profile, ...(saved.profile || {}) };
  merged.wardrobe = { ...base.wardrobe, ...(saved.wardrobe || {}) };
  delete merged.profile.shopName;
  // A primeira oferta da Febre só aparece uns minutos depois de abrir o jogo
  const fever = { ...base.fever, ...(saved.fever || {}), offerUntil: 0 };
  fever.nextOfferAt = Math.max(fever.nextOfferAt, Date.now() + FEVER.firstDelayMs);
  // Pedidos de saves antigos com clientes que não existem mais (Merlin, Luna...) ganham um cliente novo do reino
  const clients = [];
  for (const c of merged.clients || []) clients.push(CLIENT[c.client] ? c : { ...c, client: pickClient({ ...merged, clients }) });
  // Saves antigos: silvestres que o jogador já teve (presente do mestre, estoque ou setores vencidos) passam a contar
  const had = Object.keys(merged.inventory || {});
  for (const [realm, prog] of Object.entries(merged.forest || {}))
    for (const s of sectorsOf(Number(realm))) if (prog[s.sector]) had.push(...s.drops);
  const discovered = learnWild(merged.discovered || base.discovered, had);
  return { ...merged, fever, clients, discovered };
}

const GameContext = createContext(null);

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, () => hydrate(loadSave()));

  useEffect(() => {
    writeSave(state);
  }, [state]);

  // Relógio do jogo: termina produções e traz clientes (funciona com o app fechado, pelo horário)
  useEffect(() => {
    const id = setInterval(() => dispatch({ type: 'TICK', now: Date.now() }), 1000);
    return () => clearInterval(id);
  }, []);

  const level = levelFromXp(state.xp);
  return <GameContext.Provider value={{ state, dispatch, level }}>{children}</GameContext.Provider>;
}

export function useGame() {
  return useContext(GameContext);
}
