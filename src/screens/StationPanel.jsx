import React, { useState } from 'react';
import Art from '../components/Art.jsx';
import { useGame, canProduce, jobDuration, stationLevelAllowed } from '../game/GameContext.jsx';
import { keyLabel } from '../data/oficina.js';
import useNow, { formatTime } from '../game/useNow.js';
import { ITEMS } from '../data/items.js';
import { ITEM, ingredientsOf } from '../data/recipes.js';
import { STATIONS } from '../data/stations.js';
import { ECONOMY } from '../data/economy.js';
import { t, itemName } from '../i18n/index.js';

const A = (p) => `/assets/${p}`;

// Botão feito com uma arte (o ícone já vem desenhado na esquerda) e o texto por cima
function ImgButton({ src, ratio, textLeft = '34%', onClick, disabled, children, className = '', textClass = 'text-white' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`relative shrink-0 active:scale-[0.96] transition-transform disabled:opacity-45 ${className}`}
      style={{ aspectRatio: ratio }}
    >
      <img src={A(src)} alt="" draggable={false} className="absolute inset-0 w-full h-full" />
      <span className={`absolute top-0 bottom-0 right-[5%] flex items-center justify-center font-bold leading-tight text-center drop-shadow-[0_1px_0_rgba(0,0,0,0.45)] ${textClass}`} style={{ left: textLeft }}>
        {children}
      </span>
    </button>
  );
}

// Cabeçalho com a cena da oficina e a estação em cima do círculo de pedra
function Hero({ station, lvl, title, subtitle, onClose }) {
  const st = STATIONS[station];
  const img = station === 'caldeirao' ? `stations/caldeirao-painel-${Math.max(1, lvl)}.webp` : `stations/${station}-${Math.max(1, lvl)}.png`;
  return (
    <div className="relative">
      <div className="relative w-full aspect-[650/300] overflow-hidden rounded-t-[22px]">
        <img src={A('stations/painel-fundo.webp')} alt="" draggable={false} className="absolute inset-0 w-full h-full object-cover object-bottom" />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#2E1430] to-transparent" />
        <Art src={img} label={st.pt} className="absolute left-1/2 -translate-x-1/2 bottom-[8%] w-[42%] h-[62%] drop-shadow-[0_8px_8px_rgba(0,0,0,0.5)]" rounded="rounded-2xl" />
      </div>
      <div className="relative -mt-7 px-3 flex items-end gap-2.5">
        <span className="w-[62px] h-[62px] shrink-0 rounded-full border-[3px] border-ouro bg-[#3A1540] overflow-hidden flex items-center justify-center shadow-lg">
          <Art src={`stations/icone-${station}.png`} label="" className="w-full h-full" rounded="rounded-full" />
        </span>
        <div className="flex flex-col pb-0.5 min-w-0">
          <h2 className="text-[22px] font-black text-[#FBE7B5] leading-tight drop-shadow-[0_2px_0_rgba(0,0,0,0.6)]">{title}</h2>
          <span className="text-[13px] text-[#E4DEFF] truncate">{subtitle}</span>
        </div>
      </div>
      <img src={A('ui/ornamento-linha.webp')} alt="" draggable={false} className="block mx-auto mt-1.5 w-[70%] h-auto opacity-90" />
    </div>
  );
}

// Moldura do painel (sobe de baixo, por cima da tela)
// O X (direita) e o botão de evoluir (esquerda) ficam fixos nos cantos; só o conteúdo rola
function Frame({ onClose, corner = null, overlay = null, children }) {
  return (
    <div className="absolute inset-0 z-30 flex flex-col">
      <button type="button" aria-label="Fechar" className="absolute inset-0 bg-[#0B0818cc]" onClick={onClose} />
      <div style={{ marginBottom: 'calc(var(--sab) + 6px)' }} className="relative mt-auto max-h-[92%] mx-1.5 rounded-[24px] border-[3px] border-[#D69A3A] bg-gradient-to-b from-[#3A1844] to-[#24102C] shadow-[0_0_0_2px_#5A2A18,0_-8px_24px_rgba(0,0,0,0.5)] flex flex-col min-h-0">
        <div className="flex flex-col overflow-y-auto no-scrollbar min-h-0 rounded-[21px]">{children}</div>
        <button type="button" onClick={onClose} aria-label="Fechar" className="absolute z-20 top-2 right-2 w-11 h-11">
          <img src={A('ui/botao-fechar.webp')} alt="" draggable={false} className="w-full h-full" />
        </button>
        {corner}
        {overlay}
      </div>
    </div>
  );
}

