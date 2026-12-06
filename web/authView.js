import { SANDBOX_DEMO_ADMIN } from '../src/utils/authClient.js?v=20261207f';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderPythonServerPanel(state) {
  const configuredUrl = state.prefs.authBackendUrl || '';
  const draftUrl = state.authDraftBackendUrl ?? configuredUrl;
  const health = state.serverHealth;
  const isConnected = Boolean(configuredUrl && health?.ok);

  return `
    <article class="card" style="margin-top:12px;">
      <div class="row-between">
        <div>
          <div class="topic-area">LIVE PYTHON AUTH SERVER INTEGRATION</div>
          <h3 class="topic-title" style="margin-top:4px;">Connect GitHub Pages → Python SQLite Backend</h3>
        </div>
        <span class="badge ${isConnected ? 'done' : configuredUrl ? 'danger' : 'warn'}">
          ${
            isConnected
              ? `LIVE PYTHON (${esc(health.latencyMs ?? 0)}ms)`
              : configuredUrl
                ? 'SERVER UNREACHABLE'
                : 'LOCAL SANDBOX MODE'
          }
        </span>
      </div>

      <p class="field-line" style="margin-top:8px;">
        GitHub Pages serves static files only; to share real multi-user Sign-Up &amp; Admin Approvals across devices, run or deploy <code>server/auth_server.py</code> (Render blueprint <code>render.yaml</code>, <code>Dockerfile</code>, or local <code>http://127.0.0.1:8787</code>) and connect its URL below or pass <code>?server=https://...</code>.
      </p>

      <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:10px;">
        <input
          id="auth-server-input"
          type="url"
          class="search-box"
          style="flex:1; min-width:230px; margin-bottom:0;"
          value="${esc(draftUrl)}"
          placeholder="https://your-auth.onrender.com or http://127.0.0.1:8787"
          aria-label="Live Python Auth Server URL"
        />
        <button type="button" class="pill" data-auth-test-srv="1">Test Health</button>
        <button type="button" class="pill active" data-auth-save-srv="1">Connect Server</button>
        ${
          configuredUrl
            ? '<button type="button" class="pill" data-auth-clear-srv="1">Use Local Sandbox</button>'
            : ''
        }
      </div>

      ${
        health
          ? `
            <div class="notice ${health.ok ? '' : 'danger'}" style="margin-top:10px; margin-bottom:0;">
              <div class="notice-label">${health.ok ? 'LIVE PYTHON SERVER VERIFIED (/api/auth/health)' : 'PYTHON SERVER DIAGNOSTICS'}</div>
              <div class="notice-body">
                ${
                  health.ok
                    ? `Connected to <code>${esc(health.url)}</code> · Python ${esc(health.pythonVersion || '3')} · Latency ${esc(health.latencyMs)}ms · Accounts: ${esc(health.approvedCount)} approved, ${esc(health.pendingCount)} pending (${esc(health.totalUsers)} total).`
                    : esc(health.error || 'Unable to verify server health.')
                }
              </div>
            </div>
          `
          : ''
      }

      ${
        configuredUrl
          ? `
            <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-top:10px;">
              <button type="button" class="pill" data-auth-copy-invite="1">Copy Staff Invite Link (?server=...)</button>
              ${state.serverInviteCopied ? `<span class="topic-area">${esc(state.serverInviteCopied)}</span>` : ''}
            </div>
          `
          : ''
      }
    </article>
  `;
}
function statusBadgeClass(st) {
  if (st === 'approved') return 'done';
  if (st === 'rejected' || st === 'revoked') return 'danger';
  return 'warn';
}

