// Reactive Auth + Admin Approval Client for Lucky's Post Office Guide.
// Works seamlessly against:
//   1. Production server/auth_server.py (Bearer sessions + SQLite PBKDF2 + Admin Approvals API)
//   2. Static GitHub Pages / Offline Local Sandbox mode (pre-seeded sandbox Admin 'admin' / 'Admin@2026',
//      staff users register as Pending, and Admin signs in to Approve / Reject / Revoke access).

export const SANDBOX_DEMO_ADMIN = {
  username: 'admin',
  password: 'Admin@2026',
  fullName: 'Division Administrator',
};

const AUTH_SANDBOX_KEY = 'luckys_po_guide_auth_sandbox_v1';
const SESSION_KEY = 'luckys_po_guide_session_v1';

const memStore = {};

function getStore() {
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    // Ignore storage access errors
  }
  return null;
}

function readJson(key, fallback) {
  const s = getStore();
  try {
    const raw = s ? s.getItem(key) : memStore[key];
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, val) {
  const raw = JSON.stringify(val);
  memStore[key] = raw;
  const s = getStore();
  if (s) {
    try {
      s.setItem(key, raw);
    } catch {
      // Ignore quota errors
    }
  }
}

function bytesToHex(buf) {
  const arr = new Uint8Array(buf);
  return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
}

function randomHex(len = 16) {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.getRandomValues) {
    const buf = new Uint8Array(len);
    globalThis.crypto.getRandomValues(buf);
    return bytesToHex(buf);
  }
  let out = '';
  for (let i = 0; i < len; i += 1) {
    out += Math.floor(Math.random() * 256).toString(16).padStart(2, '0');
  }
  return out;
}

async function hashPasswordClient(password, saltHex) {
  // Uses WebCrypto PBKDF2-SHA256 in browsers; deterministic salted fallback on runtimes without SubtleCrypto
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.subtle) {
    const enc = new TextEncoder();
    const keyMat = await globalThis.crypto.subtle.importKey(
      'raw',
      enc.encode(password),
      'PBKDF2',
      false,
      ['deriveBits']
    );
    const bits = await globalThis.crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: enc.encode(saltHex),
        iterations: 100000,
        hash: 'SHA-256',
      },
      keyMat,
      256
    );
    return `pbkdf2$${bytesToHex(bits)}`;
  }
  // Compact multi-round mixing fallback when SubtleCrypto is absent (RN Hermes dev fallback)
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  const input = `${saltHex}:${password}`;
  for (let round = 0; round < 64; round += 1) {
    for (let i = 0; i < input.length; i += 1) {
      const c = input.charCodeAt(i) ^ (round & 0xff);
      h1 = Math.imul(h1 ^ c, 16777619) >>> 0;
      h2 = Math.imul(h2 ^ ((c << 3) | round), 2246822519) >>> 0;
    }
  }
  return `mix64$${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
}

function getSandboxDb() {
  return readJson(AUTH_SANDBOX_KEY, { users: [], sessions: {} });
}

function saveSandboxDb(db) {
  writeJson(AUTH_SANDBOX_KEY, db);
}

export function loadSavedSession() {
  return readJson(SESSION_KEY, null); // { token, user, backendUrl }
}

export function saveSession(sess) {
  if (!sess) {
    delete memStore[SESSION_KEY];
    const s = getStore();
    if (s) {
      try {
        s.removeItem(SESSION_KEY);
      } catch {
        // Ignore
      }
    }
    return;
  }
  writeJson(SESSION_KEY, sess);
}

function normalizeUrl(url) {
  return String(url || '').trim().replace(/\/+$/, '');
}

export function parseServerParamFromLocation() {
  try {
    if (typeof globalThis === 'undefined' || !globalThis.location) return '';
    const params = new URLSearchParams(globalThis.location.search || '');
    const raw = params.get('server') || '';
    const cleaned = normalizeUrl(raw);
    if (cleaned && /^https?:\/\/[a-z0-9._-]+(:\d+)?(\/.*)?$/i.test(cleaned)) {
      return cleaned;
    }
  } catch {
    // Ignore malformed query string
  }
  return '';
}

export async function checkPythonServerHealth(backendUrl = '') {
  const url = normalizeUrl(backendUrl);
  if (!url) {
    return {
      ok: false,
      url: '',
      mode: 'local-sandbox',
      error: 'No Python server URL entered. Running in Local Browser Sandbox mode.',
    };
  }
  try {
    if (
      typeof globalThis !== 'undefined' &&
      globalThis.location?.protocol === 'https:' &&
      /^http:\/\//i.test(url) &&
      !/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/i.test(url)
    ) {
      return {
        ok: false,
        url,
        mode: 'mixed-content-blocked',
        error:
          'Browsers block plain http:// calls from HTTPS GitHub Pages (except 127.0.0.1). Host server/auth_server.py behind https:// (e.g., Render / Railway / Cloudflare Tunnel).',
      };
    }
  } catch {
    // Ignore location access errors
  }

  const startedAt = Date.now();
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 5000) : null;
  try {
    const resp = await fetch(`${url}/api/auth/health`, {
      method: 'GET',
      signal: controller ? controller.signal : undefined,
    });
    const latencyMs = Date.now() - startedAt;
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok || !data.ok) {
      return {
        ok: false,
        url,
        latencyMs,
        mode: 'server-error',
        error: data.error || `Server responded with HTTP ${resp.status}`,
      };
    }
    return {
      ok: true,
      url,
      latencyMs,
      mode: 'live-python-server',
      service: data.service || 'auth-approvals',
      runtime: data.runtime || 'python',
      pythonVersion: data.pythonVersion || '',
      adminExists: Boolean(data.adminExists),
      pendingCount: Number(data.pendingCount || 0),
      approvedCount: Number(data.approvedCount || 0),
      totalUsers: Number(data.totalUsers || 0),
      serverTime: data.serverTime || '',
    };
  } catch (err) {
    const isAbort = err?.name === 'AbortError';
    return {
      ok: false,
      url,
      mode: 'server-unreachable',
      error: isAbort
        ? 'Timed out after 5s connecting to Python auth server.'
        : `Unable to reach ${url} (${err?.message || 'network/CORS error'}). Confirm server/auth_server.py is running.`,
    };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function apiRequest(backendUrl, path, { method = 'GET', token = '', body = null } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const resp = await fetch(`${backendUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    const err = new Error(data.error || `Server error (HTTP ${resp.status})`);
    err.statusCode = resp.status;
    err.accountStatus = data.accountStatus || null;
    throw err;
  }
  return data;
}

