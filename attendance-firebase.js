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
  where,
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

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
export const ANNOUNCEMENT_CATEGORIES = [
  "General",
  "Meeting",
  "Observation",
  "Competition",
  "Reminder"
];

export const ANNOUNCEMENT_ROLES = [
  "Club Head",
  "Authorized Advisor",
  "President",
  "Vice President",
  "Secretary",
  "Officer"
];

export const ANNOUNCEMENT_LIMITS = {
  titleMin: 3,
  titleMax: 120,
  bodyMin: 5,
  bodyMax: 1500,
  authorNameMin: 2,
  authorNameMax: 80
};

let app = null;
let auth = null;
let db = null;
let initPromise = null;
let currentUser = null;
let currentIsAdmin = false;
let currentAdminProfile = null;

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
  throw new Error(JSON.stringify(errInfo));
}

export function formatFirestoreErrorMessage(err) {
  const raw = err instanceof Error ? err.message : String(err || "Unknown error");
  if (raw.startsWith("{")) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.error === "string") return parsed.error;
    } catch {
      // Fall back to raw message
    }
  }
  return raw;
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

async function resolveAdminState(user) {
  if (!user || !user.emailVerified) {
    return { isAdmin: false, profile: null };
  }
  if (user.email === "amn.mkx@gmail.com") {
    return {
      isAdmin: true,
      profile: {
        displayName: (user.displayName || "Club Head").trim().slice(0, ANNOUNCEMENT_LIMITS.authorNameMax),
        role: "Club Head"
      }
    };
  }
  if (!db) return { isAdmin: false, profile: null };
  try {
    const snap = await getDoc(doc(db, "admins", user.uid));
    if (!snap.exists()) return { isAdmin: false, profile: null };
    const data = snap.data() || {};
    return {
      isAdmin: true,
      profile: {
        displayName: String(data.displayName || user.displayName || "Club Officer").trim().slice(0, ANNOUNCEMENT_LIMITS.authorNameMax),
        role: data.role === "admin" ? "Club Head" : "Officer"
      }
    };
  } catch {
    return { isAdmin: false, profile: null };
  }
}