// Botão quadrado de evoluir (canto superior esquerdo), com bolinha quando já dá para evoluir
function EvolveCorner({ ready, onClick }) {
  return (
    <button type="button" onClick={onClick} aria-label={t('station.evolveTitle')} className="absolute z-20 top-2 left-2 w-11 h-11 rounded-xl border-2 border-ouro overflow-hidden shadow-[0_2px_0_#A86A10]">
      <img src={A('ui/seta-evoluir.webp')} alt="" draggable={false} className="w-full h-full object-cover" />
      {ready && <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#E11D48] border-2 border-white" />}
    </button>
  );
}

// Caixa de evolução: o que melhora e o que precisa
function EvolveBox({ station, lvl, onClose }) {
  const { state, dispatch } = useGame();
  const st = STATIONS[station];
  const cur = st.levels[lvl];
  const next = st.levels[lvl + 1];
  const allowed = stationLevelAllowed(state, station, lvl + 1);
  const goldOk = state.gold >= next.cost;
  const Line = ({ ok, text }) => (
    <div className="flex items-center gap-2 text-[14px]">
      <span className={`w-5 h-5 shrink-0 rounded-full flex items-center justify-center text-[11px] font-bold ${ok ? 'bg-verde text-[#04261A]' : 'bg-[#14081A] border border-[#5A2A6A]'}`}>{ok ? '✓' : ''}</span>
      <span className={ok ? 'text-white' : 'text-[#C9B8F0]'}>{text}</span>
    </div>
  );
  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center px-4 bg-[#0B0818bb] rounded-[21px]">
      <div className="w-full rounded-[20px] border-2 border-ouro bg-gradient-to-b from-[#4A2058] to-[#2A1236] p-3.5 flex flex-col gap-2.5 shadow-[0_8px_24px_rgba(0,0,0,0.6)]">
        <div className="flex items-center justify-between">
          <span className="text-[17px] font-bold text-ouro">{t('station.evolveTo', { s: st.pt, n: lvl + 1 })}</span>
          <button type="button" onClick={onClose} aria-label="Fechar" className="w-9 h-9"><img src={A('ui/botao-fechar.webp')} alt="" className="w-full h-full" /></button>
        </div>
        <div className="rounded-xl bg-[#1E0F26] px-3 py-2 flex flex-col gap-1 text-[13px] text-[#E9D8FF]">
          <span>{t('station.evolveQueues', { a: cur.queues, b: next.queues })}</span>
          <span>{t('station.evolveBatch', { a: cur.batch, b: next.batch })}</span>
          <span>{t('station.evolveSpeed', { a: Math.round((cur.speed - 1) * 100), b: Math.round((next.speed - 1) * 100) })}</span>
        </div>
        <span className="text-[14px] font-bold text-white">{t('station.evolveNeed')}</span>
        <Line ok={allowed} text={t('station.evolveOficina', { k: keyLabel(next.at) })} />
        <Line ok={goldOk} text={t('reform.reqGold', { n: next.cost.toLocaleString('pt-BR') })} />
        <ImgButton
          src="ui/botao-evoluir.webp"
          ratio="566/80"
          textLeft="17%"
          className="w-full mt-1"
          textClass="text-[15px] text-[#FBE7B5]"
          disabled={!allowed || !goldOk}
          onClick={() => { dispatch({ type: 'BUILD_STATION', station }); onClose(); }}
        >
          {t('station.upgrade', { n: lvl + 1, cost: next.cost.toLocaleString('pt-BR') })}
        </ImgButton>
      </div>
    </div>
  );
}

function SectionTitle({ children, right }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-[15px] font-bold text-ouro">{children}</span>
      {right}
    </div>
  );
}

