import React, { useEffect, useState } from 'react';
import { useGame, dailyAvailable } from './game/GameContext.jsx';
import Diario from './screens/Diario.jsx';
import FeverOffer from './components/FeverOffer.jsx';
import CloudSync, { flushCloud } from './cloud/CloudSync.jsx';
import EmailLogin from './components/EmailLogin.jsx';
import { useAuth, loginGoogle, logout, authErrorKey } from './cloud/auth.jsx';
import { clearMeta } from './cloud/cloudSave.js';
import { sfxEnabled, setSfxEnabled, unlockAudio, sfx } from './game/sfx.js';
import { playMusic, musicEnabled, setMusicEnabled } from './game/music.js';
import Onboarding, { Abertura } from './screens/Onboarding.jsx';
import Hud from './components/Hud.jsx';
import NavBar from './components/NavBar.jsx';
import Oficina from './screens/Oficina.jsx';
import Lab from './screens/Lab.jsx';
import Floresta from './screens/Floresta.jsx';
import Reino from './screens/Reino.jsx';
import ReformPanel from './screens/ReformPanel.jsx';
import WardrobePanel from './screens/WardrobePanel.jsx';
import Partida from './screens/Partida.jsx';
import { LevelUpModal, LetterModal } from './components/Modals.jsx';
import Sheet from './components/Sheet.jsx';
import Button from './components/Button.jsx';
import { t } from './i18n/index.js';

