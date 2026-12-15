import React from 'react';
import Sheet from '../components/Sheet.jsx';
import Button from '../components/Button.jsx';
import { useGame, travelStatus } from '../game/GameContext.jsx';
import { OFICINA, oficinaLevel, oficinaCfg, reformStatus, keyLabel, OFICINA_MAX } from '../data/oficina.js';
import { STATIONS, STATION_ORDER } from '../data/stations.js';
import { REALMS } from '../data/realms.js';
import { t } from '../i18n/index.js';

const TIER = ['', 'reform.tier1', 'reform.tier2', 'reform.tier3'];

function Req({ ok, text }) {
  return (
    <div className="flex items-center gap-2 text-[15px]">
      <span className={`w-6 h-6 shrink-0 rounded-full flex items-center justify-center text-xs font-bold ${ok ? 'bg-verde text-[#04261A]' : 'bg-[#14081A] border border-[#5A2A6A]'}`}>{ok ? '✓' : ''}</span>
      <span className={ok ? 'text-white' : 'text-[#C9B8F0]'}>{text}</span>
    </div>
  );
}

// O que um nível da Oficina libera (estações e clientes)
function unlocksOf(realm, lvl) {
  const key = realm * 10 + lvl;
  const cfg = OFICINA[realm][lvl - 1];
  const list = [];
  for (const id of STATION_ORDER) {
    STATIONS[id].levels.forEach((l, n) => {
      if (l && l.at === key) list.push(n === 1 ? t('reform.unlockStation', { s: STATIONS[id].pt }) : t('reform.unlockStationLevel', { s: STATIONS[id].pt, n }));
    });
  }
  list.push(t('reform.unlockClients', { c: t(TIER[lvl]), m: Math.round((cfg.mult - 1) * 100) }));
  list.push(t('reform.unlockCounter', { n: cfg.clients }));
  return list;
}

// Tela "Reformar Oficina": nível atual, prosperidade (pedidos) e o que falta para a próxima reforma
export default function ReformPanel({ onClose }) {
  const { state, dispatch, level } = useGame();
  const lvl = oficinaLevel(state);
  const cfg = oficinaCfg(state);
  const st = reformStatus(state, level);
  const realmName = REALMS.find((r) => r.id === state.realm)?.pt;
  const nextRealm = REALMS.find((r) => r.id === state.realm + 1);
  const travel = travelStatus(state);
  const pct = st ? Math.round((st.orders.have / st.orders.need) * 100) : 100;

  return (
    <Sheet title={t('reform.title')} subtitle={t('reform.subtitle', { r: realmName, n: lvl, max: OFICINA_MAX })} onClose={onClose}>
      <div className="flex items-center gap-3">
        <img src="/assets/ui/reforma.webp" alt="" className="w-[72px] h-[72px] object-contain shrink-0" />
        <div className="flex flex-col gap-1.5 flex-grow min-w-0">
          <div className="flex justify-between items-baseline">
            <span className="font-bold text-white">{t('reform.prosperity')}</span>
            <span className="text-sm font-bold text-[#E9D8FF]">{st ? `${st.orders.have}/${st.orders.need}` : t('reform.max')}</span>
          </div>
          <div className="h-3 rounded-full bg-[#14081A] border border-[#5A2A6A] overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-[#22C55E] to-[#4ADE80]" style={{ width: `${pct}%` }} />
          </div>
          <span className="text-xs text-[#C9B8F0]">{t('reform.now', { c: t(TIER[lvl]), m: Math.round((cfg.mult - 1) * 100), n: cfg.clients })}</span>
        </div>
      </div>

      {st ? (
        <>
          <div className="rounded-2xl border border-[#5A2A6A] bg-[#2A1236] px-3.5 py-3 flex flex-col gap-2">
            <span className="font-bold text-ouro">{t('reform.needTitle', { k: keyLabel(state.realm * 10 + st.next.level) })}</span>
            <Req ok={st.mage.ok} text={t('reform.reqMage', { n: st.mage.need, have: st.mage.have })} />
            <Req ok={st.orders.ok} text={t('reform.reqOrders', { n: st.orders.need, have: st.orders.have })} />
            <Req ok={st.gold.ok} text={t('reform.reqGold', { n: st.gold.need.toLocaleString('pt-BR') })} />
          </div>
          <div className="rounded-2xl border border-[#5A2A6A] bg-[#2A1236] px-3.5 py-3 flex flex-col gap-1.5">
            <span className="font-bold text-white">{t('reform.unlocks')}</span>
            {unlocksOf(state.realm, st.next.level).map((u) => <span key={u} className="text-sm text-[#E9D8FF]">• {u}</span>)}
          </div>
          <Button disabled={!st.ready} onClick={() => { dispatch({ type: 'REFORM_OFICINA' }); onClose(); }}>
            {t('reform.button', { n: st.next.gold.toLocaleString('pt-BR') })}
          </Button>
        </>
      ) : (
        <div className="rounded-2xl border border-ouro bg-[#2A1236] px-3.5 py-3 text-sm text-white">
          {travel.available && nextRealm
            ? (travel.royal ? t('reform.maxTravel', { r: nextRealm.pt }) : t('reform.maxRoyal', { r: nextRealm.pt }))
            : t('reform.maxEnd')}
        </div>
      )}
    </Sheet>
  );
}
