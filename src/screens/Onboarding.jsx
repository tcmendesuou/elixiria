import React, { useState } from 'react';
import Art from '../components/Art.jsx';
import Stage, { Spot } from '../components/Stage.jsx';
import { useGame } from '../game/GameContext.jsx';
import { t } from '../i18n/index.js';
import { CHARACTERS, genderOf } from '../data/characters.js';
import EmailLogin from '../components/EmailLogin.jsx';
import { loginGoogle, authErrorKey } from '../cloud/auth.jsx';

const A = (p) => `/assets/${p}`;

// Botão feito com a arte verde, com o texto por cima (traduzível)
function ArtButton({ onClick, children, className = '' }) {
  return (
    <button type="button" onClick={onClick} className={`relative active:scale-[0.97] transition-transform ${className}`}>
      <img src={A('ui/btn-verde.webp')} alt="" className="w-full h-auto block" draggable={false} />
      <span className="absolute inset-0 flex items-center justify-center font-bold text-[#F8F3D8] leading-none drop-shadow-[0_2px_0_rgba(0,60,0,0.6)] text-[5.2cqw]">
        {children}
      </span>
    </button>
  );
}

// Abertura: aparece sempre. Quem já jogou vai direto pra Oficina.
export function Abertura({ onStart }) {
  return (
    <div className="flex flex-col flex-grow relative" style={{ containerType: 'inline-size' }}>
      <img src={A('scenes/abertura.webp')} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: '10% 50%' }} draggable={false} />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#0B0818ee] to-transparent" />
      <div className="relative flex justify-center px-[8%]" style={{ paddingTop: 'calc(var(--sat) + 9%)' }}>
        <img src={A('ui/logo.webp')} alt="Elixiria" className="w-full max-w-[360px] drop-shadow-2xl" draggable={false} />
      </div>
      <div className="relative mt-auto px-[10%] flex flex-col items-center gap-3" style={{ paddingBottom: 'calc(var(--sab) + 48px)' }}>
        <ArtButton onClick={onStart} className="w-full max-w-[340px]">{t('start.tap')}</ArtButton>
        <p className="text-center text-[13px] text-[#E4DEFF] drop-shadow">{t('start.returning')}</p>
      </div>
    </div>
  );
}

function Entrar({ onNext }) {
  const { dispatch } = useGame();
  const [msg, setMsg] = useState('');
  const [emailOpen, setEmailOpen] = useState(false);
  // Se a conta já tiver uma oficina na nuvem, o jogo carrega ela e pula o resto das telas
  const done = (account) => {
    dispatch({ type: 'SET_ACCOUNT', account });
    onNext();
  };
  const google = async () => {
    setMsg('');
    try {
      await loginGoogle();
      done('google');
    } catch (e) {
      setMsg(t(authErrorKey(e)));
    }
  };
  const ImgBtn = ({ src, label, onClick }) => (
    <button type="button" onClick={onClick} aria-label={label} className="w-full max-w-[340px] active:scale-[0.97] transition-transform">
      <img src={A(src)} alt={label} className="w-full h-auto" draggable={false} />
    </button>
  );
  return (
    <div className="flex flex-col flex-grow relative">
      <img src={A('scenes/login.webp')} alt="" className="absolute inset-0 w-full h-full object-cover" draggable={false} />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0B081899] via-transparent to-[#0B0818dd]" />
      <div className="relative px-7 flex flex-col gap-2 items-center text-center" style={{ paddingTop: 'calc(var(--sat) + 56px)' }}>
        <h1 className="text-3xl font-bold drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">{t('login.title')}</h1>
        <p className="text-base text-[#E4DEFF] leading-snug drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">{t('login.text')}</p>
      </div>
      <div className="relative mt-auto px-6 flex flex-col items-center gap-2" style={{ paddingBottom: 'calc(var(--sab) + 40px)' }}>
        {msg && <p className="text-center text-sm text-ouro bg-[#0B0818cc] rounded-xl px-3 py-1.5">{msg}</p>}
        <ImgBtn src="ui/btn-google.webp" label={t('login.google')} onClick={google} />
        <ImgBtn src="ui/btn-email.webp" label={t('login.email')} onClick={() => setEmailOpen(true)} />
        <ImgBtn src="ui/btn-convidado.webp" label={t('login.guest')} onClick={() => { dispatch({ type: 'SET_ACCOUNT', account: 'guest' }); onNext(); }} />
        <p className="text-center text-[13px] text-[#E4DEFF]">{t('login.later')}</p>
      </div>
      {emailOpen && <EmailLogin onClose={() => setEmailOpen(false)} onDone={() => { setEmailOpen(false); done('email'); }} />}
    </div>
  );
}

// Posições dos 4 quadros na arte da escolha de personagem (em %)
const SLOTS = [
  { x: 11.8, y: 30.8 },
  { x: 52.1, y: 30.8 },
  { x: 11.8, y: 55.9 },
  { x: 52.1, y: 55.9 },
];

