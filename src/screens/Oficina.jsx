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

function Station({ id, size = 96, onOpen }) {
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
    <button type="button" onClick={() => onOpen(id)} className={`flex flex-col items-center gap-1 ${lvl === 0 ? 'opacity-55' : ''}`} style={{ width: Math.max(size, 100) }}>
      <Art src={`stations/${id}-${Math.max(lvl, 1)}.png`} label={st.pt} style={{ width: size, height: size }} rounded="rounded-[20px]" />
      <span className="text-sm font-semibold">{st.pt}</span>
      {job && <div className="h-1.5 rounded bg-[#2B2452] overflow-hidden" style={{ width: size }}><div className="h-full bg-verde" style={{ width: `${pct}%` }} /></div>}
      <span className="text-xs text-texto2 truncate max-w-full">{status}</span>
    </button>
  );
}

export default function Oficina() {
  const { state, dispatch } = useGame();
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
 <Art src={`scenes/oficina-${stage}.png`} label="" className="absolute inset-0 w-full h-full opacity-35 !object-cover" rounded="rounded-none" />

      <div className="relative flex justify-between items-center">
        <button type="button" className="bg-magia text-white rounded-full px-3.5 py-2 text-sm font-semibold">{t('oficina.fever')}</button>
        <span className="text-sm text-texto2 truncate px-2">{state.profile.shopName}</span>
        <button type="button" onClick={() => setPanel({ kind: 'list' })} className="relative bg-painel border border-borda rounded-full px-3.5 py-2 text-sm font-semibold">
          {t('oficina.orders')} ({state.clients.length})
          {readyCount > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-verde border-2 border-noite" />}
        </button>
      </div>

      <div className="relative flex justify-center mt-2">
        <Station id="caldeirao" size={130} onOpen={(id) => setPanel({ kind: 'station', id })} />
      </div>
      <div className="relative flex justify-between mt-3">
        <Station id="estufa" size={88} onOpen={(id) => setPanel({ kind: 'station', id })} />
        <Station id="alambique" size={88} onOpen={(id) => setPanel({ kind: 'station', id })} />
        <Station id="forja" size={88} onOpen={(id) => setPanel({ kind: 'station', id })} />
      </div>

      {state.royal && (
        <div className="relative mt-3"><RoyalBanner onOpen={() => setPanel({ kind: 'royal' })} /></div>
      )}

      {/* Clientes chegando da esquerda para a direita */}
      <div className="relative flex justify-start gap-3 items-end mt-auto px-1 overflow-x-auto pt-2">
        {state.clients.map((c) => {
          const ready = missingFor(c, state.inventory).length === 0;
          return (
            <button key={c.id} type="button" onClick={() => tapClient(c)} className="flex flex-col items-center gap-1.5 w-[96px] shrink-0">
              <div className="relative bg-white text-[#2A1E4A] rounded-xl px-2 py-1.5 text-[12px] font-semibold leading-tight text-center">
                {c.items.map((i) => `${i.qty} ${itemLabel(c, i.id)}`).join(' + ')}
                {ready && <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-verde border-2 border-white" aria-label={t('order.ready')} />}
              </div>
              <Art src={`clients/${c.client}.png`} label="Cliente" className="w-[84px] h-[100px]" rounded="rounded-t-[42px] rounded-b-[14px]" />
            </button>
          );
        })}
      </div>

      {/* Bancada com o mago e o mascote */}
      <div className="relative flex items-end gap-2.5 bg-[#5B3A1E] border-t-[6px] border-[#7A5230] rounded-t-[10px] -mx-3.5 px-4 pt-2 h-[88px] box-border">
        <Art src={`characters/aprendiz-${state.profile.character}.png`} label="Mago na bancada" className="w-[84px] h-[80px]" rounded="rounded-t-[40px]" />
        <Art src="mascot/dormindo.png" label="Mascote" className="w-[54px] h-[44px]" rounded="rounded-[20px]" />
        <span className="ml-auto mb-3.5 text-[13px] text-[#F3E6C4]">{t('oficina.counter')}</span>
      </div>

      {panel?.kind === 'station' && <StationPanel station={panel.id} onClose={() => setPanel(null)} />}
      {openOrder && <OrderSheet order={openOrder} onClose={() => setPanel(null)} onDeliver={askDeliver} onRefuse={refuse} />}
      {panel?.kind === 'list' && <OrdersListSheet onClose={() => setPanel(null)} onDeliver={askDeliver} onRefuse={refuse} />}
      {reward && <RewardSheet reward={reward} onCollect={collect} />}
      {panel?.kind === 'royal' && <RoyalPanel onClose={() => setPanel(null)} />}
    </div>
  );
}
