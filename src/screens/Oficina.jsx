import React, { useState } from 'react';
import Art from '../components/Art.jsx';
import { useGame } from '../game/GameContext.jsx';
import useNow, { formatTime } from '../game/useNow.js';
import { orderGold, missingFor } from '../game/orders.js';
import { STATIONS } from '../data/stations.js';
import { ITEM } from '../data/recipes.js';
import { XP_RULES } from '../data/levels.js';
import StationPanel from './StationPanel.jsx';
import { OrderSheet, OrdersListSheet, RewardSheet, itemLabel } from './OrderPanels.jsx';
import RoyalPanel, { RoyalBanner } from './RoyalPanel.jsx';
import { ECONOMY } from '../data/economy.js';
import { t, itemName } from '../i18n/index.js';

function Station({ id, size = 96, onOpen, style }) {
  const { state, level } = useGame();
  const now = useNow();
  const st = STATIONS[id];
  const lvl = state.stations[id] || 0;
  const jobs = state.jobs[id] || [];
  let status;
  if (lvl === 0) {
    if (state.realm < st.unlock.realm) status = t('oficina.lockedRealm', { n: st.unlock.realm });
    else if (level < st.unlock.mageLevel) status = t('oficina.lockedLevel', { n: st.unlock.mageLevel });
    else status = t('oficina.build');
  } else if (jobs.length) {
    const j = jobs.reduce((a, b) => (a.end < b.end ? a : b));
    status = `${j.qty} ${itemName(ITEM[j.item])} · ${formatTime((j.end - now) / 1000)}`;
  } else status = t('oficina.idle');
  const job = jobs.length ? jobs.reduce((a, b) => (a.end < b.end ? a : b)) : null;
  const pct = job ? Math.min(100, ((now - job.start) / (job.end - job.start)) * 100) : 0;
  return (
    <button type="button" onClick={() => onOpen(id)} className={`absolute -translate-x-1/2 flex flex-col items-center gap-0.5 ${lvl === 0 ? 'opacity-70' : ''}`} style={{ width: Math.max(size, 100), ...style }}>
      <Art src={`stations/${id}-${Math.max(lvl, 1)}.png`} label={st.pt} className="drop-shadow-[0_10px_8px_rgba(0,0,0,0.55)]" style={{ width: size, height: size * 0.84 }} rounded="rounded-[20px]" />
      <span className="text-sm font-semibold bg-[#0B0818aa] rounded-full px-2.5 py-0.5">{st.pt}</span>
      {job && <div className="h-1.5 rounded bg-[#2B2452] overflow-hidden" style={{ width: size }}><div className="h-full bg-verde" style={{ width: `${pct}%` }} /></div>}
      <span className="text-xs text-[#E4DEFF] bg-[#0B0818aa] rounded-full px-2 truncate max-w-full">{status}</span>
    </button>
  );
}

// A estação só aparece na cena quando já foi construída ou já pode ser construída
function stationVisible(id, state, level) {
  if ((state.stations[id] || 0) > 0) return true;
  const u = STATIONS[id].unlock;
  return state.realm >= u.realm && level >= u.mageLevel;
}

// Posição de cada estação no chão da oficina (% da cena)
const SPOTS = {
  caldeirao: { left: '64%', top: '32%', size: 160 },
  estufa: { left: '24%', top: '34%', size: 104 },
  alambique: { left: '30%', top: '18%', size: 104 },
  forja: { left: '74%', top: '16%', size: 104 },
};