function Personagem({ onNext }) {
  const { state, dispatch } = useGame();
  const sel = state.profile.character;
  return (
    <Stage src={A('scenes/escolha-personagem.webp')} ratio={950 / 1656}>
      <Spot x={16} y={9.5} w={68} h={9} className="flex items-center justify-center">
        <h1 className="text-[#4A2A0E] font-bold text-[5.6cqw] text-center leading-tight">{t('char.title')}</h1>
      </Spot>
      <Spot x={26.5} y={23} w={58} h={4.6} className="flex items-center justify-center">
        <span className="text-ouro font-semibold text-[3.8cqw]">{t('char.step')}</span>
      </Spot>
      {SLOTS.map((p, i) => {
        const n = i + 1;
        const ok = CHARACTERS[n]?.available;
        return (
          <Spot key={n} x={p.x} y={p.y} w={36.3} h={22.9}>
            <button
              type="button"
              disabled={!ok}
              onClick={() => dispatch({ type: 'SET_CHARACTER', character: n })}
              className={`relative w-full h-full flex flex-col items-center justify-center p-[7%] rounded-[8%] transition ${
                ok && sel === n ? 'anim-selecao scale-[1.04]' : ok ? 'brightness-[.7] saturate-[.8]' : ''
              }`}
            >
              {/* Escolhido: moldura dourada brilhando e selo de ✓ */}
              {ok && sel === n && (
                <span className="absolute -top-[6%] -right-[6%] z-10 w-[24%] aspect-square rounded-full bg-verde border-[3px] border-white text-[#04261A] font-black text-[5cqw] flex items-center justify-center shadow-lg">✓</span>
              )}
              {ok ? (
                <img src={A(`characters/aprendiz-${n}/retrato.webp`)} alt={t('char.name', { n })} className="w-[96%] h-[96%] object-contain" draggable={false} />
              ) : (
                <span className="m-auto text-[#C9B8F0] text-[3.6cqw] font-semibold">{t('char.soon')}</span>
              )}
            </button>
          </Spot>
        );
      })}
      <Spot x={22.6} y={83.3} w={54.8} h={6.1}>
        <button type="button" onClick={onNext} className="w-full h-full flex items-center justify-center font-bold text-[#F8F3D8] text-[5.4cqw] drop-shadow-[0_2px_0_rgba(0,60,0,0.6)] active:scale-[0.97]">
          {t('common.continue')}
        </button>
      </Spot>
    </Stage>
  );
}

function NomeLoja({ onNext }) {
  const { state, dispatch } = useGame();
  const [name, setName] = useState(state.profile.mageName || '');
  const [err, setErr] = useState('');
  const go = () => {
    if (!name.trim()) { setErr(t('shop.empty')); return; }
    dispatch({ type: 'SET_MAGE_NAME', name: name.trim().slice(0, 24) });
    onNext();
  };
  return (
    <Stage src={A('scenes/nome-mago.webp')} ratio={941 / 1671}>
      {/* Campo de texto por cima do campo desenhado na arte */}
      <Spot x={10.2} y={62.3} w={80} h={5.4}>
        <input
          id="nome"
          aria-label={t('shop.label')}
          value={name}
          maxLength={24}
          onChange={(e) => { setName(e.target.value); setErr(''); }}
          placeholder={t('shop.placeholder')}
          className="w-full h-full rounded-[2cqw] bg-[#3B1A45] text-[#F3E6FF] placeholder:text-[#A992C4] text-[4.6cqw] px-[4%] outline-none focus:ring-2 focus:ring-ouro"
        />
      </Spot>
      {err && (
        <Spot x={12} y={69.6} w={76} h={3.4} className="flex items-center justify-center bg-[#F3E2BC] rounded">
          <span className="text-[#B4232A] font-semibold text-[3.6cqw]">{err}</span>
        </Spot>
      )}
      {/* Área de toque por cima do botão desenhado "Abrir a oficina" */}
      <Spot x={14.3} y={81} w={70.7} h={8.5}>
        <button type="button" onClick={go} aria-label={t('shop.open')} className="w-full h-full rounded-full active:scale-[0.97]" />
      </Spot>
    </Stage>
  );
}

function Carta({ onNext }) {
  const { state } = useGame();
  return (
    <Stage src={A('scenes/carta.webp')} ratio={1080 / 1456}>
      <Spot x={27} y={16.5} w={54} h={43} className="flex flex-col gap-[1.6cqw] text-[#3B2A12] overflow-hidden">
        <p className="text-[2.9cqw] font-semibold tracking-wider text-[#8A6A2E]">{t('letter.tag')}</p>
        <h1 className="text-[5.4cqw] font-bold leading-tight">{t('letter.hello', { dear: t(`letter.dear.${genderOf(state.profile.character)}`) })}</h1>
        <p className="text-[3.4cqw] leading-snug">{t('letter.p1')}</p>
        <p className="text-[3.4cqw] leading-snug">{t('letter.p2')}</p>
        <p className="text-[3.4cqw] font-semibold">{t('letter.sign')}</p>
      </Spot>
      <Spot x={29.6} y={65.2} w={42.2} h={7.6}>
        <button type="button" onClick={onNext} className="w-full h-full flex items-center justify-center font-bold text-[#F8F3D8] text-[4.8cqw] drop-shadow-[0_2px_0_rgba(0,60,0,0.6)] active:scale-[0.97]">
          {t('letter.start')}
        </button>
      </Spot>
    </Stage>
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