export function renderAuthGate(state, copy) {
  const isTe = state.prefs.lang === 'te';
  const authTab = state.authTab || 'user-login'; // user-login | register | admin-login
  const bootstrap = state.authBootstrap || { adminExists: true, pendingCount: 0, mode: 'local-sandbox' };
  const isServer = Boolean(state.prefs.authBackendUrl);

  return `
    <div class="section-head">
      <div class="eyebrow">ACCESS CONTROL · ADMIN &amp; STAFF PORTAL</div>
      <h2 class="h2">${esc(copy.brandTitle)}</h2>
      <p class="subtitle">${
        isTe
          ? 'పోస్టల్ సిబ్బంది లాగిన్, కొత్త ఖాతా అభ్యర్థన మరియు అడ్మిన్ ఆమోద ప్యానెల్.'
          : 'Sign in with an approved staff account, submit a new user request, or sign in as Admin to approve pending users.'
      }</p>
    </div>

    <div class="notice ${isServer ? '' : 'warn'}">
      <div class="notice-label">${isServer ? 'PRODUCTION SERVER AUTH ACTIVE' : 'OPEN-SOURCE LOCAL BROWSER SANDBOX AUTH'}</div>
      <div class="notice-body">${
        isServer
          ? `Connected to ${esc(state.prefs.authBackendUrl)}. User registrations stay pending until Admin approves them on the server.`
          : `Default Sandbox Admin credentials — Username: <strong>${esc(SANDBOX_DEMO_ADMIN.username)}</strong> · Password: <strong>${esc(SANDBOX_DEMO_ADMIN.password)}</strong>. Staff Sign-Ups stay Pending until approved by Admin. Connect <code>server/auth_server.py</code> below for multi-device enforcement.`
      }</div>
    </div>

    <div class="pill-row">
      <button type="button" class="pill ${authTab === 'user-login' ? 'active' : ''}" data-auth-tab="user-login">
        ${isTe ? 'సిబ్బంది లాగిన్' : 'Staff User Login'}
      </button>
      <button type="button" class="pill ${authTab === 'register' ? 'active' : ''}" data-auth-tab="register">
        ${isTe ? 'కొత్త ఖాతా అభ్యర్థన' : 'User Sign-Up'}
      </button>
      <button type="button" class="pill ${authTab === 'admin-login' ? 'active' : ''}" data-auth-tab="admin-login">
        ${
          !bootstrap.adminExists
            ? (isTe ? 'మొదటి అడ్మిన్ సెటప్' : 'Claim First Admin')
            : `Admin Login${bootstrap.pendingCount ? ` (${bootstrap.pendingCount})` : ''}`
        }
      </button>
    </div>

    <article class="card">
      <h3 class="topic-title" style="margin-bottom:10px;">
        ${
          authTab === 'register'
            ? 'Request Staff Account (Admin Approval Required)'
            : authTab === 'admin-login'
              ? (!bootstrap.adminExists ? 'Initialize First Admin Account' : 'Administrator Sign In')
              : 'Staff User Sign In'
        }
      </h3>

      <form id="auth-form" style="display:flex; flex-direction:column; gap:10px;">
        ${
          authTab === 'admin-login' && !isServer && bootstrap.adminExists
            ? `
              <div class="notice" style="margin:0 0 4px;">
                <div class="notice-label">SANDBOX ADMIN CREDENTIALS</div>
                <div class="notice-body" style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px;">
                  <span>Username: <code>${esc(SANDBOX_DEMO_ADMIN.username)}</code> &nbsp;·&nbsp; Password: <code>${esc(SANDBOX_DEMO_ADMIN.password)}</code></span>
                  <button type="button" class="pill active" data-auth-fill-admin="1">Fill Admin Credentials</button>
                </div>
              </div>
            `
            : ''
        }
        ${
          authTab === 'register' || (authTab === 'admin-login' && !bootstrap.adminExists)
            ? `<input id="auth-fullname" type="text" class="search-box" style="margin-bottom:0;" value="${esc(state.authFullName || '')}" placeholder="${authTab === 'admin-login' ? 'Admin Full Name (e.g. Division Admin)' : 'Full Name'}" required />`
            : ''
        }
        <input id="auth-username" type="text" class="search-box" style="margin-bottom:0;" value="${esc(state.authUsername || '')}" placeholder="Username / Employee ID (min 3 chars)" autocomplete="username" required />
        ${
          authTab === 'register'
            ? `
              <input id="auth-email" type="email" class="search-box" style="margin-bottom:0;" value="${esc(state.authEmail || '')}" placeholder="Email (optional)" />
              <input id="auth-circle" type="text" class="search-box" style="margin-bottom:0;" value="${esc(state.authCircle || 'Andhra Pradesh')}" placeholder="Postal Circle / Division" />
              <input id="auth-designation" type="text" class="search-box" style="margin-bottom:0;" value="${esc(state.authDesignation || 'Postal Assistant (PA/SA)')}" placeholder="Designation (GDS / MTS / Postman / PA / IP)" />
            `
            : ''
        }
        <input id="auth-password" type="password" class="search-box" style="margin-bottom:0;" value="${esc(state.authPassword || '')}" placeholder="Password (min 8 characters)" autocomplete="current-password" required />

        ${
          state.authError
            ? `<div class="notice danger" style="margin:0;"><div class="notice-body">${esc(state.authError)}</div></div>`
            : ''
        }
        ${
          state.authInfo
            ? `<div class="notice" style="margin:0;"><div class="notice-body">${esc(state.authInfo)}</div></div>`
            : ''
        }

        <button type="submit" id="auth-submit-btn" class="btn btn-primary" ${state.authLoading ? 'disabled' : ''}>
          ${
            state.authLoading
              ? 'Processing...'
              : authTab === 'register'
                ? 'Submit Sign-Up Request →'
                : authTab === 'admin-login' && !bootstrap.adminExists
                  ? 'Create Admin & Enter →'
                  : 'Sign In →'
          }
        </button>
      </form>
    </article>

    ${renderPythonServerPanel(state)}
  `;
}

