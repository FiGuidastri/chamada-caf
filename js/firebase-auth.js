import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence,
  signInWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyApQNijx1zYGd9Jb3genS7dRPU71dIGk6M",
  authDomain: "contas-29607.firebaseapp.com",
  projectId: "contas-29607",
  storageBucket: "contas-29607.firebasestorage.app",
  messagingSenderId: "561600803532",
  appId: "1:561600803532:web:d6da2952e430652987c869",
  measurementId: "G-4F2CVWKGLZ"
};

try {
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);

  await setPersistence(auth, browserLocalPersistence);

  window.ApontamentoFirebaseAuth?.setBridge({
    async signInWithEmailAndPassword(email, password) {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      return credential.user;
    },
    async signOut() {
      await signOut(auth);
    },
    onAuthStateChanged(callback) {
      return onAuthStateChanged(auth, callback);
    }
  });
} catch (error) {
  console.error("Erro ao inicializar Firebase Authentication.", error);
  window.ApontamentoFirebaseAuth?.setError(
    "Falha ao carregar o Firebase Authentication. Confira o dominio autorizado e a configuracao do app web."
  );
}
