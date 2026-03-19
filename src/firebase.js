import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "firebase/auth";
import { getDatabase, ref, get, set } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyDIubPzDtwW_1t1j78AgVGn97ptYJXMuBk",
  authDomain: "tracker-ccf55.firebaseapp.com",
  databaseURL: "https://tracker-ccf55-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "tracker-ccf55",
  storageBucket: "tracker-ccf55.firebasestorage.app",
  messagingSenderId: "857367070670",
  appId: "1:857367070670:web:fbeeabcbffcace0a1f4d9f",
  measurementId: "G-S86V1J2FXL",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
const provider = new GoogleAuthProvider();

export function signInWithGoogle() {
  return signInWithPopup(auth, provider);
}

export function signOutUser() {
  return signOut(auth);
}

export { onAuthStateChanged };

export function loadProgress(uid) {
  return get(ref(db, `users/${uid}/checked`)).then((snap) => snap.val() || {});
}

export function saveProgress(uid, checked) {
  return set(ref(db, `users/${uid}/checked`), checked);
}
