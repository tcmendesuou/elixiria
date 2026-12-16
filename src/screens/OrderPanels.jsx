import React from 'react';
import Sheet from '../components/Sheet.jsx';
import ArtButton from '../components/ArtButton.jsx';
import { STATIONS } from '../data/stations.js';
import Art from '../components/Art.jsx';
import { useGame } from '../game/GameContext.jsx';
import { orderGold, missingFor } from '../game/orders.js';
import { ITEM } from '../data/recipes.js';
import { t, itemName } from '../i18n/index.js';

import { clientName, clientLine } from '../data/clients.js';

export function itemLabel(order, id) {
  return order.mystery ? '???' : itemName(ITEM[id]);
}

// Moldura dos pedidos: faixa roxa com o título e corpo de pergaminho
function OrderFrame({ title, onClose, children }) {
  return (
    <div className="absolute inset-0 z-30 flex flex-col justify-end">
      <button type="button" aria-label="Fechar" className="absolute inset-0 bg-[#0B0818cc]" onClick={onClose} />
      <div className="relative mx-2 flex flex-col items-center" style={{ marginBottom: 'calc(var(--sab) + 8px)' }}>
        <div className="relative z-10 w-[86%] aspect-[527/174] -mb-[9%] pointer-events-none">
          <img src="/assets/ui/faixa-titulo.webp" alt="" draggable={false} className="absolute inset-0 w-full h-full" />
          <span className="absolute left-[14%] right-[11%] top-[50%] bottom-[16%] flex items-center justify-center text-center font-black text-[#FBE7B5] text-[19px] leading-tight drop-shadow-[0_2px_0_rgba(0,0,0,0.6)] truncate">
            {title}
          </span>
        </div>
        <div
          className="relative w-full rounded-[22px] border-[3px] border-[#8B5A2B] pt-9 pb-3 px-3 flex flex-col gap-3 shadow-[inset_0_0_22px_rgba(120,70,20,0.35),0_8px_24px_rgba(0,0,0,0.5)]"
          style={{ background: 'linear-gradient(180deg,#F4DDA8 0%,#E6C084 100%)' }}
        >
          <button type="button" onClick={onClose} aria-label="Fechar" className="absolute z-20 top-2 right-2 w-10 h-10">
            <img src="/assets/ui/botao-fechar.webp" alt="" draggable={false} className="w-full h-full" />
          </button>
          {children}
        </div>
      </div>
    </div>
  );
}

const PREP = { caldeirao: 'no', estufa: 'na', alambique: 'no', forja: 'na' };

// Onde conseguir um item que falta
function whereText(item) {
  if (item.type === 'silvestre') return t('order.whereForest');
  if (item.station) return t('order.whereStation', { p: PREP[item.station], s: STATIONS[item.station].pt });
  return '';
}

