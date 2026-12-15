import React from 'react';
import ReactDOM from 'react-dom/client';
// Fonte Fredoka empacotada no app (antes vinha da internet; sem rede o APK caía na fonte do sistema)
import '@fontsource/fredoka/latin-400.css';
import '@fontsource/fredoka/latin-500.css';
import '@fontsource/fredoka/latin-600.css';
import '@fontsource/fredoka/latin-700.css';
import './index.css';
import App from './App.jsx';
import { GameProvider } from './game/GameContext.jsx';
import { AuthProvider } from './cloud/auth.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <GameProvider>
        <App />
      </GameProvider>
    </AuthProvider>
  </React.StrictMode>
);