export default function Oficina() {
  const { state, dispatch, level } = useGame();
  const [panel, setPanel] = useState(null); // { kind: 'station'|'order'|'list', id }
  const [reward, setReward] = useState(null); // { order, gold, xp }

  const askDeliver = (order) => {
    const gold = orderGold(order, ITEM, state.realm);
    setPanel(null);
    setReward({ order, gold, xp: Math.max(5, XP_RULES.order(gold)) });
  };
  const collect = (double) => {
    dispatch({ type: 'DELIVER', orderId: reward.order.id, double, now: Date.now() });
    setReward(null);
  };
  const refuse = (order) => {
    dispatch({ type: 'REFUSE', orderId: order.id, now: Date.now() });
    setPanel(null);
  };
  const tapClient = (order) => {
    if (missingFor(order, state.inventory).length === 0) askDeliver(order);
    else setPanel({ kind: 'order', id: order.id });
  };

  const openOrder = panel?.kind === 'order' ? state.clients.find((c) => c.id === panel.id) : null;
  const readyCount = state.clients.filter((c) => missingFor(c, state.inventory).length === 0).length;
  // A oficina fica mais bonita com a prosperidade do reino (3 estágios de arte)
  const pros = (state.prosperity[state.realm] || 0) / ECONOMY.prosperityGoal;
  const stage = pros >= 0.67 ? 3 : pros >= 0.34 ? 2 : 1;

  return (
    <div className="relative flex flex-col flex-grow px-3.5 pt-1 min-h-0">
      {/* Fundo da oficina (cai para o estágio 1 se a arte do estágio ainda não existir) */}
      <img
        src={`/assets/scenes/oficina-${stage}.webp`}
        onError={(e) => { if (!e.currentTarget.src.endsWith('oficina-1.webp')) e.currentTarget.src = '/assets/scenes/oficina-1.webp'; }}
        alt=""
        draggable={false}
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0B081888] via-[#0B081833] to-[#0B081866] pointer-events-none" />

      <div className="relative z-10 flex items-center">
        <span className="text-sm font-semibold text-[#F3E6FF] bg-[#0B0818aa] rounded-full px-3 py-1.5 truncate">{state.profile.shopName}</span>
      </div>

      {/* Estações no chão da oficina */}
      {Object.keys(SPOTS).filter((id) => stationVisible(id, state, level)).map((id) => (
        <Station key={id} id={id} size={SPOTS[id].size} style={{ left: SPOTS[id].left, top: SPOTS[id].top }} onOpen={(sid) => setPanel({ kind: 'station', id: sid })} />
      ))}

      {state.royal && (
        <div className="relative z-10 mt-2"><RoyalBanner onOpen={() => setPanel({ kind: 'royal' })} /></div>
      )}

      {/* Bancada: clientes atrás do balcão (chegando da esquerda para a direita), mago do lado de cá */}
      <div className="relative mt-auto -mx-3.5 h-[250px] shrink-0">
        <div className="absolute left-0 right-0 bottom-[52px] flex items-end gap-0.5 pl-[90px] pr-[64px] overflow-x-auto">
          {state.clients.map((c, idx) => {
            const ready = missingFor(c, state.inventory).length === 0;
            return (
              <button key={c.id} type="button" onClick={() => tapClient(c)} className="flex flex-col items-center gap-1 w-[80px] shrink-0">
                {/* Pedido no pergaminho */}
                <div className="relative w-[80px] h-[97px] drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)]">
                  <img src={`/assets/ui/pedido-${(idx % 4) + 1}.webp`} alt="" draggable={false} className="absolute inset-0 w-full h-full object-fill" />
                  <span className="absolute left-[56%] top-[44%] bg-[#5B2A86] text-white text-[11px] font-bold rounded-full px-1.5 leading-[16px]">
                    {c.items.reduce((a, i) => a + i.qty, 0)}×
                  </span>
                  <span className="absolute left-[7%] right-[7%] top-[62%] bottom-[5%] flex flex-col items-center justify-center text-center text-[#4A2A0E] text-[11px] font-bold leading-[1.1] overflow-hidden">
                    {c.items.map((i) => <span key={i.id} className="truncate max-w-full">{i.qty} {itemLabel(c, i.id)}</span>)}
                  </span>
                  {ready && <span className="absolute top-[2%] right-[2%] w-4 h-4 rounded-full bg-verde border-2 border-white" aria-label={t('order.ready')} />}
                </div>
                <Art src={`clients/${c.client}.png`} label="Cliente" className="w-[72px] h-[96px]" rounded="rounded-t-[36px] rounded-b-[8px]" />
              </button>
            );
          })}
        </div>
        <img src="/assets/scenes/bancada.webp" alt="" draggable={false} className="absolute inset-x-0 bottom-0 w-full h-[78px] object-cover object-top pointer-events-none" />
        {/* Mascote em cima do balcão: dorme sem clientes, comemora quando dá pra entregar */}
        <img
          src={`/assets/mascot/${state.clients.length === 0 ? 'dormindo' : readyCount > 0 ? 'feliz' : 'padrao'}.webp`}
          alt="Mascote"
          draggable={false}
          className="absolute right-0 bottom-[34px] w-[64px] h-auto pointer-events-none drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)]"
        />
        {/* Mago do lado de cá do balcão, de costas, atendendo */}
        <img
          src={`/assets/characters/aprendiz-${state.profile.character}/costas-lado.webp`}
          onError={(e) => { if (!e.currentTarget.src.includes('aprendiz-1/')) e.currentTarget.src = '/assets/characters/aprendiz-1/costas-lado.webp'; }}
          alt="Mago na bancada"
          draggable={false}
          className="absolute left-[-6px] bottom-[-70px] h-[250px] w-auto object-contain pointer-events-none z-[5]"
        />
      </div>

      {panel?.kind === 'station' && <StationPanel station={panel.id} onClose={() => setPanel(null)} />}
      {openOrder && <OrderSheet order={openOrder} onClose={() => setPanel(null)} onDeliver={askDeliver} onRefuse={refuse} />}
      {panel?.kind === 'list' && <OrdersListSheet onClose={() => setPanel(null)} onDeliver={askDeliver} onRefuse={refuse} />}
      {reward && <RewardSheet reward={reward} onCollect={collect} />}
      {panel?.kind === 'royal' && <RoyalPanel onClose={() => setPanel(null)} />}
    </div>
  );
}
