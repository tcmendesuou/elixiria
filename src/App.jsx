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

export default function App() {
  const { state } = useGame();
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
        <Hud />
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
    </div>
  );
}
