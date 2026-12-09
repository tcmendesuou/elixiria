import React from 'react';
import Art from './Art.jsx';
import { t } from '../i18n/index.js';

const TABS = ['oficina', 'lab', 'floresta', 'reino'];

export default function NavBar({ tab, onChange }) {
  return (
    <nav className="mt-auto flex gap-1.5 px-2.5 pt-2 pb-3.5 bg-painel border-t border-borda relative z-10">
      {TABS.map((id) => {
        const on = tab === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            className={`flex-1 flex flex-col items-center gap-1 py-2 rounded-2xl font-semibold text-[13px] ${on ? 'bg-ouro text-[#3A2600]' : 'text-texto2'}`}
          >
            <Art src={`ui/aba-${id}.png`} label="" className="w-[30px] h-[30px]" rounded="rounded-[10px]" />
            {t(`tab.${id}`)}
          </button>
        );
      })}
    </nav>
  );
}
