import React, { useEffect, useState } from 'react';
import { useGame, dailyAvailable } from './game/GameContext.jsx';
import Diario from './screens/Diario.jsx';
import FeverOffer from './components/FeverOffer.jsx';
import Onboarding, { Abertura } from './screens/Onboarding.jsx';
import Hud from './components/Hud.jsx';
import NavBar from './components/NavBar.jsx';
import Oficina from './screens/Oficina.jsx';
import Lab from './screens/Lab.jsx';
import Floresta from './screens/Floresta.jsx';
import Reino from './screens/Reino.jsx';
import Partida from './screens/Partida.jsx';
import { LevelUpModal, LetterModal } from './components/Modals.jsx';
import Sheet from './components/Sheet.jsx';
import Button from './components/Button.jsx';
import { t } from './i18n/index.js';

export default function App() {
  const { state, dispatch } = useGame();
  const [menu, setMenu] = useState(false);
  const [started, setStarted] = useState(false);
  const [tab, setTab] = useState('oficina');
  const [playing, setPlaying] = useState(null); // setor da floresta em jogo
  const [journal, setJournal] = useState(null); // aba aberta do Diário
  const [dailyShown, setDailyShown] = useState(false);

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
          {tab === 'oficina' && <Oficina onJournal={() => setJournal('daily')} />}
          {tab === 'lab' && <Lab />}
          {tab === 'floresta' && <Floresta onPlay={setPlaying} />}
          {tab === 'reino' && <Reino />}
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
      {inGame && tab === 'oficina' && !journal && !menu && <FeverOffer />}
      {journal && <Diario startTab={journal} onClose={() => setJournal(null)} />}
      {menu && (
        <Sheet title={t('menu.title')} onClose={() => setMenu(false)}>
          <p className="text-sm text-texto2">{t('menu.logoutText')}</p>
          <Button kind="ghost" onClick={() => { setMenu(false); setTab('oficina'); dispatch({ type: 'LOGOUT' }); setStarted(false); }}>{t('menu.logout')}</Button>
        </Sheet>
      )}
    </div>
  );
}