export async function ensureSandboxDemoAdmin() {
  const db = getSandboxDb();
  const hasDemoAdmin = db.users.some(
    (u) => u.username === SANDBOX_DEMO_ADMIN.username && u.role === 'admin' && u.status === 'approved'
  );
  if (hasDemoAdmin) return db;
  const salt = randomHex(16);
  const passwordHash = await hashPasswordClient(SANDBOX_DEMO_ADMIN.password, salt);
  const now = new Date().toISOString();
  const existingIdx = db.users.findIndex((u) => u.username === SANDBOX_DEMO_ADMIN.username);
  const demoRecord = {
    id: `usr-${randomHex(8)}`,
    username: SANDBOX_DEMO_ADMIN.username,
    fullName: SANDBOX_DEMO_ADMIN.fullName,
    email: '',
    circle: 'Directorate / Division',
    designation: 'Administrator',
    role: 'admin',
    status: 'approved',
    salt,
    passwordHash,
    createdAt: now,
    reviewedAt: now,
    reviewedBy: 'sandbox-default',
  };
  if (existingIdx >= 0) db.users[existingIdx] = demoRecord;
  else db.users.push(demoRecord);
  saveSandboxDb(db);
  return db;
}

export async function getAuthBootstrapStatus(backendUrl = '') {
  const url = normalizeUrl(backendUrl);
  if (url) {
    const data = await apiRequest(url, '/api/auth/bootstrap-status');
    return { ...data, mode: 'server' };
  }
  const db = await ensureSandboxDemoAdmin();
  const adminExists = db.users.some((u) => u.role === 'admin' && u.status === 'approved');
  const pendingCount = db.users.filter((u) => u.status === 'pending').length;
  return {
    adminExists,
    pendingCount,
    allowBootstrap: !adminExists,
    mode: 'local-sandbox',
    demoAdmin: SANDBOX_DEMO_ADMIN,
  };
}