function OrderBody({ order, onDeliver, onRefuse }) {
  const { state } = useGame();
  const missing = missingFor(order, state.inventory);
  const ready = missing.length === 0;
  const gold = orderGold(order, ITEM, state);
  return (
    <>
      {/* Cliente */}
      <div className="flex items-center gap-3 pr-10">
        <span className="w-[60px] h-[60px] shrink-0 rounded-full border-[3px] border-[#D69A3A] bg-[#3A1540] overflow-hidden flex items-center justify-center">
          <Art src={`clients/${order.client}.png`} label={clientName(order.client)} className="w-full h-full text-[10px] !object-cover" rounded="rounded-full" />
        </span>
        <div className="flex flex-col min-w-0">
          <span className="text-[18px] font-black text-[#4A2A0E] leading-tight">{clientName(order.client)}</span>
          <span className="text-[13px] italic text-[#6B4220] leading-snug">“{order.mystery ? t('order.mysteryLine') : clientLine(order.client)}”</span>
        </div>
      </div>

      {/* Itens do pedido */}
      <div className="grid grid-cols-3 gap-2">
        {order.items.map((i) => {
          const have = state.inventory[i.id] || 0;
          const ok = have >= i.qty;
          const item = ITEM[i.id];
          return (
            <div key={i.id} className={`relative rounded-2xl border-2 p-1.5 flex flex-col items-center gap-0.5 ${ok ? 'border-[#16A34A] bg-[#FFF6DC]' : 'border-[#B07A3C] bg-[#F7E4B8]'}`}>
              <span className="relative w-[62px] h-[62px]">
                <img src="/assets/ui/cartao-pergaminho.webp" alt="" draggable={false} className="absolute inset-0 w-full h-full" />
                {order.mystery ? (
                  <span className="absolute inset-0 flex items-center justify-center text-[26px] font-black text-[#6B4220]">?</span>
                ) : (
                  <Art src={`items/${i.id}.png`} label={itemName(item)} className="absolute inset-[14%] w-[72%] h-[72%] text-[9px]" rounded="rounded-lg" />
                )}
              </span>
              <span className="text-[13px] font-bold text-[#4A2A0E] text-center leading-tight truncate w-full">{itemLabel(order, i.id)}</span>
              <span className={`text-[14px] font-black ${ok ? 'text-[#15803D]' : 'text-[#B91C1C]'}`}>{Math.min(have, i.qty)}/{i.qty}</span>
              {ok && <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-verde border-2 border-white text-[11px] font-black text-[#04261A] flex items-center justify-center">✓</span>}
              {!ok && !order.mystery && whereText(item) && <span className="text-[10px] text-[#6B4220] text-center leading-tight">{whereText(item)}</span>}
            </div>
          );
        })}
      </div>

      {/* Recompensa */}
      <div className="flex items-center justify-center gap-2 rounded-xl bg-[#00000014] py-1.5">
        <span className="w-5 h-5 rounded-full bg-gradient-to-b from-[#FFE27A] to-[#E9A21B] border border-[#A86A10]" aria-hidden="true" />
        <span className="text-[17px] font-black text-[#7A4A08]">{t('reward.gold', { n: gold })}</span>
        {order.mystery && <span className="text-[12px] font-bold text-[#7A3A8A]">{t('order.mysteryBonus')}</span>}
      </div>

      {ready ? (
        <ArtButton kind="dourado" onClick={() => onDeliver(order)}>{t('order.deliver')}</ArtButton>
      ) : (
        <p className="text-center text-[13px] font-semibold text-[#6B4220]">
          {t('order.missing')} {missing.map((m) => `${m.qty - m.have} ${itemLabel(order, m.id)}`).join(', ')}
        </p>
      )}
      <button type="button" onClick={() => onRefuse(order)} className="self-center text-[14px] font-semibold text-[#6B4220] underline py-0.5">
        {t('order.refuse')}
      </button>
    </>
  );
}

export function OrderSheet({ order, onClose, onDeliver, onRefuse }) {
  return (
    <OrderFrame title={t('order.titleOf', { c: clientName(order.client) })} onClose={onClose}>
      <OrderBody order={order} onDeliver={onDeliver} onRefuse={onRefuse} />
    </OrderFrame>
  );
}

// Versão em lista (para quando houver uma tela com todos os pedidos)
function OrderRow({ order, onDeliver, onRefuse }) {
  return (
    <div className="rounded-[18px] border-2 border-[#8B5A2B] p-3 flex flex-col gap-2.5" style={{ background: 'linear-gradient(180deg,#F4DDA8 0%,#E6C084 100%)' }}>
      <OrderBody order={order} onDeliver={onDeliver} onRefuse={onRefuse} />
    </div>
  );
}

export function OrdersListSheet({ onClose, onDeliver, onRefuse }) {
  const { state } = useGame();
  return (
    <Sheet title={t('order.listTitle')} subtitle={t('order.listCount', { n: state.clients.length })} onClose={onClose}>
      {state.clients.length === 0 && <p className="text-texto2 text-center">{t('order.none')}</p>}
      {state.clients.map((o) => (
        <OrderRow key={o.id} order={o} onDeliver={onDeliver} onRefuse={onRefuse} />
      ))}
    </Sheet>
  );
}

// Confirmação da venda: mostra o que vai ser entregue. Fechar (X ou fora) volta sem vender.
export function RewardSheet({ reward, onCollect, onCancel }) {
  return (
    <OrderFrame title={t('reward.title')} onClose={onCancel}>
      <div className="flex flex-wrap justify-center gap-2">
        {reward.order.items.map((i) => (
          <div key={i.id} className="flex items-center gap-1.5 rounded-xl border border-[#C99A5E] bg-[#FFF3D6] pl-1 pr-2.5 py-1">
            <Art src={`items/${i.id}.png`} label={itemName(ITEM[i.id])} className="w-8 h-8 text-[8px]" rounded="rounded-lg" />
            <span className="text-[14px] font-bold text-[#4A2A0E]">{i.qty}× {itemName(ITEM[i.id])}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-col items-center gap-1 py-1">
        <div className="flex items-center gap-2">
          <img src="/assets/ui/moeda.webp" alt="" aria-hidden="true" className="w-10 h-10 object-contain anim-pulo" />
          <span className="text-[38px] font-black text-[#7A4A08] leading-none">+{reward.gold}</span>
        </div>
        <span className="text-[14px] font-semibold text-[#6B4220]">+{reward.xp} XP · {t('reward.prosperity')}</span>
      </div>
      <ArtButton kind="dourado" onClick={() => onCollect(false)}>{t('reward.collect')}</ArtButton>
      <ArtButton kind="roxo" onClick={() => onCollect(true)}>{t('reward.double')}</ArtButton>
      <span className="text-center text-[11px] text-[#6B4220]">{t('reward.adSoon')}</span>
    </OrderFrame>
  );
}
