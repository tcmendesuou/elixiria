import React, { useState } from 'react';
import Art from '../components/Art.jsx';
import { useGame, deliverGold, feverActive, journalBadge, stationLevelAllowed } from '../game/GameContext.jsx';
import useNow, { formatTime } from '../game/useNow.js';
import { missingFor } from '../game/orders.js';
import { STATIONS } from '../data/stations.js';
import { ITEM } from '../data/recipes.js';
import { XP_RULES } from '../data/levels.js';
import StationPanel from './StationPanel.jsx';
import { OrderSheet, OrdersListSheet, RewardSheet, itemLabel } from './OrderPanels.jsx';
import RoyalPanel, { RoyalBanner } from './RoyalPanel.jsx';
import { oficinaLevel, keyLabel, reformStatus } from '../data/oficina.js';
import { WARDROBE_FROM_REALM } from '../data/wardrobe.js';
import { REALMS } from '../data/realms.js';
import { t, itemName } from '../i18n/index.js';

function Station({ id, w, onOpen, style }) {
  const { state } = useGame();
  const now = useNow();
  const st = STATIONS[id];
  const lvl = state.stations[id] || 0;
  const jobs = state.jobs[id] || [];
  let status;
  if (lvl === 0) {
    status = stationLevelAllowed(state, id, 1) ? t('oficina.build') : t('oficina.lockedOficina', { k: keyLabel(st.levels[1].at) });
  } else if (jobs.length) {
    const j = jobs.reduce((a, b) => (a.end < b.end ? a : b));
    status = `${j.qty} ${itemName(ITEM[j.item])} · ${formatTime((j.end - now) / 1000)}`;
  } else status = t('oficina.idle');
  const job = jobs.length ? jobs.reduce((a, b) => (a.end < b.end ? a : b)) : null;
  const pct = job ? Math.min(100, ((now - job.start) / (job.end - job.start)) * 100) : 0;
  // Caldeirão animado enquanto cozinha (só existe a animação do nível 1 por enquanto)
  const anim = job && ANIMATED[`${id}-${lvl}`];
  // O ponto (left/top) é onde a estação encosta no chão; a arte fica em cima e os textos embaixo
  return (
    <div className="absolute pointer-events-none" style={{ width: `${w}%`, ...style }}>
      <button type="button" onClick={() => onOpen(id)} aria-label={st.pt} className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-full pointer-events-auto ${lvl === 0 ? 'opacity-40' : ''}`} style={{ aspectRatio: '1 / 0.94' }}>
        {anim ? (
          <img src={`/assets/${anim}`} alt={st.pt} draggable={false} className="absolute inset-0 w-full h-full object-contain object-bottom drop-shadow-[0_10px_8px_rgba(0,0,0,0.55)]" />
        ) : (
          <Art src={`stations/${id}-${Math.max(lvl, 1)}.png`} label={st.pt} className="absolute inset-0 w-full h-full !object-bottom drop-shadow-[0_10px_8px_rgba(0,0,0,0.55)]" rounded="rounded-[20px]" />
        )}
      </button>
      <button type="button" onClick={() => onOpen(id)} className="absolute top-1 left-1/2 -translate-x-1/2 flex flex-col items-center gap-0.5 pointer-events-auto" style={{ width: 'max(100%, 96px)' }}>
        <span className="text-sm font-semibold bg-[#0B0818aa] rounded-full px-2.5 py-0.5">{st.pt}</span>
        {job && <div className="h-1.5 w-[80%] rounded bg-[#2B2452] overflow-hidden"><div className="h-full bg-verde" style={{ width: `${pct}%` }} /></div>}
        <span className="text-xs text-[#E4DEFF] bg-[#0B0818aa] rounded-full px-2 truncate max-w-full">{status}</span>
      </button>
    </div>
  );
}

const ANIMATED = { 'caldeirao-1': 'stations/caldeirao-1-anim.gif' };

// A estação só aparece na cena quando já foi construída ou já pode ser construída
function stationVisible(id, state) {
  if ((state.stations[id] || 0) > 0) return true;
  return stationLevelAllowed(state, id, 1);
}

// Fundo de cada Oficina (reino-nível) e onde cada estação encosta no chão, em % DA IMAGEM.
// x/y = ponto no chão (centro dos pés da estação), w = largura da estação em % da largura da imagem.
// Assim a estação fica sempre no mesmo lugar da arte, em qualquer tamanho de celular.
const BG_RATIO = 941 / 1672;
const SCENES = {
  '1-1': { caldeirao: [68, 60, 34], estufa: [21, 52, 36], alambique: [44, 53, 22] },
  '1-2': { caldeirao: [68, 60, 34], estufa: [21, 52, 36], alambique: [44, 53, 22] },
  '1-3': { caldeirao: [68, 60, 34], estufa: [21, 52, 36], alambique: [44, 53, 22] },
  '2-1': { caldeirao: [72, 62, 34], estufa: [27, 56, 36], alambique: [50, 57, 22] },
  '2-2': { caldeirao: [56, 62, 34], estufa: [21, 56, 36], alambique: [83, 58, 22] },
  '2-3': { caldeirao: [60, 63, 34], estufa: [24, 57, 36], alambique: [84, 59, 22] },
};
const sceneKey = (realm, lvl) => (SCENES[`${realm}-${lvl}`] ? `${realm}-${lvl}` : SCENES[`2-${lvl}`] ? `2-${lvl}` : '1-1');

export default function Oficina({ onJournal, onReform, onWardrobe }) {
  const { state, dispatch, level } = useGame();
  const [panel, setPanel] = useState(null); // { kind: 'station'|'order'|'list', id }
  const [reward, setReward] = useState(null); // { order, gold, xp }

  const askDeliver = (order) => {
    const gold = deliverGold(state, order, false);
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
  const now = useNow();
  // Pergaminhos diminuem um pouco quando há 4 ou 5 clientes, para caberem no balcão
  const scrollW = state.clients.length <= 3 ? 68 : state.clients.length === 4 ? 56 : 44;
  const fever = feverActive(state, now);
  const badge = journalBadge(state, level, now);
  const readyCount = state.clients.filter((c) => missingFor(c, state.inventory).length === 0).length;
  const reformReady = !!reformStatus(state, level)?.ready;
  // Cada reino tem sua oficina, que fica mais bonita a cada reforma (3 níveis)
  const lvlOf = oficinaLevel(state);
  const key = sceneKey(state.realm, lvlOf);
  const spots = SCENES[key];

  return (
    <div className="relative flex flex-col flex-grow px-3.5 pt-1 min-h-0">
      {/* Cena: a imagem cobre a tela (corta as sobras pelo centro) e as estações vivem DENTRO dela */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ containerType: 'size' }}>
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ width: `max(100cqw, calc(100cqh * ${BG_RATIO}))`, aspectRatio: `${BG_RATIO}` }}>
          <img
            src={`/assets/scenes/oficina-${key}.webp`}
            onError={(e) => { if (!e.currentTarget.src.endsWith('oficina-1-1.webp')) e.currentTarget.src = '/assets/scenes/oficina-1-1.webp'; }}
            alt=""
            draggable={false}
            className="absolute inset-0 w-full h-full"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0B081866] via-transparent to-[#0B081844]" />
          {/* Estações no chão da oficina */}
          {Object.keys(spots).filter((id) => stationVisible(id, state)).map((id) => (
            <Station key={id} id={id} w={spots[id][2]} style={{ left: `${spots[id][0] - spots[id][2] / 2}%`, top: `${spots[id][1]}%` }} onOpen={(sid) => setPanel({ kind: 'station', id: sid })} />
          ))}
        </div>
      </div>

      <div className="relative z-10 flex items-start gap-2">
        {/* Reino atual (número e nome) */}
        <span className="text-sm font-semibold text-[#F3E6FF] bg-[#0B0818aa] rounded-full px-3 py-1.5 truncate">{t('oficina.realm', { n: state.realm, name: REALMS.find((r) => r.id === state.realm)?.pt || '' })}</span>
        <div className="flex-grow" />
        {fever && (
          <span className="text-sm font-bold text-white bg-gradient-to-r from-[#FF8A3D] to-[#C2410C] rounded-full px-3 py-1.5 shrink-0">
            {t('fever.active', { t: formatTime((state.fever.until - now) / 1000) })}
          </span>
        )}
        {/* Diário do mago (presentes, missões e coleções) e, embaixo dele, Reformar Oficina */}
        <div className="flex flex-col items-center gap-2 shrink-0 self-start">
          <button type="button" onClick={onJournal} aria-label={t('diario.title')} className="relative">
            <Art src="ui/diario.png" label="Diário" className="w-[48px] h-[48px]" rounded="rounded-2xl" />
            {badge > 0 && (
              <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-[#E11D48] text-white text-xs font-bold flex items-center justify-center border-2 border-noite">{badge}</span>
            )}
          </button>
          <button type="button" onClick={onReform} aria-label={t('reform.title')} className="relative">
            <img src="/assets/ui/reforma.webp" alt="" draggable={false} className="w-[50px] h-[50px] object-contain" />
            {reformReady && <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-verde border-2 border-noite" />}
          </button>
          {/* Guarda-roupa: abre a partir do reino 2 */}
          {state.realm >= WARDROBE_FROM_REALM && (
            <button type="button" onClick={onWardrobe} aria-label={t('wardrobe.title')} className="relative w-[50px] h-[50px]">
              <Art src="ui/guarda-roupa.webp" label="👗" className="w-full h-full text-[22px]" rounded="rounded-full" />
            </button>
          )}
        </div>
      </div>

      {state.royal && (
        <div className="relative z-10 mt-2"><RoyalBanner onOpen={() => setPanel({ kind: 'royal' })} /></div>
      )}

      {/* Bancada: pedidos em cima do balcão (chegando da esquerda para a direita), mago do lado de cá */}
      <div className="relative mt-auto -mx-3.5 h-[200px] shrink-0">
        <div className="absolute z-[3] left-0 right-0 bottom-[52px] flex items-end gap-0.5 overflow-x-auto pt-2" style={{ paddingLeft: state.clients.length > 3 ? 100 : 116, paddingRight: 56 }}>
          {state.clients.map((c, idx) => {
            const ready = missingFor(c, state.inventory).length === 0;
            return (
              <button key={c.id} type="button" onClick={() => tapClient(c)} className="flex flex-col items-center shrink-0" style={{ width: scrollW }}>
                {/* Pedido no pergaminho */}
                <div className="relative drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)]" style={{ width: scrollW, height: scrollW * 1.2, fontSize: scrollW / 7 }}>
                  <img src={`/assets/ui/pedido-${(idx % 4) + 1}.webp`} alt="" draggable={false} className="absolute inset-0 w-full h-full object-fill" />
                  {/* Retrato do cliente no lugar do selo do pergaminho */}
                  <img
                    src={`/assets/clients/${c.client}.webp`}
                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    alt=""
                    draggable={false}
                    className="absolute left-1/2 -translate-x-1/2 top-0 w-[40%] aspect-square rounded-full border-2 border-[#D69A3A] bg-[#3A1540] object-cover shadow"
                  />
                  <span className="absolute left-[56%] top-[44%] bg-[#5B2A86] text-white text-[1em] font-bold rounded-full px-1 leading-[1.4]">
                    {c.items.reduce((a, i) => a + i.qty, 0)}×
                  </span>
                  <span className="absolute left-[7%] right-[7%] top-[62%] bottom-[5%] flex flex-col items-center justify-center text-center text-[#4A2A0E] text-[0.95em] font-bold leading-[1.1] overflow-hidden">
                    {c.items.map((i) => <span key={i.id} className="truncate max-w-full">{i.qty} {itemLabel(c, i.id)}</span>)}
                  </span>
                  {ready && <span className="absolute top-[2%] right-[2%] w-4 h-4 rounded-full bg-verde border-2 border-white" aria-label={t('order.ready')} />}
                </div>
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
          className="absolute z-[4] right-0 bottom-[48px] w-[78px] h-auto pointer-events-none drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)]"
          style={{ transform: 'scaleX(-1)' }}
        />
        {/* Mago do lado de cá do balcão, de frente */}
        <img
          src={`/assets/characters/aprendiz-${state.profile.character}/neutro.webp`}
          onError={(e) => { if (!e.currentTarget.src.includes('aprendiz-1/')) e.currentTarget.src = '/assets/characters/aprendiz-1/neutro.webp'; }}
          alt="Mago na bancada"
          draggable={false}
          className="absolute left-[-6px] bottom-[-60px] h-[220px] w-auto object-contain pointer-events-none z-[5]"
        />
        {/* Nome do mago, embaixo do personagem */}
        <span className="absolute z-[6] left-[6px] bottom-[6px] max-w-[120px] truncate text-sm font-bold text-[#F3E6FF] bg-[#0B0818cc] border border-[#D69A3A] rounded-full px-3 py-0.5 pointer-events-none">{state.profile.mageName || t('mage.default')}</span>
      </div>

      {panel?.kind === 'station' && <StationPanel station={panel.id} onClose={() => setPanel(null)} />}
      {openOrder && <OrderSheet order={openOrder} onClose={() => setPanel(null)} onDeliver={askDeliver} onRefuse={refuse} />}
      {panel?.kind === 'list' && <OrdersListSheet onClose={() => setPanel(null)} onDeliver={askDeliver} onRefuse={refuse} />}
      {reward && <RewardSheet reward={reward} onCollect={collect} onCancel={() => setReward(null)} />}
      {panel?.kind === 'royal' && <RoyalPanel onClose={() => setPanel(null)} />}
    </div>
  );
}
