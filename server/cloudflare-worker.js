const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;
const PASSWORD_ITERATIONS_PER_STAGE = 100_000;
const textEncoder = new TextEncoder();

function bytesToHex(bytes) {
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function randomHex(length = 16) {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

async function hashPassword(password, saltHex) {
  let input = textEncoder.encode(password);
  for (let stage = 0; stage < 2; stage += 1) {
    const key = await crypto.subtle.importKey('raw', input, 'PBKDF2', false, ['deriveBits']);
    input = await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: textEncoder.encode(`${saltHex}:${stage}`),
        iterations: PASSWORD_ITERATIONS_PER_STAGE,
        hash: 'SHA-256',
      },
      key,
      256
    );
  }
  return bytesToHex(input);
}

async function hashToken(token) {
  return bytesToHex(await crypto.subtle.digest('SHA-256', textEncoder.encode(token)));
}

function hashesMatch(left, right) {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return difference === 0;
}

function publicUser(row) {
  return {
    id: row.id,
    username: row.username,
    fullName: row.full_name,
    email: row.email || '',
    circle: row.circle || '',
    designation: row.designation || '',
    role: row.role,
    status: row.status,
    createdAt: row.created_at,
    reviewedAt: row.reviewed_at,
    reviewedBy: row.reviewed_by,
  };
}

function response(request, env, body, status = 200) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  };
  const origin = request.headers.get('Origin');
  const allowedOrigins = (env.AUTH_CORS_ORIGINS || '').split(',').map((item) => item.trim()).filter(Boolean);
  if (!origin || !allowedOrigins.length || allowedOrigins.includes(origin)) {
    headers['Access-Control-Allow-Origin'] = allowedOrigins.length ? origin || allowedOrigins[0] : '*';
    if (allowedOrigins.length) headers.Vary = 'Origin';
  }
  headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
  headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization';
  return new Response(body === null ? null : JSON.stringify(body), { status, headers });
}

function jsonError(request, env, message, status = 400) {
  return response(request, env, { error: message }, status);
}

function isoNow() {
  return new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
}

async function ensureConfiguredAdmin(env) {
  const username = String(env.ADMIN_USERNAME || '').trim().toLowerCase();
  const password = String(env.ADMIN_PASSWORD || '');
  if (!username && !password) return;
  if (username.length < 3 || password.length < 8) {
    throw new Error('Cloudflare Worker ADMIN_USERNAME and ADMIN_PASSWORD secrets are invalid.');
  }

  const existing = await env.DB.prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1").first();
  if (existing) return;

  const salt = randomHex();
  const passwordHash = await hashPassword(password, salt);
  const now = isoNow();
  await env.DB.prepare(
    `INSERT OR IGNORE INTO users
      (id, username, full_name, email, circle, designation, role, status,
       password_salt, password_hash, created_at, reviewed_at, reviewed_by)
     SELECT ?, ?, ?, '', 'Directorate / Division', 'Administrator', 'admin', 'approved',
       ?, ?, ?, ?, 'cloudflare-secret-bootstrap'
     WHERE NOT EXISTS (SELECT 1 FROM users WHERE role = 'admin')`
  )
    .bind(`usr-${randomHex(8)}`, username, 'Division Administrator', salt, passwordHash, now, now)
    .run();
}

async function statusCounts(env) {
  const { results = [] } = await env.DB.prepare(
    'SELECT role, status, COUNT(*) AS count FROM users GROUP BY role, status'
  ).all();
  const counts = { adminExists: false, pendingCount: 0, approvedCount: 0, totalUsers: 0 };
  for (const row of results) {
    const count = Number(row.count);
    counts.totalUsers += count;
    if (row.status === 'pending') counts.pendingCount += count;
    if (row.status === 'approved') counts.approvedCount += count;
    if (row.role === 'admin' && row.status === 'approved') counts.adminExists = true;
  }
  return counts;
}

async function authenticate(request, env) {
  const authorization = request.headers.get('Authorization') || '';
  if (!authorization.startsWith('Bearer ')) return null;
  const tokenHash = await hashToken(authorization.slice(7).trim());
  const session = await env.DB.prepare(
    'SELECT user_id, expires_at FROM sessions WHERE token_hash = ?'
  ).bind(tokenHash).first();
  if (!session) return null;
  if (Number(session.expires_at) < Math.floor(Date.now() / 1000)) {
    await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(tokenHash).run();
    return null;
  }
  const row = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(session.user_id).first();
  if (!row || row.status !== 'approved') return null;
  return publicUser(row);
}

