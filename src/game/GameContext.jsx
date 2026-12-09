import React, { createContext, useContext, useEffect, useReducer } from 'react';
import { loadSave, writeSave, clearSave } from './storage.js';
import { BASE_IDS, ITEM, ingredientsOf } from '../data/recipes.js';
import { levelFromXp, XP_RULES } from '../data/levels.js';
import { STATIONS } from '../data/stations.js';
import { ECONOMY } from '../data/economy.js';
import { makeOrder, orderGold, missingFor } from './orders.js';
import { ROYAL, TRAVEL_DISCOVERIES, LAST_V1_REALM } from '../data/royal.js';

const SAVE_VERSION = 1;
export const LIVES_MAX = 5;
export const LIFE_MS = 20 * 60 * 1000;

export function newGame() {
  return {
    version: SAVE_VERSION,
    onboarded: false,
    profile: { account: null, character: 1, shopName: '' },
    gold: 250,
    crystals: 20,
    hints: 1,
    xp: 0,
    realm: 1,
    discovered: [...BASE_IDS],
    // Presente do mestre: alguns silvestres até a floresta chegar
    inventory: { semente: 5, orvalho: 3, penugem: 2 }, // base é infinita e não entra aqui
    stations: { caldeirao: 1, estufa: 0, alambique: 0, forja: 0 }, // nível de cada estação
    jobs: { caldeirao: [], estufa: [], alambique: [], forja: [] }, // produções em andamento
    clients: [], // pedidos na bancada, da esquerda para a direita
    nextClientAt: 0,
    ordersServed: 0,
    prosperity: { 1: 0 },
    forest: {}, // { reino: { setor: estrelas } }
    royal: null, // Encomenda Real em andamento: { realm, step, deadline }
    royalDone: {}, // { reino: true }
    infinite: false, // Modo Infinito (depois do último reino da v1)
    letter: null, // carta do mentor para mostrar
    lives: { count: 5, lastTs: Date.now() },
    labMisses: 0,
    createdAt: Date.now(),
  };
}

// Quanto tempo (ms) uma produção leva nesta estação
export function jobDuration(state, station, itemId, qty) {
  const speed = STATIONS[station].levels[state.stations[station]]?.speed || 1;
  return Math.round(((ITEM[itemId].time || 10) * qty * 1000) / speed);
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

// Requisitos para viajar ao próximo reino
export function travelStatus(state) {
  const realm = state.realm;
  const need = TRAVEL_DISCOVERIES[realm];
  return {
    available: realm < LAST_V1_REALM,
    discoveries: { have: realmDiscoveries(state), need: need || 0 },
    prosperity: (state.prosperity[realm] || 0) >= ECONOMY.prosperityGoal,
    royal: !!state.royalDone[realm],
  };
}

export function canTravel(state) {
  const s = travelStatus(state);
  return s.available && s.discoveries.have >= s.discoveries.need && s.prosperity && s.royal;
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

  // Clientes chegando (um por vez)
  if (next.onboarded) {
    const level = levelFromXp(next.xp);
    if (next.clients.length < ECONOMY.maxClients(level) && now >= next.nextClientAt) {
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
    case 'SET_SHOP_NAME':
      return { ...state, profile: { ...state.profile, shopName: action.name } };
    case 'LOGOUT':
      // Sai da conta e volta para as telas iniciais (o progresso da oficina fica salvo)
      return { ...state, onboarded: false, profile: { ...state.profile, account: null } };
    case 'FINISH_ONBOARDING':
      return { ...state, onboarded: true, nextClientAt: Date.now() + 1500 };
    case 'DISCOVER': {
      if (state.discovered.includes(action.id)) return state;
      const realm = ITEM[action.id]?.realm || 1;
      return { ...state, discovered: [...state.discovered, action.id], xp: state.xp + XP_RULES.discovery(realm), labMisses: 0 };
    }
    case 'LAB_MISS':
      return { ...state, labMisses: state.labMisses + 1 };
    case 'ADD_ITEMS': {
      let inv = state.inventory;
      for (const [id, n] of Object.entries(action.items)) inv = addInv(inv, id, n);
      return { ...state, inventory: inv };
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
      const job = { item, qty, start, end: start + jobDuration(state, station, item, qty) };
      return { ...state, inventory: inv, jobs: { ...state.jobs, [station]: [...queue, job] } };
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
      if (!cfg || state.gold < cfg.cost) return state;
      return { ...state, gold: state.gold - cfg.cost, stations: { ...state.stations, [action.station]: lvl + 1 } };
    }

    case 'DELIVER': {
      const order = state.clients.find((c) => c.id === action.orderId);
      if (!order || missingFor(order, state.inventory).length) return state;
      let inv = state.inventory;
      for (const i of order.items) inv = addInv(inv, i.id, -i.qty);
      const gold = orderGold(order, ITEM, state.realm) * (action.double ? 2 : 1);
      const discovered = order.mystery
        ? [...new Set([...state.discovered, ...order.items.map((i) => i.id)])]
        : state.discovered;
      const realm = state.realm;
      const prosperity = { ...state.prosperity, [realm]: Math.min(ECONOMY.prosperityGoal, (state.prosperity[realm] || 0) + ECONOMY.prosperityPerOrder) };
      return {
        ...state,
        inventory: inv,
        gold: state.gold + gold,
        xp: state.xp + Math.max(5, XP_RULES.order(gold)),
        discovered,
        prosperity,
        ordersServed: state.ordersServed + 1,
        clients: state.clients.filter((c) => c.id !== order.id),
        nextClientAt: action.now + ECONOMY.clientArrivalSec * 1000,
      };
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
    case 'GAIN_LIFE':
      return { ...state, lives: { ...state.lives, count: Math.min(LIVES_MAX, state.lives.count + 1) } };
    case 'REFILL_LIVES':
      if (state.crystals < action.cost) return state;
      return { ...state, crystals: state.crystals - action.cost, lives: { count: LIVES_MAX, lastTs: action.now } };
    case 'FINISH_SECTOR': {
      const { realm, sector, win, stars, items, page } = action;
      let inv = state.inventory;
      for (const [id, n] of Object.entries(items)) inv = addInv(inv, id, n);
      let next = { ...state, inventory: inv };
      if (!win) return next;
      const realmProg = { ...(state.forest[realm] || {}) };
      const firstWin = !realmProg[sector];
      realmProg[sector] = Math.max(realmProg[sector] || 0, stars);
      next = { ...next, forest: { ...state.forest, [realm]: realmProg } };
      if (firstWin) {
        next.xp += XP_RULES.sectorFirstWin(realm);
        if (page && !next.discovered.includes(page)) {
          next.discovered = [...next.discovered, page];
          next.xp += XP_RULES.discovery(ITEM[page].realm);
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
      return { ...state, realm, prosperity: { ...state.prosperity, [realm]: 0 }, clients: [], nextClientAt: action.now + 2000, letter: `realm${realm}` };
    }
    case 'CLOSE_LETTER':
      return { ...state, letter: null };

    case 'RESET':
      clearSave();
      return newGame();
    default:
      return state;
  }
}

const GameContext = createContext(null);

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, () => {
    const saved = loadSave();
    const base = newGame();
    if (!saved || saved.version !== SAVE_VERSION) return base;
    return { ...base, ...saved, jobs: { ...base.jobs, ...(saved.jobs || {}) }, stations: { ...base.stations, ...(saved.stations || {}) } };
  });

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