export function renderAdminApprovals(state) {
  const users = state.adminUsers || [];
  const counts = state.adminCounts || { pending: 0, approved: 0, rejected: 0 };
  const filter = state.adminFilter || 'pending';
  const session = state.authSession;

  const visible = users.filter((u) => {
    if (filter === 'all') return true;
    if (filter === 'rejected') return u.status === 'rejected' || u.status === 'revoked';
    return u.status === filter;
  });

  return `
    <div class="section-head">
      <div class="eyebrow">ADMIN ACCESS &amp; APPROVAL MANAGEMENT</div>
      <h2 class="h2">Admin User Approvals</h2>
      <p class="subtitle">Approve or reject pending user sign-ups, or revoke active staff access reactively.</p>
    </div>

    <div class="stats-row" style="margin-bottom:14px;">
      <div class="stat">
        <div class="stat-value">${counts.pending}</div>
        <div class="stat-label">PENDING APPROVAL</div>
      </div>
      <div class="stat">
        <div class="stat-value">${counts.approved}</div>
        <div class="stat-label">APPROVED USERS</div>
      </div>
      <div class="stat">
        <div class="stat-value">${counts.rejected}</div>
        <div class="stat-label">REJECTED / REVOKED</div>
      </div>
      <div class="stat">
        <div class="stat-value">${users.length}</div>
        <div class="stat-label">TOTAL ACCOUNTS</div>
      </div>
    </div>

    <div class="pill-row">
      <button type="button" class="pill ${filter === 'pending' ? 'active' : ''}" data-admin-filter="pending">Pending (${counts.pending})</button>
      <button type="button" class="pill ${filter === 'approved' ? 'active' : ''}" data-admin-filter="approved">Approved (${counts.approved})</button>
      <button type="button" class="pill ${filter === 'rejected' ? 'active' : ''}" data-admin-filter="rejected">Rejected / Revoked (${counts.rejected})</button>
      <button type="button" class="pill ${filter === 'all' ? 'active' : ''}" data-admin-filter="all">All (${users.length})</button>
      <button type="button" class="pill" data-admin-refresh="1">Refresh ↻</button>
    </div>

    ${renderPythonServerPanel(state)}

    ${state.adminError ? `<div class="notice danger"><div class="notice-body">${esc(state.adminError)}</div></div>` : ''}

    ${
      visible.length === 0
        ? '<p class="subtitle">No user accounts match the active filter.</p>'
        : visible
            .map(
              (u) => `
              <article class="card">
                <div class="row-between">
                  <span class="topic-area">${esc(u.role.toUpperCase())} · @${esc(u.username)}</span>
                  <span class="badge ${statusBadgeClass(u.status)}">${esc(u.status.toUpperCase())}</span>
                </div>
                <h3 class="topic-title" style="margin-top:6px;">${esc(u.fullName)}</h3>
                <div class="field-line">${esc(u.designation || 'Staff')} · ${esc(u.circle || 'All India')}${u.email ? ` · ${esc(u.email)}` : ''}</div>
                <div class="field-line">Requested: ${esc(u.createdAt || '')}${u.reviewedBy ? ` · Reviewed by @${esc(u.reviewedBy)}` : ''}</div>
                ${
                  u.id !== session?.user?.id
                    ? `
                      <div class="lib-toolbar">
                        ${
                          u.status !== 'approved'
                            ? `<button type="button" class="btn btn-primary" style="min-height:38px; padding:6px 14px;" data-admin-decide="${esc(u.id)}:approved">Approve ✓</button>`
                            : ''
                        }
                        ${
                          u.status === 'pending'
                            ? `<button type="button" class="pill" data-admin-decide="${esc(u.id)}:rejected">Reject ✕</button>`
                            : u.status === 'approved'
                              ? `<button type="button" class="pill" data-admin-decide="${esc(u.id)}:revoked">Revoke Access</button>`
                              : ''
                        }
                      </div>
                    `
                    : ''
                }
              </article>
            `
            )
            .join('')
    }
  `;
}
