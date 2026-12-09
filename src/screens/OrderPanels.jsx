import React from 'react';
import Sheet from '../components/Sheet.jsx';
import Art from '../components/Art.jsx';
import Button from '../components/Button.jsx';
import { useGame } from '../game/GameContext.jsx';
import { orderGold, missingFor } from '../game/orders.js';
import { ITEM } from '../data/recipes.js';
import { t, itemName } from '../i18n/index.js';

const CLIENT_NAME = { merlin: 'Merlin', luna: 'Luna', arthur: 'Sir Arthur', morgana: 'Morgana' };

export function itemLabel(order, id) {
  return order.mystery ? '???' : itemName(ITEM[id]);
}

function OrderRow({ order, onDeliver, onRefuse }) {
  const { state } = useGame();
  const missing = missingFor(order, state.inventory);
  const ready = missing.length === 0;
  return (
    <div className="bg-fundo2 rounded-[16px] p-3 flex flex-col gap-2">
      <div className="flex items-center gap-2.5">
        <Art src={`clients/${order.client}.png`} label={CLIENT_NAME[order.client]} className="w-12 h-12 text-[10px]" rounded="rounded-full" />
        <div className="flex flex-col flex-grow">
          <span className="font-semibold">{CLIENT_NAME[order.client]}{order.mystery ? ` · ${t('order.mystery')}` : ''}</span>
          <span className="text-[13px] text-ouro">{orderGold(order, ITEM, state.realm)} ouro</span>
        </div>
        {ready && <span className="w-3.5 h-3.5 rounded-full bg-verde" aria-label={t('order.ready')} />}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {order.items.map((i) => {
          const have = state.inventory[i.id] || 0;
          const ok = have >= i.qty;
          return (
            <span key={i.id} className={`rounded-full px-2.5 py-1 text-[13px] ${ok ? 'bg-[#0f3b2e] text-[#A7F3D0]' : 'bg-[#3a1f3a] text-[#F9A8D4]'}`}>
              {itemLabel(order, i.id)} {Math.min(have, i.qty)}/{i.qty}
            </span>
          );
        })}
      </div>
      {!ready && (
        <span className="text-xs text-texto2">
          {t('order.missing')} {missing.map((m) => `${m.qty - m.have} ${itemLabel(order, m.id)}`).join(', ')}
        </span>
      )}
      <div className="flex gap-2">
        {ready && <Button kind="green" className="flex-1 !min-h-[44px] !text-base" onClick={() => onDeliver(order)}>{t('order.deliver')}</Button>}
        <Button kind="ghost" className="flex-1 !min-h-[44px] !text-base" onClick={() => onRefuse(order)}>{t('order.refuse')}</Button>
      </div>
    </div>
  );
}

export function OrderSheet({ order, onClose, onDeliver, onRefuse }) {
  return (
    <Sheet title={t('order.title')} onClose={onClose}>
      <OrderRow order={order} onDeliver={onDeliver} onRefuse={onRefuse} />
    </Sheet>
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

export function RewardSheet({ reward, onCollect }) {
  return (
    <Sheet title={t('reward.title')} onClose={() => onCollect(false)}>
      <div className="flex flex-col items-center gap-1 py-2">
        <span className="text-4xl font-bold text-ouro">+{reward.gold} ouro</span>
        <span className="text-sm text-texto2">+{reward.xp} XP · {t('reward.prosperity')}</span>
      </div>
      <Button onClick={() => onCollect(false)}>{t('reward.collect')}</Button>
      <Button kind="magic" onClick={() => onCollect(true)}>{t('reward.double')}</Button>
      <span className="text-center text-xs text-texto2">{t('reward.adSoon')}</span>
    </Sheet>
  );
}