export async function bootstrapInitialAdmin({ backendUrl = '', username, fullName, password }) {
  const cleanUser = String(username || '').trim().toLowerCase();
  const cleanName = String(fullName || 'Division Administrator').trim();
  if (cleanUser.length < 3) throw new Error('Admin username must be at least 3 characters.');
  if (String(password || '').length < 8) throw new Error('Admin password must be at least 8 characters.');

  const url = normalizeUrl(backendUrl);
  if (url) {
    const res = await apiRequest(url, '/api/auth/bootstrap-admin', {
      method: 'POST',
      body: { username: cleanUser, fullName: cleanName, password },
    });
    const session = { token: res.token, user: res.user, backendUrl: url };
    saveSession(session);
    return session;
  }

  const db = getSandboxDb();
  if (db.users.some((u) => u.role === 'admin')) {
    throw new Error('An Admin account already exists on this browser. Sign in with your Admin credentials.');
  }
  const salt = randomHex(16);
  const passwordHash = await hashPasswordClient(password, salt);
  const now = new Date().toISOString();
  const adminUser = {
    id: `usr-${randomHex(8)}`,
    username: cleanUser,
    fullName: cleanName,
    email: '',
    circle: 'Directorate / Division',
    designation: 'Administrator',
    role: 'admin',
    status: 'approved',
    salt,
    passwordHash,
    createdAt: now,
    reviewedAt: now,
    reviewedBy: 'initial-setup',
  };
  db.users.push(adminUser);
  const token = `sbx_${randomHex(24)}`;
  db.sessions[token] = adminUser.id;
  saveSandboxDb(db);

  const publicUser = sanitizePublicUser(adminUser);
  const session = { token, user: publicUser, backendUrl: '' };
  saveSession(session);
  return session;
}

export async function registerStaffUser({
  backendUrl = '',
  username,
  fullName,
  email = '',
  circle = '',
  designation = 'Postal Assistant',
  password,
}) {
  const cleanUser = String(username || '').trim().toLowerCase();
  const cleanName = String(fullName || '').trim();
  if (cleanUser.length < 3) throw new Error('Username must be at least 3 characters.');
  if (cleanName.length < 2) throw new Error('Full name is required.');
  if (String(password || '').length < 8) throw new Error('Password must be at least 8 characters.');

  const url = normalizeUrl(backendUrl);
  if (url) {
    return apiRequest(url, '/api/auth/register', {
      method: 'POST',
      body: { username: cleanUser, fullName: cleanName, email, circle, designation, password },
    });
  }

  const db = getSandboxDb();
  if (db.users.some((u) => u.username === cleanUser)) {
    throw new Error('Username already registered. Sign in or await Admin approval.');
  }
  const salt = randomHex(16);
  const passwordHash = await hashPasswordClient(password, salt);
  const now = new Date().toISOString();
  const newUser = {
    id: `usr-${randomHex(8)}`,
    username: cleanUser,
    fullName: cleanName,
    email: String(email || '').trim(),
    circle: String(circle || 'All India').trim(),
    designation: String(designation || 'Postal Assistant').trim(),
    role: 'user',
    status: 'pending',
    salt,
    passwordHash,
    createdAt: now,
    reviewedAt: null,
    reviewedBy: null,
  };
  db.users.push(newUser);
  saveSandboxDb(db);

  return {
    ok: true,
    status: 'pending',
    message: `Registration submitted for '${cleanUser}'. Admin approval is required before signing in.`,
  };
}

export async function loginAccount({ backendUrl = '', username, password, expectedRole = null }) {
  const cleanUser = String(username || '').trim().toLowerCase();
  if (!cleanUser || !password) throw new Error('Username and password are required.');

  const url = normalizeUrl(backendUrl);
  if (url) {
    const res = await apiRequest(url, '/api/auth/login', {
      method: 'POST',
      body: { username: cleanUser, password, expectedRole },
    });
    const session = { token: res.token, user: res.user, backendUrl: url };
    saveSession(session);
    return session;
  }

  const db = await ensureSandboxDemoAdmin();
  const found = db.users.find((u) => u.username === cleanUser);
  if (!found) {
    throw new Error('Invalid username or password.');
  }
  const checkHash = await hashPasswordClient(password, found.salt);
  if (checkHash !== found.passwordHash) {
    throw new Error('Invalid username or password.');
  }
  if (expectedRole === 'admin' && found.role !== 'admin') {
    throw new Error('This account does not have Admin privileges. Use Staff User Login.');
  }
  if (found.status === 'pending') {
    const err = new Error('Sign-in blocked: Your account is awaiting Admin approval.');
    err.accountStatus = 'pending';
    throw err;
  }
  if (found.status !== 'approved') {
    const err = new Error(`Access ${found.status}: Contact the Admin to restore approval.`);
    err.accountStatus = found.status;
    throw err;
  }

  const token = `sbx_${randomHex(24)}`;
  db.sessions[token] = found.id;
  saveSandboxDb(db);

  const session = { token, user: sanitizePublicUser(found), backendUrl: '' };
  saveSession(session);
  return session;
}

