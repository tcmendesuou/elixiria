import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from './auth.jsx';
import { loadCloud, saveCloud, getMeta, setMeta } from './cloudSave.js';
import { useGame } from '../game/GameContext.jsx';
import { levelFromXp } from '../data/levels.js';
import { REALMS } from '../data/realms.js';
import Button from '../components/Button.jsx';
import { t } from '../i18n/index.js';

const UPLOAD_EVERY_MS = 15000; // grava na nuvem no máximo a cada 15 s
const RETRY_MS = 30000; // sem internet: tenta de novo em 30 s

// Guarda o save para "Sair da conta" poder gravar antes de deslogar
let flushRef = null;
export const flushCloud = () => (flushRef ? flushRef() : Promise.resolve());

function Summary({ title, s, when }) {
  const realm = REALMS.find((r) => r.id === s.realm)?.pt || `Reino ${s.realm}`;
  return (
    <div className="flex-1 rounded-2xl bg-fundo2 border border-borda p-3 flex flex-col gap-1">
      <span className="text-sm font-bold text-ouro">{title}</span>
      <span className="text-sm">{t('cloud.level', { n: levelFromXp(s.xp) })}</span>
      <span className="text-sm">{t('cloud.gold', { n: s.gold.toLocaleString('pt-BR') })}</span>
      <span className="text-sm">{realm}</span>
      <span className="text-sm">{t('cloud.recipes', { n: s.discovered.length })}</span>
      {when && <span className="text-xs text-texto2">{new Date(when).toLocaleString('pt-BR')}</span>}
    </div>
  );
}

// Sincroniza o progresso com a nuvem quando o jogador tem conta.
// Convidado continua só com o save do celular.
export default function CloudSync() {
  const { user } = useAuth();
  const { state, dispatch } = useGame();
  const [synced, setSynced] = useState(null); // uid já conciliado nesta sessão
  const [conflict, setConflict] = useState(null); // { cloud }
  const [retry, setRetry] = useState(0);
  const stateRef = useRef(state);
  stateRef.current = state;
  const timer = useRef(null);
  const uid = user?.uid || null;

  // 1) Ao entrar numa conta: compara o save do celular com o da nuvem
  useEffect(() => {
    if (!uid) {
      setSynced(null);
      setConflict(null);
      return undefined;
    }
    let alive = true;
    (async () => {
      try {
        const cloud = await loadCloud(uid);
        if (!alive) return;
        const local = stateRef.current;
        const meta = getMeta();
        if (!cloud) {
          // Conta nova: o progresso do celular sobe para a nuvem
          if (local.onboarded) setMeta({ uid, syncedAt: await saveCloud(uid, local) });
          setSynced(uid);
        } else if (!local.onboarded) {
          // Celular novo ou jogo zerado: baixa a oficina da nuvem
          dispatch({ type: 'LOAD_SAVE', state: cloud.state });
          setMeta({ uid, syncedAt: cloud.savedAt });
          setSynced(uid);
        } else if (meta.uid === uid && meta.syncedAt >= cloud.savedAt) {
          // O save do celular é a continuação do da nuvem
          setSynced(uid);
        } else {
          // Os dois têm progresso diferente: o jogador escolhe
          setConflict({ cloud });
        }
      } catch (e) {
        console.warn('Nuvem indisponível, tentando de novo em 30 s', e);
        setTimeout(() => alive && setRetry((r) => r + 1), RETRY_MS);
      }
    })();
    return () => {
      alive = false;
    };
  }, [uid, retry, dispatch]);

  // 2) Gravação na nuvem enquanto joga (com intervalo, para não gravar a cada segundo)
  const upload = async () => {
    clearTimeout(timer.current);
    timer.current = null;
    if (!uid || synced !== uid || !stateRef.current.onboarded) return;
    try {
      setMeta({ uid, syncedAt: await saveCloud(uid, stateRef.current) });
    } catch (e) {
      console.warn('Falha ao gravar na nuvem', e);
    }
  };
  flushRef = upload;

  useEffect(() => {
    if (!uid || synced !== uid || !state.onboarded || timer.current) return;
    timer.current = setTimeout(upload, UPLOAD_EVERY_MS);
  }, [state, uid, synced]);

  // Grava na hora quando o jogador sai do app / troca de aba
  useEffect(() => {
    const onHide = () => document.visibilityState === 'hidden' && upload();
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  });

  if (!conflict) return null;

  const useCloud = () => {
    dispatch({ type: 'LOAD_SAVE', state: conflict.cloud.state });
    setMeta({ uid, syncedAt: conflict.cloud.savedAt });
    setConflict(null);
    setSynced(uid);
  };
  const useLocal = async () => {
    setConflict(null);
    try {
      setMeta({ uid, syncedAt: await saveCloud(uid, stateRef.current) });
    } catch (e) {
      console.warn(e);
    }
    setSynced(uid);
  };

  return (
    <div className="absolute inset-0 z-50 bg-[#0B0818ee] flex flex-col justify-center px-5 gap-4">
      <h2 className="text-2xl font-bold text-center">{t('cloud.conflictTitle')}</h2>
      <p className="text-sm text-texto2 text-center">{t('cloud.conflictText')}</p>
      <div className="flex gap-2.5">
        <Summary title={t('cloud.cloud')} s={conflict.cloud.state} when={conflict.cloud.savedAt} />
        <Summary title={t('cloud.device')} s={state} />
      </div>
      <Button onClick={useCloud}>{t('cloud.useCloud')}</Button>
      <Button kind="ghost" onClick={useLocal}>{t('cloud.useDevice')}</Button>
      <p className="text-xs text-texto2 text-center">{t('cloud.conflictWarn')}</p>
    </div>
  );
}
