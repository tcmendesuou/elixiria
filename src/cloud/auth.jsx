import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithCredential,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
} from 'firebase/auth';
import { Capacitor } from '@capacitor/core';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { auth } from './firebase.js';

// Login do jogador (Google ou e-mail). Convidado = sem usuário.
const AuthContext = createContext({ user: null, ready: false });

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  useEffect(
    () =>
      onAuthStateChanged(auth, (u) => {
        setUser(u);
        setReady(true);
      }),
    []
  );
  return <AuthContext.Provider value={{ user, ready }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

export async function loginGoogle() {
  // No APK: login nativo do Android (a janela popup fica branca dentro do app)
  if (Capacitor.isNativePlatform()) {
    const res = await FirebaseAuthentication.signInWithGoogle();
    const idToken = res?.credential?.idToken;
    if (!idToken) throw { code: 'auth/popup-closed-by-user' };
    return signInWithCredential(auth, GoogleAuthProvider.credential(idToken));
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  return signInWithPopup(auth, provider);
}
export const loginEmail = (email, pass) => signInWithEmailAndPassword(auth, email.trim(), pass);
export const signupEmail = (email, pass) => createUserWithEmailAndPassword(auth, email.trim(), pass);
export const resetPassword = (email) => sendPasswordResetEmail(auth, email.trim());
export const logout = async () => {
  if (Capacitor.isNativePlatform()) await FirebaseAuthentication.signOut().catch(() => {});
  return signOut(auth);
};

// Erro do Firebase → chave de texto para o jogador
export function authErrorKey(err) {
  const code = err?.code || '';
  const map = {
    'auth/invalid-credential': 'auth.err.wrong',
    'auth/wrong-password': 'auth.err.wrong',
    'auth/user-not-found': 'auth.err.wrong',
    'auth/invalid-email': 'auth.err.email',
    'auth/missing-email': 'auth.err.email',
    'auth/email-already-in-use': 'auth.err.inUse',
    'auth/weak-password': 'auth.err.weak',
    'auth/missing-password': 'auth.err.weak',
    'auth/popup-closed-by-user': 'auth.err.closed',
    'auth/cancelled-popup-request': 'auth.err.closed',
    'auth/popup-blocked': 'auth.err.popup',
    'auth/unauthorized-domain': 'auth.err.domain',
    'auth/network-request-failed': 'auth.err.network',
    'auth/too-many-requests': 'auth.err.many',
  };
  return map[code] || 'auth.err.generic';
}
