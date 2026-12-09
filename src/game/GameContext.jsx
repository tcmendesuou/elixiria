import React, { createContext, useContext, useEffect, useReducer } from 'react';
import { loadSave, writeSave, clearSave } from './storage.js';
import { BASE_IDS, ITEM } from '../data/recipes.js';
import { levelFromXp, XP_RULES } from '../data/levels.js';

const SAVE_VERSION = 1;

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
    inventory: {}, // id → quantidade (base é infinita e não entra aqui)
    stations: { caldeirao: 1, estufa: 0, alambique: 0, forja: 0 }, // nível de cada estação
    lives: { count: 5, lastTs: Date.now() },
    labMisses: 0,
    createdAt: Date.now(),
  };
}

function reducer(state, action) {
  switch (action.type) {
    case 'SET_ACCOUNT':
      return { ...state, profile: { ...state.profile, account: action.account } };
    case 'SET_CHARACTER':
      return { ...state, profile: { ...state.profile, character: action.character } };
    case 'SET_SHOP_NAME':
      return { ...state, profile: { ...state.profile, shopName: action.name } };
    case 'FINISH_ONBOARDING':
      return { ...state, onboarded: true };
    case 'DISCOVER': {
      if (state.discovered.includes(action.id)) return state;
      const realm = ITEM[action.id]?.realm || 1;
      return {
        ...state,
        discovered: [...state.discovered, action.id],
        xp: state.xp + XP_RULES.discovery(realm),
        labMisses: 0,
      };
    }
    case 'LAB_MISS':
      return { ...state, labMisses: state.labMisses + 1 };
    case 'ADD_ITEMS': {
      const inv = { ...state.inventory };
      for (const [id, n] of Object.entries(action.items)) inv[id] = (inv[id] || 0) + n;
      return { ...state, inventory: inv };
    }
    case 'ADD_GOLD':
      return { ...state, gold: state.gold + action.amount };
    case 'SPEND_GOLD':
      return state.gold >= action.amount ? { ...state, gold: state.gold - action.amount } : state;
    case 'USE_HINT':
      return state.hints > 0 ? { ...state, hints: state.hints - 1 } : state;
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
    return saved && saved.version === SAVE_VERSION ? { ...newGame(), ...saved } : newGame();
  });

  useEffect(() => {
    writeSave(state);
  }, [state]);

  const level = levelFromXp(state.xp);
  return <GameContext.Provider value={{ state, dispatch, level }}>{children}</GameContext.Provider>;
}

export function useGame() {
  return useContext(GameContext);
}
