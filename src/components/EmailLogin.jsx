import React, { useState } from 'react';
import Sheet from './Sheet.jsx';
import Button from './Button.jsx';
import { loginEmail, signupEmail, resetPassword, authErrorKey } from '../cloud/auth.jsx';
import { t } from '../i18n/index.js';

// Entrar ou criar conta com e-mail e senha
export default function EmailLogin({ onClose, onDone }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [msg, setMsg] = useState(null); // { kind: 'err'|'ok', text }
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    setMsg(null);
    try {
      if (mode === 'login') await loginEmail(email, pass);
      else await signupEmail(email, pass);
      onDone();
    } catch (e) {
      setMsg({ kind: 'err', text: t(authErrorKey(e)) });
    }
    setBusy(false);
  };
  const forgot = async () => {
    if (!email.trim()) {
      setMsg({ kind: 'err', text: t('auth.err.email') });
      return;
    }
    try {
      await resetPassword(email);
      setMsg({ kind: 'ok', text: t('auth.resetSent') });
    } catch (e) {
      setMsg({ kind: 'err', text: t(authErrorKey(e)) });
    }
  };

  const input = 'w-full min-h-[50px] rounded-2xl bg-fundo2 border border-borda px-4 text-base outline-none focus:border-ouro';
  return (
    <Sheet title={t(mode === 'login' ? 'auth.loginTitle' : 'auth.signupTitle')} onClose={onClose}>
      <input type="email" autoComplete="email" placeholder={t('auth.email')} value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
      <input
        type="password"
        autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
        placeholder={t(mode === 'login' ? 'auth.password' : 'auth.newPassword')}
        value={pass}
        onChange={(e) => setPass(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && submit()}
        className={input}
      />
      {msg && <p className={`text-sm text-center ${msg.kind === 'err' ? 'text-[#FB7185]' : 'text-verde'}`}>{msg.text}</p>}
      <Button kind="green" disabled={busy || !email || !pass} onClick={submit}>
        {busy ? '…' : t(mode === 'login' ? 'auth.login' : 'auth.signup')}
      </Button>
      {mode === 'login' && (
        <button type="button" onClick={forgot} className="text-sm text-texto2 underline">
          {t('auth.forgot')}
        </button>
      )}
      <button type="button" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setMsg(null); }} className="text-sm text-ouro font-semibold">
        {t(mode === 'login' ? 'auth.toSignup' : 'auth.toLogin')}
      </button>
    </Sheet>
  );
}