function emitAuthState() {
  window.dispatchEvent(
    new CustomEvent("ssc:attendance-auth", {
      detail: {
        user: currentUser,
        isAdmin: currentIsAdmin,
        adminProfile: currentAdminProfile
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
      const resolved = await resolveAdminState(currentUser);
      currentIsAdmin = resolved.isAdmin;
      currentAdminProfile = resolved.profile;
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

function sanitizeDocId(rawId, fallbackPrefix = "doc") {
  const cleaned = String(rawId || "")
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
  if (cleaned) return cleaned;
  return `${fallbackPrefix}-${Date.now().toString(36)}`;
}

function toMillis(ts) {
  if (!ts) return 0;
  if (typeof ts.toMillis === "function") return ts.toMillis();
  if (typeof ts.seconds === "number") return ts.seconds * 1000;
  return 0;
}

export async function signInAdmin() {
  await init();
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const cred = await signInWithPopup(auth, provider);
  currentUser = cred.user;
  const resolved = await resolveAdminState(currentUser);
  currentIsAdmin = resolved.isAdmin;
  currentAdminProfile = resolved.profile;
  emitAuthState();
  return { user: currentUser, isAdmin: currentIsAdmin, adminProfile: currentAdminProfile };
}

export async function signOutAdmin() {
  await init();
  await signOut(auth);
  currentUser = null;
  currentIsAdmin = false;
  currentAdminProfile = null;
  emitAuthState();
}

export async function loadSessions() {
  await init();
  const path = "attendanceSessions";
  try {
    const q = query(
      collection(db, path),
      where("order", ">=", 0),
      orderBy("order", "asc"),
      limit(60)
    );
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
    handleFirestoreError(err, OperationType.LIST, path);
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
    handleFirestoreError(err, isUpdate ? OperationType.UPDATE : OperationType.CREATE, path);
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
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function seedBaselineSessions(sessions) {
  for (const s of sessions) {
    await saveSession(s);
  }
}

export async function loadAnnouncements() {
  await init();
  const path = "announcements";
  try {
    const q = query(
      collection(db, path),
      where("published", "==", true),
      limit(50)
    );
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => {
      const data = d.data() || {};
      return {
        id: d.id,
        title: String(data.title || ""),
        body: String(data.body || ""),
        category: ANNOUNCEMENT_CATEGORIES.includes(data.category) ? data.category : "General",
        pinned: Boolean(data.pinned),
        published: data.published !== false,
        authorName: String(data.authorName || "Club Leadership"),
        authorRole: ANNOUNCEMENT_ROLES.includes(data.authorRole) ? data.authorRole : "Club Head",
        authorUid: String(data.authorUid || ""),
        createdAtMs: toMillis(data.createdAt),
        updatedAtMs: toMillis(data.updatedAt),
        _createdAt: data.createdAt || null,
        _existsInCloud: true
      };
    });
    items.sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.createdAtMs - a.createdAtMs;
    });
    return items;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveAnnouncement(item) {
  await init();
  const user = auth?.currentUser;
  if (!user || !user.emailVerified) {
    throw new Error("Sign in with a verified Google account first.");
  }
  if (!currentIsAdmin) {
    throw new Error("Only authorized club heads and admins can publish announcements.");
  }

  const title = String(item.title || "").trim().slice(0, ANNOUNCEMENT_LIMITS.titleMax);
  const body = String(item.body || "").trim().slice(0, ANNOUNCEMENT_LIMITS.bodyMax);
  const authorName = String(item.authorName || currentAdminProfile?.displayName || user.displayName || "Club Head")
    .trim()
    .slice(0, ANNOUNCEMENT_LIMITS.authorNameMax);
  const category = ANNOUNCEMENT_CATEGORIES.includes(item.category) ? item.category : "General";
  const authorRole = ANNOUNCEMENT_ROLES.includes(item.authorRole)
    ? item.authorRole
    : (currentAdminProfile?.role || "Club Head");

  if (title.length < ANNOUNCEMENT_LIMITS.titleMin) {
    throw new Error(`Headline must be at least ${ANNOUNCEMENT_LIMITS.titleMin} characters.`);
  }
  if (body.length < ANNOUNCEMENT_LIMITS.bodyMin) {
    throw new Error(`Announcement message must be at least ${ANNOUNCEMENT_LIMITS.bodyMin} characters.`);
  }
  if (authorName.length < ANNOUNCEMENT_LIMITS.authorNameMin) {
    throw new Error(`Author name must be at least ${ANNOUNCEMENT_LIMITS.authorNameMin} characters.`);
  }

  const isUpdate = Boolean(item._existsInCloud && item._createdAt);
  const safeId = sanitizeDocId(
    item.id || `ann-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    "ann"
  );
  const path = `announcements/${safeId}`;

  const payload = {
    title,
    body,
    category,
    pinned: Boolean(item.pinned),
    published: true,
    authorName,
    authorRole,
    authorUid: user.uid,
    createdAt: isUpdate ? item._createdAt : serverTimestamp(),
    updatedAt: serverTimestamp()
  };

  try {
    await setDoc(doc(db, "announcements", safeId), payload);
    return safeId;
  } catch (err) {
    handleFirestoreError(err, isUpdate ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteAnnouncement(announcementId) {
  await init();
  const user = auth?.currentUser;
  if (!user || !currentIsAdmin) {
    throw new Error("Only authorized club heads and admins can delete announcements.");
  }
  const safeId = sanitizeDocId(announcementId, "");
  if (!safeId) throw new Error("Invalid announcement ID.");
  const path = `announcements/${safeId}`;
  try {
    await deleteDoc(doc(db, "announcements", safeId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function grantClubHeadAccess({ uid, displayName, role }) {
  await init();
  const user = auth?.currentUser;
  if (!user || !currentIsAdmin) {
    throw new Error("Only authorized club admins can add club head access.");
  }
  const safeUid = sanitizeDocId(uid, "");
  const cleanName = String(displayName || "").trim().slice(0, ANNOUNCEMENT_LIMITS.authorNameMax);
  const cleanRole = role === "admin" ? "admin" : "officer";
  if (!safeUid || safeUid.length > 128) throw new Error("Enter a valid Google sign-in UID.");
  if (cleanName.length < 2) throw new Error("Display name must be at least 2 characters.");

  const path = `admins/${safeUid}`;
  try {
    await setDoc(doc(db, "admins", safeUid), {
      displayName: cleanName,
      role: cleanRole,
      grantedBy: user.uid,
      createdAt: serverTimestamp()
    });
    return safeUid;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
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
  loadAnnouncements,
  saveAnnouncement,
  deleteAnnouncement,
  grantClubHeadAccess,
  formatFirestoreErrorMessage,
  ANNOUNCEMENT_CATEGORIES,
  ANNOUNCEMENT_ROLES,
  ANNOUNCEMENT_LIMITS,
  getAuthState: () => ({
    user: currentUser,
    isAdmin: currentIsAdmin,
    adminProfile: currentAdminProfile
  })
};

init()
  .then(() => {
    window.dispatchEvent(new CustomEvent("ssc:attendance-ready"));
  })
  .catch((err) => {
    console.error("Attendance Firebase init error:", err);
  });