export async function verifyActiveSession(session) {
  if (!session || !session.token) return null;
  const url = normalizeUrl(session.backendUrl);
  if (url) {
    try {
      const res = await apiRequest(url, '/api/auth/me', { token: session.token });
      const updated = { ...session, user: res.user };
      saveSession(updated);
      return updated;
    } catch {
      saveSession(null);
      return null;
    }
  }
  const db = getSandboxDb();
  const uid = db.sessions[session.token];
  const user = db.users.find((u) => u.id === uid && u.status === 'approved');
  if (!user) {
    saveSession(null);
    return null;
  }
  const updated = { token: session.token, user: sanitizePublicUser(user), backendUrl: '' };
  saveSession(updated);
  return updated;
}

export async function logoutAccount(session) {
  if (session?.backendUrl && session?.token) {
    try {
      await apiRequest(normalizeUrl(session.backendUrl), '/api/auth/logout', {
        method: 'POST',
        token: session.token,
      });
    } catch {
      // Clear local session regardless
    }
  } else if (session?.token) {
    const db = getSandboxDb();
    delete db.sessions[session.token];
    saveSandboxDb(db);
  }
  saveSession(null);
}

export async function listManagedUsers(session) {
  if (!session?.token || session?.user?.role !== 'admin') {
    throw new Error('Admin session required.');
  }
  const url = normalizeUrl(session.backendUrl);
  if (url) {
    return apiRequest(url, '/api/admin/users', { token: session.token });
  }
  const db = getSandboxDb();
  const users = db.users
    .map(sanitizePublicUser)
    .sort((a, b) => (a.status === 'pending' ? -1 : 1) - (b.status === 'pending' ? -1 : 1));
  return {
    users,
    counts: {
      pending: users.filter((u) => u.status === 'pending').length,
      approved: users.filter((u) => u.status === 'approved').length,
      rejected: users.filter((u) => u.status === 'rejected' || u.status === 'revoked').length,
    },
  };
}

export async function decideUserApproval(session, { userId, decision }) {
  if (!session?.token || session?.user?.role !== 'admin') {
    throw new Error('Admin session required.');
  }
  if (!['approved', 'rejected', 'revoked'].includes(decision)) {
    throw new Error('Invalid approval decision.');
  }
  const url = normalizeUrl(session.backendUrl);
  if (url) {
    return apiRequest(url, '/api/admin/decision', {
      method: 'POST',
      token: session.token,
      body: { userId, decision },
    });
  }
  const db = getSandboxDb();
  const target = db.users.find((u) => u.id === userId);
  if (!target) throw new Error('User not found.');
  if (target.id === session.user.id && decision !== 'approved') {
    throw new Error('Active Admin cannot revoke their own session.');
  }
  target.status = decision;
  target.reviewedAt = new Date().toISOString();
  target.reviewedBy = session.user.username;
  if (decision !== 'approved') {
    for (const [tok, uid] of Object.entries(db.sessions)) {
      if (uid === target.id) delete db.sessions[tok];
    }
  }
  saveSandboxDb(db);
  return { ok: true, user: sanitizePublicUser(target) };
}

function sanitizePublicUser(u) {
  return {
    id: u.id,
    username: u.username,
    fullName: u.fullName,
    email: u.email || '',
    circle: u.circle || '',
    designation: u.designation || '',
    role: u.role,
    status: u.status,
    createdAt: u.createdAt,
    reviewedAt: u.reviewedAt,
    reviewedBy: u.reviewedBy,
  };
}