export default function App() {
  const { state, dispatch } = useGame();
  const { user } = useAuth();
  const [menu, setMenu] = useState(false);
  const [menuMsg, setMenuMsg] = useState('');
  const [soundOn, setSoundOn] = useState(sfxEnabled());
  const [musicOn, setMusicOn] = useState(musicEnabled());
  const [emailOpen, setEmailOpen] = useState(false);
  const [started, setStarted] = useState(false);
  const [tab, setTab] = useState('oficina');
  const [playing, setPlaying] = useState(null); // setor da floresta em jogo
  const [journal, setJournal] = useState(null); // aba aberta do Diário
  const [dailyShown, setDailyShown] = useState(false);
  const [reform, setReform] = useState(false); // tela Reformar Oficina
  const [wardrobe, setWardrobe] = useState(false); // guarda-roupa

  // Trilha por área: floresta (mapa e partida) e a lista base (oficina + lab, uma depois da outra) no resto
  useEffect(() => {
    if (!started) return;
    if (state.onboarded && (playing || tab === 'floresta')) playMusic('floresta');
    else playMusic('base');
  }, [started, state.onboarded, playing, tab]);

  // Presente do dia abre sozinho uma vez ao entrar no jogo (depois da carta)
  const inGame = started && state.onboarded && !playing;
  useEffect(() => {
    if (inGame && !dailyShown && !state.letter && dailyAvailable(state)) {
      setDailyShown(true);
      setJournal('daily');
    }
  }, [inGame, dailyShown, state.letter, state.daily.last]);

  let content;
  if (!started) {
    content = <Abertura onStart={() => setStarted(true)} />;
  } else if (!state.onboarded) {
    content = <Onboarding />;
  } else if (playing) {
    content = <Partida sector={playing} onExit={() => setPlaying(null)} />;
  } else {
    content = (
      <>
        <Hud onMenu={() => setMenu(true)} />
        <div className="flex-grow min-h-0 flex flex-col">
          {tab === 'oficina' && <Oficina onJournal={() => setJournal('daily')} onReform={() => setReform(true)} onWardrobe={() => setWardrobe(true)} />}
          {tab === 'lab' && <Lab />}
          {tab === 'floresta' && <Floresta onPlay={setPlaying} />}
          {tab === 'reino' && <Reino onReform={() => setReform(true)} />}
        </div>
        <NavBar tab={tab} onChange={setTab} />
      </>
    );
  }

  return (
    <div className="tela-jogo">
      {content}
      {started && state.onboarded && !playing && <LevelUpModal />}
      {started && state.onboarded && !playing && <LetterModal />}
      {inGame && tab === 'oficina' && !journal && !menu && !reform && !wardrobe && <FeverOffer />}
      {journal && <Diario startTab={journal} onClose={() => setJournal(null)} />}
      {inGame && reform && <ReformPanel onClose={() => setReform(false)} />}
      {inGame && wardrobe && <WardrobePanel onClose={() => setWardrobe(false)} />}
      {menu && (
        <Sheet title={t('menu.title')} onClose={() => { setMenu(false); setMenuMsg(''); }}>
          {/* Reformar Oficina */}
          <button
            type="button"
            onClick={() => { setMenu(false); setReform(true); }}
            className="flex items-center gap-3 rounded-2xl bg-fundo2 border border-borda px-3 py-2"
          >
            <img src="/assets/ui/reforma.webp" alt="" className="w-11 h-11 object-contain" />
            <span className="font-semibold">{t('reform.title')}</span>
          </button>
          {/* Música */}
          <button
            type="button"
            onClick={() => { const on = !musicOn; setMusicEnabled(on); setMusicOn(on); }}
            className="flex items-center justify-between rounded-2xl bg-fundo2 border border-borda px-4 py-3"
          >
            <span className="font-semibold">{t('menu.music')}</span>
            <span className={`rounded-full px-3 py-1 text-sm font-bold ${musicOn ? 'bg-verde text-[#04261A]' : 'bg-[#2B2452] text-texto2'}`}>{musicOn ? t('menu.on') : t('menu.off')}</span>
          </button>
          {/* Sons do jogo */}
          <button
            type="button"
            onClick={() => { const on = !soundOn; setSfxEnabled(on); setSoundOn(on); if (on) { unlockAudio(); sfx.tap(); } }}
            className="flex items-center justify-between rounded-2xl bg-fundo2 border border-borda px-4 py-3"
          >
            <span className="font-semibold">{t('menu.sound')}</span>
            <span className={`rounded-full px-3 py-1 text-sm font-bold ${soundOn ? 'bg-verde text-[#04261A]' : 'bg-[#2B2452] text-texto2'}`}>{soundOn ? t('menu.on') : t('menu.off')}</span>
          </button>
          {user ? (
            <>
              {/* Conta conectada: o progresso fica salvo na nuvem */}
              <p className="text-sm text-texto2">{t('menu.connected', { email: user.email || '' })}</p>
              <p className="text-sm text-texto2">{t('menu.cloudLogoutText')}</p>
              <Button
                kind="ghost"
                onClick={async () => {
                  await flushCloud();
                  await logout();
                  clearMeta();
                  setMenu(false);
                  setTab('oficina');
                  dispatch({ type: 'RESET' });
                  setStarted(false);
                }}
              >
                {t('menu.logout')}
              </Button>
            </>
          ) : (
            <>
              {/* Convidado: pode ligar uma conta sem perder o que já jogou */}
              <p className="text-sm text-texto2">{t('menu.guestText')}</p>
              {menuMsg && <p className="text-sm text-[#FB7185] text-center">{menuMsg}</p>}
              <Button
                onClick={async () => {
                  setMenuMsg('');
                  try {
                    await loginGoogle();
                    dispatch({ type: 'SET_ACCOUNT', account: 'google' });
                    setMenu(false);
                  } catch (e) {
                    setMenuMsg(t(authErrorKey(e)));
                  }
                }}
              >
                {t('menu.connectGoogle')}
              </Button>
              <Button kind="magic" onClick={() => setEmailOpen(true)}>{t('menu.connectEmail')}</Button>
              <p className="text-sm text-texto2 mt-2">{t('menu.logoutText')}</p>
              <Button kind="ghost" onClick={() => { setMenu(false); setTab('oficina'); dispatch({ type: 'LOGOUT' }); setStarted(false); }}>{t('menu.backToStart')}</Button>
            </>
          )}
        </Sheet>
      )}
      {emailOpen && (
        <EmailLogin
          onClose={() => setEmailOpen(false)}
          onDone={() => { setEmailOpen(false); setMenu(false); dispatch({ type: 'SET_ACCOUNT', account: 'email' }); }}
        />
      )}
      <CloudSync />
    </div>
  );
}