export default function StationPanel({ station, onClose }) {
  const { state, dispatch, level } = useGame();
  const now = useNow();
  const [evolve, setEvolve] = useState(false); // caixa de evoluir aberta
  const st = STATIONS[station];
  const lvl = state.stations[station];
  const cfg = st.levels[lvl];
  const nextCfg = st.levels[lvl + 1];

  // Ainda não construída
  if (!cfg) {
    const first = st.levels[1];
    const allowed = stationLevelAllowed(state, station, 1);
    return (
      <Frame onClose={onClose}>
        <Hero station={station} lvl={1} title={st.pt} subtitle={t('station.notBuilt')} onClose={onClose} />
        <div className="px-3 pt-2 pb-4 flex flex-col gap-3 items-center">
          {!allowed && first && <p className="text-center text-[#E4DEFF]">{t('oficina.lockedOficina', { k: keyLabel(first.at) })}</p>}
          {allowed && first && (
            <ImgButton
              src="ui/botao-evoluir.webp"
              ratio="566/80"
              textLeft="18%"
              className="w-full"
              textClass="text-[16px] text-[#FBE7B5]"
              disabled={state.gold < first.cost}
              onClick={() => dispatch({ type: 'BUILD_STATION', station })}
            >
              {t('station.build', { cost: first.cost.toLocaleString('pt-BR') })}
            </ImgButton>
          )}
        </div>
      </Frame>
    );
  }

  const recipes = ITEMS.filter((it) => it.station === station && state.discovered.includes(it.id));
  const jobs = state.jobs[station];
  const freeQueues = cfg.queues - jobs.length;
  const lockedQueues = nextCfg ? Math.max(0, nextCfg.queues - cfg.queues) : 0;

  const canEvolve = !!nextCfg && stationLevelAllowed(state, station, lvl + 1) && state.gold >= nextCfg.cost;
  return (
    <Frame
      onClose={onClose}
      corner={nextCfg ? <EvolveCorner ready={canEvolve} onClick={() => setEvolve(true)} /> : null}
      overlay={evolve && nextCfg ? <EvolveBox station={station} lvl={lvl} onClose={() => setEvolve(false)} /> : null}
    >
      <Hero station={station} lvl={lvl} title={`${st.pt} · ${t('station.level', { n: lvl })}`} subtitle={t('station.info2', { q: cfg.queues, b: cfg.batch })} onClose={onClose} />

      <div className="px-3 pt-2 pb-4 flex flex-col gap-3">
        {/* Produzindo */}
        <div className="flex flex-col gap-2">
          <SectionTitle>{t('station.producing')}</SectionTitle>
          {jobs.map((j, i) => {
            const left = (j.end - now) / 1000;
            const pct = Math.min(100, ((now - j.start) / (j.end - j.start)) * 100);
            const cost = Math.max(1, Math.ceil(left / 60 / ECONOMY.crystalsPerMinutes));
            return (
              <div key={i} className="flex items-center gap-2.5 rounded-2xl border-2 border-[#5A2A6A] bg-[#2A1236] p-2">
                <span className="w-12 h-12 shrink-0 rounded-xl border-2 border-[#D69A3A] bg-[#1A0A20] flex items-center justify-center">
                  <Art src={`items/${j.item}.png`} label={itemName(ITEM[j.item])} className="w-10 h-10 text-[9px]" rounded="rounded-lg" />
                </span>
                <div className="flex flex-col gap-1.5 flex-grow min-w-0">
                  <span className="text-[14px] font-bold text-white truncate">
                    {j.qty} {itemName(ITEM[j.item])} · {formatTime(left)}
                  </span>
                  <div className="h-2.5 rounded-full bg-[#14081A] border border-[#5A2A6A] overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-[#22C55E] to-[#4ADE80]" style={{ width: `${pct}%` }} />
                  </div>
                </div>
                <ImgButton
                  src="ui/botao-acelerar.webp"
                  ratio="151/64"
                  className="w-[84px]"
                  textClass="text-[13px] text-white"
                  disabled={state.crystals < cost}
                  onClick={() => dispatch({ type: 'ACCELERATE', station, index: i, cost, now: Date.now() })}
                >
                  <span className="inline-flex items-center gap-0.5">{cost}<img src={A('ui/cristais.webp')} alt="cristais" className="w-4 h-4 object-contain" /></span>
                </ImgButton>
              </div>
            );
          })}
          {Array.from({ length: freeQueues }).map((_, i) => (
            <div key={`f${i}`} className="rounded-2xl border-2 border-dashed border-[#6A3A7A] p-3 text-center text-sm text-[#C9B8F0]">{t('station.freeQueue')}</div>
          ))}
        </div>

        {/* Receitas */}
        <div className="flex flex-col gap-2">
          <SectionTitle>
            {t('station.recipesShort')}
          </SectionTitle>
          {recipes.length === 0 && <p className="text-sm text-[#C9B8F0]">{t('station.noRecipes')}</p>}
          {recipes.map((it) => <RecipeRow key={it.id} it={it} station={station} max={cfg.batch} />)}
        </div>

      </div>
    </Frame>
  );
}

