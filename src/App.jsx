import React, { useState } from 'react';
import { useGame } from './game/GameContext.jsx';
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
          {tab === 'oficina' && <Oficina />}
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
      {menu && (
        <Sheet title={t('menu.title')} onClose={() => setMenu(false)}>
          <p className="text-sm text-texto2">{t('menu.logoutText')}</p>
          <Button kind="ghost" onClick={() => { setMenu(false); setTab('oficina'); dispatch({ type: 'LOGOUT' }); setStarted(false); }}>{t('menu.logout')}</Button>
        </Sheet>
      )}
    </div>
  );
}
