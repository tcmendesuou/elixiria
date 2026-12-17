import React, { useState, useRef } from 'react';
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

function Station({ id, w, onOpen, style, solid }) {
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
  // Estação animada enquanto trabalha (quando existe a animação daquele nível)
  const anim = job && ANIMATED[`${id}-${lvl}`];
  // O ponto (left/top) é onde a estação encosta no chão; a arte fica em cima e os textos embaixo
  return (
    <div className="absolute pointer-events-none" style={{ width: `${w}%`, ...style }}>
      <button type="button" onClick={() => onOpen(id)} aria-label={st.pt} className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-full pointer-events-auto ${lvl === 0 && !solid ? 'opacity-40' : ''}`} style={{ aspectRatio: '1 / 0.94' }}>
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

const ANIMATED = {
  'caldeirao-1': 'stations/caldeirao-1-anim.webp',
  'caldeirao-2': 'stations/caldeirao-2-anim.webp',
  'caldeirao-3': 'stations/caldeirao-3-anim.webp',
  'estufa-1': 'stations/estufa-1-anim.webp',
  'estufa-2': 'stations/estufa-2-anim.webp',
  'estufa-3': 'stations/estufa-3-anim.webp',
  'alambique-1': 'stations/alambique-1-anim.webp',
  'alambique-2': 'stations/alambique-2-anim.webp',
  'alambique-3': 'stations/alambique-3-anim.webp',
};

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
  '1-1': { caldeirao: [81.3, 66.5, 31], estufa: [23, 65.9, 37], alambique: [50.2, 52.4, 35] },
  '1-2': { caldeirao: [81.3, 66.5, 31], estufa: [23, 65.9, 37], alambique: [50.2, 52.4, 35] },
  '1-3': { caldeirao: [81.3, 66.5, 31], estufa: [23, 65.9, 37], alambique: [50.2, 52.4, 35] },
  '2-1': { caldeirao: [82.4, 69.4, 30], estufa: [33.5, 71, 31], alambique: [55.4, 60.5, 31] },
  '2-2': { caldeirao: [52.7, 68, 31], estufa: [80.1, 56.9, 33], alambique: [23.1, 56.6, 35] },
  '2-3': { caldeirao: [82.7, 66.5, 28], estufa: [49.2, 67.3, 32], alambique: [45.8, 42.7, 32] },
  // Reino 3 · Grutas de Cristal
  '3-1': { caldeirao: [30.6, 67.1, 33], estufa: [44.3, 44.9, 34], alambique: [76.3, 59.9, 42] },
  '3-2': { caldeirao: [30.6, 67.1, 33], estufa: [44.3, 44.9, 34], alambique: [76.3, 59.9, 42] },
  '3-3': { caldeirao: [30.6, 67.1, 33], estufa: [44.3, 44.9, 34], alambique: [76.3, 59.9, 42] },
};
// ---------- Modo de ajuste das estações (só no npm run dev) ----------
// Arraste a bolinha de cada estação até o chão, ajuste a largura e toque em Copiar.
// O texto copiado é a linha que vai no SCENES acima.
const EDIT_ON = import.meta.env.DEV;
const EDIT_KEY = 'elixiria_scene_edit';
const loadEdits = () => { try { return JSON.parse(localStorage.getItem(EDIT_KEY)) || {}; } catch { return {}; } };
const saveEdits = (e) => { try { localStorage.setItem(EDIT_KEY, JSON.stringify(e)); } catch { /* sem storage */ } };
const r1 = (n) => Math.round(n * 10) / 10;
const sceneLine = (key, sp) => `'${key}': { ${Object.keys(sp).map((id) => `${id}: [${sp[id].map(r1).join(', ')}]`).join(', ')} },`;

function SceneEditor({ sceneKey: key, setScene, spots, sel, setSel, onChange, onReset, onClose }) {
  const [copied, setCopied] = useState(false);
  const line = sceneLine(key, spots);
  const copy = () => {
    const done = () => { setCopied(true); setTimeout(() => setCopied(false), 1500); };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(line).then(done, () => {});
    else { const ta = document.getElementById('scene-line'); ta?.select(); try { document.execCommand('copy'); done(); } catch { /* copie à mão */ } }
  };
  const w = spots[sel]?.[2] ?? 0;
  const setW = (d) => onChange(sel, [spots[sel][0], spots[sel][1], Math.max(8, Math.min(70, w + d))]);
  return (
    <div className="absolute left-2 right-2 top-1 z-40 rounded-xl border-2 border-ouro bg-[#1A0F2Ef2] p-2 flex flex-col gap-1.5 text-[12px] text-white shadow-lg">
      <div className="flex items-center gap-1.5">
        <b className="text-ouro">📐 Ajustar cena {key}</b>
        <div className="flex-grow" />
        <button type="button" onClick={onReset} className="rounded bg-[#5B2A86] px-2 py-0.5">Restaurar</button>
        <button type="button" onClick={onClose} className="rounded bg-[#5B2A86] px-2 py-0.5">Fechar</button>
      </div>
      {/* Trocar de oficina sem precisar jogar até ela */}
      <div className="flex items-center gap-1 flex-wrap">
        <span className="text-[#C9B8F0]">Cena:</span>
        {Object.keys(SCENES).map((k) => (
          <button key={k} type="button" onClick={() => setScene(k)} className={`rounded px-1.5 py-0.5 ${k === key ? 'bg-ouro text-[#4A1E5A] font-bold' : 'bg-[#3A2050]'}`}>{k}</button>
        ))}
      </div>
      <div className="flex items-center gap-1.5">
        {Object.keys(spots).map((id) => (
          <button key={id} type="button" onClick={() => setSel(id)} className={`rounded px-2 py-0.5 ${sel === id ? 'bg-ouro text-[#4A1E5A] font-bold' : 'bg-[#3A2050]'}`}>{STATIONS[id].pt}</button>
        ))}
      </div>
      <div className="flex items-center gap-1.5">
        <span>Tamanho: <b>{r1(w)}</b></span>
        <button type="button" onClick={() => setW(-1)} className="w-7 rounded bg-[#3A2050] font-bold">−</button>
        <button type="button" onClick={() => setW(1)} className="w-7 rounded bg-[#3A2050] font-bold">+</button>
        <span className="text-[#C9B8F0]">x {r1(spots[sel]?.[0] ?? 0)} · y {r1(spots[sel]?.[1] ?? 0)}</span>
      </div>
      <div className="flex items-center gap-1.5">
        <textarea id="scene-line" readOnly value={line} rows={2} className="flex-grow rounded bg-black/40 p-1 text-[10px] font-mono resize-none" />
        <button type="button" onClick={copy} className="rounded bg-verde text-[#04261A] font-bold px-2 py-1">{copied ? 'Copiado!' : 'Copiar'}</button>
      </div>
    </div>
  );
}

// Bolinha arrastável no ponto do chão de cada estação
function EditHandle({ id, p, selected, sceneRef, onSelect, onMove }) {
  const drag = (e) => {
    e.preventDefault();
    onSelect(id);
    const move = (ev) => {
      const r = sceneRef.current.getBoundingClientRect();
      onMove(id, [((ev.clientX - r.left) / r.width) * 100, ((ev.clientY - r.top) / r.height) * 100, p[2]]);
    };
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  return (
    <>
      <div className={`absolute border-2 border-dashed pointer-events-none ${selected ? 'border-ouro' : 'border-white/50'}`} style={{ left: `${p[0] - p[2] / 2}%`, width: `${p[2]}%`, bottom: `${100 - p[1]}%`, aspectRatio: '1 / 0.94' }} />
      <button
        type="button"
        onPointerDown={drag}
        className={`absolute z-30 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full border-[3px] pointer-events-auto touch-none ${selected ? 'bg-ouro border-white' : 'bg-[#E11D48] border-white'}`}
        style={{ left: `${p[0]}%`, top: `${p[1]}%` }}
        aria-label={`Mover ${STATIONS[id].pt}`}
      />
    </>
  );
}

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
  const [editScene, setEditScene] = useState(null); // cena escolhida no modo de ajuste
  const [editing, setEditing] = useState(false);
  const key = (editing && editScene) || sceneKey(state.realm, lvlOf);
  // Modo de ajuste (só no npm run dev)
  const sceneRef = useRef(null);
  const [edits, setEdits] = useState(() => (EDIT_ON ? loadEdits() : {}));
  const [editSel, setEditSel] = useState('caldeirao');
  const spots = (EDIT_ON && edits[key]) || SCENES[key];
  const changeSpot = (id, v) => {
    const next = { ...edits, [key]: { ...spots, [id]: v } };
    setEdits(next); saveEdits(next);
  };
  const resetScene = () => { const next = { ...edits }; delete next[key]; setEdits(next); saveEdits(next); };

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
          <div className={editing ? '[&_*]:!pointer-events-none' : ''}>
            {Object.keys(spots).filter((id) => editing || stationVisible(id, state)).map((id) => (
              <Station key={id} id={id} w={spots[id][2]} solid={editing} style={{ left: `${spots[id][0] - spots[id][2] / 2}%`, top: `${spots[id][1]}%` }} onOpen={(sid) => setPanel({ kind: 'station', id: sid })} />
            ))}
          </div>
        </div>
      </div>
      {/* Modo de ajuste: camada própria, por cima do balcão, mascote e aprendiz.
          As estações continuam atrás deles (igual ao jogo); só as bolinhas e o contorno ficam na frente. */}
      {editing && (
        <div className="absolute inset-0 z-[25] overflow-hidden pointer-events-none" style={{ containerType: 'size' }}>
          <div ref={sceneRef} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ width: `max(100cqw, calc(100cqh * ${BG_RATIO}))`, aspectRatio: `${BG_RATIO}` }}>
            {Object.keys(spots).map((id) => (
              <EditHandle key={id} id={id} p={spots[id]} selected={editSel === id} sceneRef={sceneRef} onSelect={setEditSel} onMove={changeSpot} />
            ))}
          </div>
        </div>
      )}

      {EDIT_ON && !editing && (
        <button type="button" onClick={() => setEditing(true)} className="absolute z-30 left-2 top-[46%] w-9 h-9 rounded-full bg-[#1A0F2Ee6] border-2 border-ouro text-[16px]" aria-label="Ajustar estações">📐</button>
      )}
      {editing && (
        <SceneEditor sceneKey={key} setScene={setEditScene} spots={spots} sel={editSel} setSel={setEditSel} onChange={changeSpot} onReset={resetScene} onClose={() => { setEditing(false); setEditScene(null); }} />
      )}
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