// Uma receita da estação: quantidade própria (− n +) e botão Produzir menor, embaixo
function RecipeRow({ it, station, max }) {
  const { state, dispatch } = useGame();
  const [qty, setQty] = useState(1);
  const st = STATIONS[station];
  const reason = canProduce(state, station, it.id, qty);
  const ings = ingredientsOf(it.id);
  const recipeText = it.type === 'fusao' ? `${itemName(ITEM[it.a])} + ${itemName(ITEM[it.b])}` : `${itemName(ITEM[it.a])} → ${st.pt}`;
  return (
    <div className="flex flex-col gap-1.5 rounded-2xl border-2 border-[#5A2A6A] bg-[#2A1236] px-2 py-2">
      <div className="flex items-center gap-2.5">
        <span className="relative w-12 h-12 shrink-0">
          <img src={A('ui/cartao-pergaminho.webp')} alt="" draggable={false} className="absolute inset-0 w-full h-full" />
          <Art src={`items/${it.id}.png`} label={itemName(it)} className="absolute inset-[14%] w-[72%] h-[72%] text-[9px]" rounded="rounded-lg" />
        </span>
        <div className="flex flex-col flex-grow min-w-0">
          <span className="text-[15px] font-bold text-white truncate">
            {itemName(it)} <span className="text-xs font-semibold text-[#C9B8F0]">({t('station.stock', { n: state.inventory[it.id] || 0 })})</span>
          </span>
          <span className="text-[12px] text-[#C9B8F0] truncate">{recipeText} · {formatTime(jobDuration(state, station, it.id, qty) / 1000)}</span>
          {ings.length > 0 && (
            <span className={`text-[11px] truncate ${reason === 'ingredients' ? 'text-[#FCA5A5]' : 'text-[#C9B8F0]'}`}>
              {ings.map((g) => `${itemName(ITEM[g])} ${state.inventory[g] || 0}/${qty}`).join(' · ')}
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center justify-end gap-2">
        <div className="flex items-center rounded-full bg-[#14081A] border border-[#5A2A6A]">
          <button type="button" aria-label="Menos" onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-9 h-8 text-lg font-bold text-white">−</button>
          <span className="w-7 text-center text-[15px] font-bold text-white">{qty}</span>
          <button type="button" aria-label="Mais" onClick={() => setQty((q) => Math.min(max, q + 1))} className="w-9 h-8 text-lg font-bold text-white">+</button>
        </div>
        {reason === 'ingredients' ? (
          <ImgButton src="ui/botao-indisponivel.webp" ratio="170/61" textLeft="38%" className="w-[84px]" textClass="text-[11px] text-[#E9D8FF]" disabled>
            {t('station.missingShort')}
          </ImgButton>
        ) : (
          <ImgButton
            src="ui/botao-produzir.webp"
            ratio="170/62"
            textLeft="38%"
            className="w-[84px]"
            textClass="text-[12px] text-[#04261A] !drop-shadow-none"
            disabled={!!reason}
            onClick={() => dispatch({ type: 'PRODUCE', station, item: it.id, qty, now: Date.now() })}
          >
            {t('station.produce')}
          </ImgButton>
        )}
      </div>
    </div>
  );
}
