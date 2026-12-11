// Save na nuvem: um documento por jogador em saves/{uid}.
// O estado vai como texto (JSON) para não esbarrar nos limites de formato do Firestore.
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase.js';

export async function loadCloud(uid) {
  const snap = await getDoc(doc(db, 'saves', uid));
  if (!snap.exists()) return null;
  const d = snap.data();
  try {
    return { state: JSON.parse(d.data), savedAt: d.savedAt || 0 };
  } catch {
    return null;
  }
}

export async function saveCloud(uid, state) {
  const savedAt = Date.now();
  await setDoc(doc(db, 'saves', uid), {
    data: JSON.stringify(state),
    savedAt,
    version: state.version,
    updatedAt: serverTimestamp(),
  });
  return savedAt;
}

// Marca neste celular de qual conta é o save local e quando foi a última sincronização
const META_KEY = 'elixiria_cloud_v1';
export function getMeta() {
  try {
    return JSON.parse(localStorage.getItem(META_KEY)) || { uid: null, syncedAt: 0 };
  } catch {
    return { uid: null, syncedAt: 0 };
  }
}
export function setMeta(meta) {
  try {
    localStorage.setItem(META_KEY, JSON.stringify(meta));
  } catch {
    /* ignora */
  }
}
export function clearMeta() {
  try {
    localStorage.removeItem(META_KEY);
  } catch {
    /* ignora */
  }
}
