import { initializeApp } from "https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  deleteDoc,
  collection,
  query,
  orderBy,
  limit,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js";

export const OperationType = {
  CREATE: "create",
  UPDATE: "update",
  DELETE: "delete",
  LIST: "list",
  GET: "get",
  WRITE: "write"
};

let app = null;
let auth = null;
let db = null;
let initPromise = null;
let currentUser = null;
let currentIsAdmin = false;

function buildAuthInfo(user) {
  if (!user) {
    return {
      userId: undefined,
      email: undefined,
      emailVerified: undefined,
      isAnonymous: undefined,
      providerInfo: []
    };
  }
  return {
    userId: user.uid,
    email: user.email,
    emailVerified: user.emailVerified,
    isAnonymous: user.isAnonymous,
    providerInfo: (user.providerData || []).map((p) => ({
      providerId: p.providerId,
      displayName: p.displayName,
      email: p.email,
      photoUrl: p.photoURL
    }))
  };
}

export function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: buildAuthInfo(auth?.currentUser)
  };
  console.error("Firestore Error:", JSON.stringify(errInfo));
  return new Error(errInfo.error);
}

async function testConnection() {
  if (!db) return;
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (error instanceof Error && error.message.includes("the client is offline")) {
      console.error("Please check your Firebase configuration.");
    }
  }
}

async function resolveAdminStatus(user) {
  if (!user || !user.emailVerified) return false;
  if (user.email === "amn.mkx@gmail.com") return true;
  if (!db) return false;
  try {
    const snap = await getDoc(doc(db, "admins", user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

function emitAuthState() {
  window.dispatchEvent(
    new CustomEvent("ssc:attendance-auth", {
      detail: {
        user: currentUser,
        isAdmin: currentIsAdmin
      }
    })
  );
}

async function init() {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    const res = await fetch("/firebase-applet-config.json", { cache: "no-store" });
    if (!res.ok) throw new Error("Unable to load Firebase client configuration.");
    const cfg = await res.json();

    app = initializeApp({
      apiKey: cfg.apiKey,
      authDomain: cfg.authDomain,
      projectId: cfg.projectId,
      storageBucket: cfg.storageBucket,
      messagingSenderId: cfg.messagingSenderId,
      appId: cfg.appId
    });
    auth = getAuth(app);
    db = cfg.firestoreDatabaseId
      ? getFirestore(app, cfg.firestoreDatabaseId)
      : getFirestore(app);

    await testConnection();

    onAuthStateChanged(auth, async (user) => {
      currentUser = user || null;
      currentIsAdmin = await resolveAdminStatus(currentUser);
      emitAuthState();
    });

    return { app, auth, db };
  })();
  return initPromise;
}

function sanitizeIdList(arr) {
  if (!Array.isArray(arr)) return [];
  const clean = [];
  const seen = new Set();
  for (const val of arr) {
    const n = Math.trunc(Number(val));
    if (Number.isInteger(n) && n >= 1 && n <= 200 && !seen.has(n)) {
      seen.add(n);
      clean.push(n);
      if (clean.length >= 100) break;
    }
  }
  return clean.sort((a, b) => a - b);
}

export async function signInAdmin() {
  await init();
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const cred = await signInWithPopup(auth, provider);
  currentUser = cred.user;
  currentIsAdmin = await resolveAdminStatus(currentUser);
  emitAuthState();
  return { user: currentUser, isAdmin: currentIsAdmin };
}

export async function signOutAdmin() {
  await init();
  await signOut(auth);
  currentUser = null;
  currentIsAdmin = false;
  emitAuthState();
}

export async function loadSessions() {
  await init();
  const path = "attendanceSessions";
  try {
    const q = query(collection(db, path), orderBy("order", "asc"), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() || {};
      return {
        id: d.id,
        title: String(data.title || d.id),
        date: String(data.date || ""),
        topic: String(data.topic || "Weekly Club Meeting"),
        order: Number.isInteger(data.order) ? data.order : 0,
        presentIds: sanitizeIdList(data.presentIds),
        lateIds: sanitizeIdList(data.lateIds),
        excusedIds: sanitizeIdList(data.excusedIds),
        updatedBy: data.updatedBy || "",
        _createdAt: data.createdAt || null,
        _existsInCloud: true
      };
    });
  } catch (err) {
    throw handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveSession(session) {
  await init();
  const user = auth?.currentUser;
  if (!user) throw new Error("Sign in as an authorized admin first.");
  if (!currentIsAdmin) throw new Error("Your account does not have admin permission to modify attendance.");

  const safeId = String(session.id || "")
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .slice(0, 64);
  if (!safeId) throw new Error("Invalid meeting session ID.");

  const isUpdate = Boolean(session._existsInCloud && session._createdAt);
  const path = `attendanceSessions/${safeId}`;
  const payload = {
    title: String(session.title || safeId).trim().slice(0, 100),
    date: String(session.date || "").trim().slice(0, 10),
    topic: String(session.topic || "Weekly Club Session").trim().slice(0, 160),
    order: Math.max(0, Math.min(500, Math.trunc(Number(session.order) || 0))),
    presentIds: sanitizeIdList(session.presentIds),
    lateIds: sanitizeIdList(session.lateIds),
    excusedIds: sanitizeIdList(session.excusedIds),
    updatedBy: user.uid,
    createdAt: isUpdate ? session._createdAt : serverTimestamp(),
    updatedAt: serverTimestamp()
  };

  try {
    await setDoc(doc(db, "attendanceSessions", safeId), payload);
    return safeId;
  } catch (err) {
    throw handleFirestoreError(err, isUpdate ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteSession(sessionId) {
  await init();
  const user = auth?.currentUser;
  if (!user || !currentIsAdmin) throw new Error("Admin sign-in is required.");
  const path = `attendanceSessions/${sessionId}`;
  try {
    await deleteDoc(doc(db, "attendanceSessions", sessionId));
  } catch (err) {
    throw handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function seedBaselineSessions(sessions) {
  for (const s of sessions) {
    await saveSession(s);
  }
}

window.SSCAttendanceFirebase = {
  init,
  signInAdmin,
  signOutAdmin,
  loadSessions,
  saveSession,
  deleteSession,
  seedBaselineSessions,
  getAuthState: () => ({ user: currentUser, isAdmin: currentIsAdmin })
};

init()
  .then(() => {
    window.dispatchEvent(new CustomEvent("ssc:attendance-ready"));
  })
  .catch((err) => {
    console.error("Attendance Firebase init error:", err);
  });
