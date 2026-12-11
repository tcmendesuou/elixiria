// Conexão com o Firebase do Elixiria (projeto elixiria-9b8d0).
// Esta configuração não é secreta: quem protege os dados são as regras do Firestore (firestore.rules).
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyAMj_T-NtXRL2fezyyY3hW4SoAe1-3iy6Q',
  authDomain: 'elixiria-9b8d0.firebaseapp.com',
  projectId: 'elixiria-9b8d0',
  storageBucket: 'elixiria-9b8d0.firebasestorage.app',
  messagingSenderId: '48304635046',
  appId: '1:48304635046:web:22b70b9a7560544fbc0867',
  measurementId: 'G-6TCHYLP0QL',
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