async function readJson(request) {
  const length = Number(request.headers.get('Content-Length') || 0);
  if (length > 65_536) return null;
  const raw = await request.text();
  if (raw.length > 65_536) return null;
  try {
    return JSON.parse(raw || '{}');
  } catch {
    return null;
  }
}

async function createUser(
  env,
  {
    username,
    fullName,
    email = '',
    circle = '',
    designation = 'Postal Assistant (PA/SA)',
    password,
    role = 'user',
    status = 'approved',
    reviewedBy = 'self-signup',
  }
) {
  const cleanUsername = String(username || '').trim().toLowerCase();
  const cleanName = String(fullName || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (cleanUsername.length < 3) throw new Error('Username must be at least 3 characters.');
  if (cleanName.length < 2) throw new Error('Full name is required.');
  if (String(password || '').length < 8) throw new Error('Password must be at least 8 characters.');

  const salt = randomHex();
  const passwordHash = await hashPassword(password, salt);
  const id = `usr-${randomHex(8)}`;
  const createdAt = isoNow();
  const reviewedAt = status === 'approved' ? createdAt : null;
  const revBy = status === 'approved' ? reviewedBy : null;
  try {
    await env.DB.prepare(
      `INSERT INTO users
        (id, username, full_name, email, circle, designation, role, status,
         password_salt, password_hash, created_at, reviewed_at, reviewed_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(id, cleanUsername, cleanName, cleanEmail, String(circle || 'All India').trim(),
        String(designation || 'Postal Assistant (PA/SA)').trim(), role, status, salt, passwordHash, createdAt, reviewedAt, revBy)
      .run();
  } catch (error) {
    if (String(error?.message || '').includes('UNIQUE constraint failed: users.username')) {
      throw new Error('Username already exists. Please sign in instead.');
    }
    throw error;
  }
  return publicUser(await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(id).first());
}

async function issueSession(env, userId) {
  const token = randomHex(32);
  const now = isoNow();
  await env.DB.prepare(
    'INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)'
  ).bind(await hashToken(token), userId, Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS, now).run();
  return token;
}

async function handle(request, env) {
  if (request.method === 'OPTIONS') return response(request, env, null, 204);
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;

  if (method === 'GET' && (path === '/' || path === '/index.json')) {
    return response(request, env, {
      ok: true,
      service: "Lucky's Post Office Guide — Cloudflare Auth Server",
      healthEndpoint: '/api/auth/health',
      bootstrapEndpoint: '/api/auth/bootstrap-status',
    });
  }

  if (method === 'GET' && (path === '/api/auth/health' || path === '/api/auth/bootstrap-status')) {
    await ensureConfiguredAdmin(env);
    const counts = await statusCounts(env);
    if (path.endsWith('/health')) {
      return response(request, env, {
        ok: true,
        service: 'auth-approvals',
        runtime: 'cloudflare-workers',
        ...counts,
        serverTime: isoNow(),
      });
    }
    return response(request, env, {
      ...counts,
      allowBootstrap: false,
      selfSignupEnabled: String(env.REQUIRE_ADMIN_APPROVAL || '0') !== '1',
      mode: 'server',
    });
  }

  if (method === 'GET' && path === '/api/auth/me') {
    const user = await authenticate(request, env);
    return user ? response(request, env, { user }) : jsonError(request, env, 'Unauthorized or session expired.', 401);
  }

  if (method === 'GET' && path === '/api/admin/users') {
    const admin = await authenticate(request, env);
    if (!admin || admin.role !== 'admin') return jsonError(request, env, 'Admin privileges required.', 403);
    const { results = [] } = await env.DB.prepare(
      `SELECT * FROM users
       ORDER BY CASE status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END, created_at DESC`
    ).all();
    const users = results.map(publicUser);
    return response(request, env, {
      users,
      counts: {
        pending: users.filter((user) => user.status === 'pending').length,
        approved: users.filter((user) => user.status === 'approved').length,
        rejected: users.filter((user) => ['rejected', 'revoked'].includes(user.status)).length,
      },
    });
  }

  if (method !== 'POST') return jsonError(request, env, 'Not found', 404);
  const body = await readJson(request);
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return jsonError(request, env, 'Invalid JSON body');
  }

  if (path === '/api/auth/bootstrap-admin') {
    return jsonError(request, env, 'Initial Admin setup is disabled. Configure ADMIN_USERNAME and ADMIN_PASSWORD as Cloudflare Worker secrets.', 403);
  }

  if (path === '/api/auth/register') {
    try {
      const requireApproval = String(env.REQUIRE_ADMIN_APPROVAL || '0') === '1';
      const initialStatus = requireApproval ? 'pending' : 'approved';
      const user = await createUser(env, {
        ...body,
        role: 'user',
        status: initialStatus,
        reviewedBy: requireApproval ? null : 'self-signup',
      });
      if (initialStatus === 'approved') {
        const token = await issueSession(env, user.id);
        return response(request, env, {
          ok: true,
          status: 'approved',
          token,
          user,
          message: `Welcome, ${user.fullName}! Your learner account is active.`,
        }, 201);
      }
      return response(request, env, {
        ok: true,
        status: 'pending',
        message: `Registration submitted for '${user.username}'. Admin approval is required before signing in.`,
      }, 201);
    } catch (error) {
      return jsonError(request, env, error.message, 400);
    }
  }

  if (path === '/api/auth/login') {
    const identifier = String(body.username || '').trim().toLowerCase();
    const password = String(body.password || '');
    if (!identifier || !password) return jsonError(request, env, 'Username or email and password are required.');
    const row = await env.DB.prepare(
      'SELECT * FROM users WHERE username = ? OR (email != "" AND LOWER(email) = ?) LIMIT 1'
    ).bind(identifier, identifier).first();
    if (!row || !hashesMatch(await hashPassword(password, row.password_salt), row.password_hash)) {
      return jsonError(request, env, 'Invalid username/email or password.', 401);
    }
    if (body.expectedRole === 'admin' && row.role !== 'admin') {
      return jsonError(request, env, 'This account does not have Admin privileges.', 403);
    }
    if (row.status === 'pending') {
      return response(request, env, {
        error: 'Sign-in blocked: Your account is pending Admin approval.',
        accountStatus: 'pending',
      }, 403);
    }
    if (row.status !== 'approved') {
      return response(request, env, {
        error: `Access ${row.status}: Contact the Admin to restore approval.`,
        accountStatus: row.status,
      }, 403);
    }
    return response(request, env, { token: await issueSession(env, row.id), user: publicUser(row) });
  }

  if (path === '/api/auth/logout') {
    const authorization = request.headers.get('Authorization') || '';
    if (authorization.startsWith('Bearer ')) {
      await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?')
        .bind(await hashToken(authorization.slice(7).trim())).run();
    }
    return response(request, env, { ok: true });
  }

  if (path === '/api/admin/decision') {
    const admin = await authenticate(request, env);
    if (!admin || admin.role !== 'admin') return jsonError(request, env, 'Admin privileges required.', 403);
    const userId = String(body.userId || '');
    const decision = body.decision;
    if (!['approved', 'rejected', 'revoked'].includes(decision)) {
      return jsonError(request, env, 'Decision must be approved, rejected, or revoked.');
    }
    if (userId === admin.id && decision !== 'approved') {
      return jsonError(request, env, 'Active Admin cannot revoke their own account.');
    }
    const reviewedAt = isoNow();
    const update = await env.DB.prepare(
      'UPDATE users SET status = ?, reviewed_at = ?, reviewed_by = ? WHERE id = ?'
    ).bind(decision, reviewedAt, admin.username, userId).run();
    if (!update.meta.changes) return jsonError(request, env, 'User not found.', 404);
    if (decision !== 'approved') {
      await env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(userId).run();
    }
    const row = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(userId).first();
    return response(request, env, { ok: true, user: publicUser(row) });
  }

  return jsonError(request, env, 'Not found', 404);
}

export default {
  async fetch(request, env) {
    try {
      return await handle(request, env);
    } catch (error) {
      console.error('Auth Worker request failed:', error);
      return jsonError(request, env, 'Authentication service error.', 500);
    }
  },
};
