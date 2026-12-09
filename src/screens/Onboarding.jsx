import React, { useState } from 'react';
import Art from '../components/Art.jsx';
import Button from '../components/Button.jsx';
import { useGame } from '../game/GameContext.jsx';
import { t } from '../i18n/index.js';

// Abertura: aparece sempre. Quem já jogou vai direto pra Oficina.
export function Abertura({ onStart }) {
  return (
    <div className="flex flex-col flex-grow relative">
      <Art src="scenes/abertura.png" label="Arte de abertura" className="absolute inset-0 w-full h-full !object-cover" rounded="rounded-none" />
      <div className="relative flex flex-col items-center gap-3 pt-28 px-8 text-center">
        <Art src="ui/logo.png" label="Logo" className="w-36 h-36" rounded="rounded-[32px]" />
        <h1 className="mt-2 text-5xl font-bold text-ouro tracking-wide">Elixiria</h1>
        <p className="text-lg text-[#E4DEFF]">{t('app.subtitle')}</p>
      </div>
      <div className="relative mt-auto px-8 pb-14 flex flex-col gap-3.5">
        <Button onClick={onStart}>{t('start.tap')}</Button>
        <p className="text-center text-[13px] text-texto2">{t('start.returning')}</p>
      </div>
    </div>
  );
}

function Entrar({ onNext }) {
  const { dispatch } = useGame();
  const [msg, setMsg] = useState('');
  return (
    <div className="flex flex-col flex-grow">
      <div className="pt-12 px-7 flex flex-col gap-2.5 items-center text-center">
        <Art src="mascot/acenando.png" label="Mascote acenando" className="w-[120px] h-[120px]" rounded="rounded-full" />
        <h1 className="mt-3 text-3xl font-bold">{t('login.title')}</h1>
        <p className="text-base text-texto2 leading-snug">{t('login.text')}</p>
      </div>
      <div className="mt-auto px-7 pb-12 flex flex-col gap-3">
        {msg && <p className="text-center text-sm text-ouro">{msg}</p>}
        <Button kind="ghost" onClick={() => setMsg(t('login.soon'))}>{t('login.google')}</Button>
        <Button kind="ghost" onClick={() => setMsg(t('login.soon'))}>{t('login.email')}</Button>
        <Button onClick={() => { dispatch({ type: 'SET_ACCOUNT', account: 'guest' }); onNext(); }}>{t('login.guest')}</Button>
        <p className="text-center text-[13px] text-texto2">{t('login.later')}</p>
      </div>
    </div>
  );
}

function Personagem({ onNext }) {
  const { state, dispatch } = useGame();
  const sel = state.profile.character;
  return (
    <div className="flex flex-col flex-grow">
      <div className="pt-7 px-5">
        <p className="text-sm text-ouro font-semibold">{t('char.step')}</p>
        <h1 className="mt-1 text-3xl font-bold">{t('char.title')}</h1>
        <p className="text-[15px] text-texto2">{t('char.text')}</p>
      </div>
      <div className="grid grid-cols-2 gap-3 p-5">
        {[1, 2, 3, 4].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => dispatch({ type: 'SET_CHARACTER', character: n })}
            className={`flex flex-col gap-2 items-center bg-painel rounded-[20px] p-2.5 ${sel === n ? 'border-[2.5px] border-ouro' : 'border-[1.5px] border-borda'}`}
          >
            <Art src={`characters/aprendiz-${n}.png`} label={t('char.name', { n })} className="w-full h-[170px]" rounded="rounded-[14px]" />
            <span className="font-semibold">{t('char.name', { n })}</span>
          </button>
        ))}
      </div>
      <div className="mt-auto px-5 pb-10"><Button className="w-full" onClick={onNext}>{t('common.continue')}</Button></div>
    </div>
  );
}

function NomeLoja({ onNext }) {
  const { state, dispatch } = useGame();
  const [name, setName] = useState(state.profile.shopName);
  const [err, setErr] = useState('');
  const go = () => {
    if (!name.trim()) { setErr(t('shop.empty')); return; }
    dispatch({ type: 'SET_SHOP_NAME', name: name.trim().slice(0, 24) });
    onNext();
  };
  return (
    <div className="flex flex-col flex-grow">
      <div className="pt-7 px-6">
        <p className="text-sm text-ouro font-semibold">{t('shop.step')}</p>
        <h1 className="mt-1 text-3xl font-bold">{t('shop.title')}</h1>
      </div>
      <div className="p-6 flex flex-col gap-4">
        <Art src={`characters/aprendiz-${state.profile.character}.png`} label="Aprendiz na frente da oficina velha" className="w-full h-[260px]" rounded="rounded-[20px]" />
        <label htmlFor="nome" className="text-[15px] font-semibold">{t('shop.label')}</label>
        <input
          id="nome"
          value={name}
          maxLength={24}
          onChange={(e) => { setName(e.target.value); setErr(''); }}
          placeholder={t('shop.placeholder')}
          className="h-[52px] rounded-[14px] border-[1.5px] border-borda bg-painel text-texto text-lg px-4 outline-none focus:border-ouro"
        />
        <p className={`text-[13px] ${err ? 'text-rosa' : 'text-texto2'}`}>{err || t('shop.hint')}</p>
      </div>
      <div className="mt-auto px-6 pb-10"><Button className="w-full" onClick={go}>{t('shop.open')}</Button></div>
    </div>
  );
}

function Carta({ onNext }) {
  return (
    <div className="flex flex-col flex-grow relative">
      <Art src="scenes/oficina-velha.png" label="Oficina velha ao fundo" className="absolute inset-0 w-full h-full opacity-50 !object-cover" rounded="rounded-none" />
      <div className="relative my-auto mx-5 bg-[#F3E6C4] text-[#3B2A12] rounded-[18px] p-6 flex flex-col gap-3.5 shadow-2xl">
        <p className="text-[13px] font-semibold tracking-wider text-[#8A6A2E]">{t('letter.tag')}</p>
        <h1 className="text-2xl font-bold">{t('letter.hello')}</h1>
        <p className="text-[17px] leading-relaxed">{t('letter.p1')}</p>
        <p className="text-[17px] leading-relaxed">{t('letter.p2')}</p>
        <p className="text-[17px] font-semibold">{t('letter.sign')}</p>
        <Button className="mt-1" onClick={onNext}>{t('letter.start')}</Button>
      </div>
    </div>
  );
}

// Fluxo da primeira vez: Entrar → Personagem → Nome → Carta
export default function Onboarding() {
  const { dispatch } = useGame();
  const [step, setStep] = useState(0);
  const next = () => setStep((s) => s + 1);
  if (step === 0) return <Entrar onNext={next} />;
  if (step === 1) return <Personagem onNext={next} />;
  if (step === 2) return <NomeLoja onNext={next} />;
  return <Carta onNext={() => dispatch({ type: 'FINISH_ONBOARDING' })} />;
}
