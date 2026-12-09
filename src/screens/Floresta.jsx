import React from 'react';
import Art from '../components/Art.jsx';
import { t } from '../i18n/index.js';

export default function Floresta() {
  return (
    <div className="flex flex-col flex-grow px-3 min-h-0">
      <h1 className="px-1 text-2xl font-bold">{t('floresta.title')}</h1>
      <div className="relative flex-grow mt-2.5 mb-3 rounded-[20px] overflow-hidden flex items-center justify-center">
        <Art src="forest/mapa-1.png" label="" className="absolute inset-0 w-full h-full opacity-60 !object-cover" rounded="rounded-[20px]" />
        <p className="relative text-center text-texto2 px-8">{t('floresta.soon')}</p>
      </div>
    </div>
  );
}
