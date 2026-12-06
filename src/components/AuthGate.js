import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  SANDBOX_DEMO_ADMIN,
  bootstrapInitialAdmin,
  checkPythonServerHealth,
  decideUserApproval,
  getAuthBootstrapStatus,
  listManagedUsers,
  loginAccount,
  registerStaffUser,
} from '../utils/authClient';
import { Button, NoticeBox, Pill, StatusBadge } from './UiPrimitives';

export function AuthGate({
  backendUrl = '',
  lang = 'en',
  onChangeBackendUrl,
  onAuthenticated,
  theme,
}) {
  const [authTab, setAuthTab] = useState('user-login'); // user-login | register | admin-login
  const [bootstrap, setBootstrap] = useState({ adminExists: true, pendingCount: 0, mode: 'local-sandbox' });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [showServerCfg, setShowServerCfg] = useState(true);
  const [draftUrl, setDraftUrl] = useState(backendUrl || '');
  const [healthInfo, setHealthInfo] = useState(null);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [circle, setCircle] = useState('Andhra Pradesh');
  const [designation, setDesignation] = useState('Postal Assistant (PA/SA)');

  const s = theme.scale;
  const isTe = lang === 'te';

  const refreshStatus = async (targetUrl) => {
    try {
      const st = await getAuthBootstrapStatus(targetUrl);
      setBootstrap(st);
    } catch {
      setBootstrap({ adminExists: true, pendingCount: 0, mode: targetUrl ? 'server-unreachable' : 'local-sandbox' });
    }
  };

  useEffect(() => {
    refreshStatus(backendUrl);
  }, [backendUrl]);

  const handleSubmit = async () => {
    setLoading(true);
    setErrorMsg('');
    setInfoMsg('');
    try {
      if (authTab === 'register') {
        const res = await registerStaffUser({
          backendUrl,
          username,
          fullName,
          email,
          circle,
          designation,
          password,
        });
        setInfoMsg(res.message);
        setPassword('');
        await refreshStatus(backendUrl);
      } else if (authTab === 'admin-login' && !bootstrap.adminExists) {
        const sess = await bootstrapInitialAdmin({
          backendUrl,
          username,
          fullName: fullName || 'Division Administrator',
          password,
        });
        onAuthenticated(sess);
      } else {
        const sess = await loginAccount({
          backendUrl,
          username,
          password,
          expectedRole: authTab === 'admin-login' ? 'admin' : null,
        });
        onAuthenticated(sess);
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.wrap}>
      <NoticeBox
        warn={!backendUrl}
        label={backendUrl ? 'PRODUCTION AUTH SERVER' : 'OPEN-SOURCE LOCAL SANDBOX AUTH'}
        text={
          backendUrl
            ? `Connected to ${backendUrl}. Users require Admin sign-in approval before accessing Digital Books and MCQs.`
            : `Local sandbox auth is active. Sign in as Admin (${SANDBOX_DEMO_ADMIN.username} / ${SANDBOX_DEMO_ADMIN.password}) to approve pending Staff Sign-Ups, or connect server/auth_server.py below.`
        }
        theme={theme}
      />

      <View style={styles.pillRow}>
        <Pill active={authTab === 'user-login'} onPress={() => { setAuthTab('user-login'); setErrorMsg(''); setInfoMsg(''); }} theme={theme}>
          {isTe ? 'సిబ్బంది లాగిన్' : 'Staff User Login'}
        </Pill>
        <Pill active={authTab === 'register'} onPress={() => { setAuthTab('register'); setErrorMsg(''); setInfoMsg(''); }} theme={theme}>
          {isTe ? 'కొత్త ఖాతా అభ్యర్థన' : 'User Sign-Up'}
        </Pill>
        <Pill active={authTab === 'admin-login'} onPress={() => { setAuthTab('admin-login'); setErrorMsg(''); setInfoMsg(''); }} theme={theme}>
          {!bootstrap.adminExists
            ? (isTe ? 'మొదటి అడ్మిన్ సెటప్' : 'Claim First Admin')
            : (isTe ? 'అడ్మిన్ లాగిన్' : `Admin Login${bootstrap.pendingCount ? ` (${bootstrap.pendingCount})` : ''}`)}
        </Pill>
      </View>

      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={[styles.cardTitle, { color: theme.text, fontSize: 18 * s }]}>
          {authTab === 'register'
            ? 'Request Staff Account (Admin Approval Required)'
            : authTab === 'admin-login'
              ? (!bootstrap.adminExists ? 'Initialize First Admin Account' : 'Administrator Sign In')
              : 'Staff User Sign In'}
        </Text>

        {authTab === 'register' || (authTab === 'admin-login' && !bootstrap.adminExists) ? (
          <TextInput
            value={fullName}
            onChangeText={setFullName}
            placeholder={authTab === 'admin-login' ? 'Admin Full Name (e.g. Division Admin)' : 'Full Name'}
            placeholderTextColor={theme.textMuted}
            style={[styles.input, { backgroundColor: theme.bg, borderColor: theme.border, color: theme.text, fontSize: 14 * s }]}
          />
        ) : null}

        <TextInput
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          placeholder="Username / Employee ID"
          placeholderTextColor={theme.textMuted}
          style={[styles.input, { backgroundColor: theme.bg, borderColor: theme.border, color: theme.text, fontSize: 14 * s }]}
        />

        {authTab === 'register' ? (
          <>
            <TextInput
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              placeholder="Email (optional)"
              placeholderTextColor={theme.textMuted}
              style={[styles.input, { backgroundColor: theme.bg, borderColor: theme.border, color: theme.text, fontSize: 14 * s }]}
            />
            <TextInput
              value={circle}
              onChangeText={setCircle}
              placeholder="Postal Circle / Division (e.g. Andhra Pradesh)"
              placeholderTextColor={theme.textMuted}
              style={[styles.input, { backgroundColor: theme.bg, borderColor: theme.border, color: theme.text, fontSize: 14 * s }]}
            />
            <TextInput
              value={designation}
              onChangeText={setDesignation}
              placeholder="Designation (GDS / MTS / Postman / PA / IP)"
              placeholderTextColor={theme.textMuted}
              style={[styles.input, { backgroundColor: theme.bg, borderColor: theme.border, color: theme.text, fontSize: 14 * s }]}
            />
          </>
        ) : null}

        <TextInput
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="Password (min 8 characters)"
          placeholderTextColor={theme.textMuted}
          style={[styles.input, { backgroundColor: theme.bg, borderColor: theme.border, color: theme.text, fontSize: 14 * s }]}
        />

        {authTab === 'admin-login' && !backendUrl && bootstrap.adminExists ? (
          <View style={[styles.msgBox, { backgroundColor: theme.surfaceAlt, borderColor: theme.primaryBright, marginBottom: 10 }]}>
            <Text style={{ color: theme.primary, fontSize: 12 * s, fontWeight: '800', marginBottom: 4 }}>
              SANDBOX ADMIN LOGIN CREDENTIALS
            </Text>
            <Text style={{ color: theme.text, fontSize: 12 * s, marginBottom: 8 }}>
              Username: {SANDBOX_DEMO_ADMIN.username} · Password: {SANDBOX_DEMO_ADMIN.password}
            </Text>
            <Button
              title={`Fill Admin Login (${SANDBOX_DEMO_ADMIN.username})`}
              secondary
              theme={theme}
              onPress={() => {
                setUsername(SANDBOX_DEMO_ADMIN.username);
                setPassword(SANDBOX_DEMO_ADMIN.password);
                setErrorMsg('');
              }}
            />
          </View>
        ) : null}

        {errorMsg ? (
          <View style={[styles.msgBox, { backgroundColor: theme.dangerBg, borderColor: theme.dangerBorder }]}>
            <Text style={{ color: theme.dangerText, fontSize: 13 * s, fontWeight: '700' }}>{errorMsg}</Text>
          </View>
        ) : null}

        {infoMsg ? (
          <View style={[styles.msgBox, { backgroundColor: theme.surfaceAlt, borderColor: theme.primaryBright }]}>
            <Text style={{ color: theme.primary, fontSize: 13 * s, fontWeight: '700' }}>{infoMsg}</Text>
          </View>
        ) : null}

        {loading ? (
          <ActivityIndicator color={theme.primary} style={{ marginVertical: 10 }} />
        ) : (
          <Button
            title={
              authTab === 'register'
                ? 'Submit Access Request →'
                : authTab === 'admin-login' && !bootstrap.adminExists
                  ? 'Create Admin & Enter →'
                  : 'Sign In →'
            }
            theme={theme}
            onPress={handleSubmit}
          />
        )}

        <TouchableOpacity
          accessibilityRole="button"
          onPress={() => setShowServerCfg((v) => !v)}
          style={{ marginTop: 12 }}
        >
          <Text style={{ color: theme.primaryBright, fontSize: 12 * s, fontWeight: '700' }}>
            {showServerCfg ? 'Hide Server URL Settings ▲' : 'Configure Production Backend URL ▼'}
          </Text>
        </TouchableOpacity>

        {showServerCfg ? (
          <View style={{ marginTop: 8 }}>
            <Text style={{ color: theme.textMuted, fontSize: 11 * s, marginBottom: 6 }}>
              Connect to a live Python server (server/auth_server.py via Render/Docker/HTTPS tunnel or http://127.0.0.1:8787) for shared multi-device SQLite approvals:
            </Text>
            <TextInput
              value={draftUrl}
              onChangeText={setDraftUrl}
              autoCapitalize="none"
              placeholder="https://your-auth.onrender.com or http://127.0.0.1:8787"
              placeholderTextColor={theme.textMuted}
              style={[styles.input, { backgroundColor: theme.bg, borderColor: theme.border, color: theme.text, fontSize: 13 * s }]}
            />
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              <Button
                title="Test Health"
                secondary
                theme={theme}
                onPress={async () => {
                  const res = await checkPythonServerHealth(draftUrl.trim());
                  setHealthInfo(res);
                }}
              />
              <Button
                title="Connect Server"
                theme={theme}
                onPress={async () => {
                  const clean = draftUrl.trim();
                  if (onChangeBackendUrl) onChangeBackendUrl(clean);
                  const res = await checkPythonServerHealth(clean);
                  setHealthInfo(res);
                }}
              />
              {backendUrl ? (
                <Button
                  title="Use Local Sandbox"
                  secondary
                  theme={theme}
                  onPress={() => {
                    setDraftUrl('');
                    setHealthInfo(null);
                    if (onChangeBackendUrl) onChangeBackendUrl('');
                  }}
                />
              ) : null}
            </View>
            {healthInfo ? (
              <NoticeBox
                label={healthInfo.ok ? 'LIVE PYTHON SERVER CONNECTED' : 'SERVER DIAGNOSTICS'}
                text={
                  healthInfo.ok
                    ? `${healthInfo.url} · Python ${healthInfo.pythonVersion} · ${healthInfo.latencyMs}ms · ${healthInfo.approvedCount} approved / ${healthInfo.pendingCount} pending`
                    : healthInfo.error
                }
                warn={!healthInfo.ok}
                theme={theme}
              />
            ) : null}
          </View>
        ) : null}
      </View>
    </View>
  );
}

export function AdminApprovals({ session, theme }) {
  const [users, setUsers] = useState([]);
  const [counts, setCounts] = useState({ pending: 0, approved: 0, rejected: 0 });
  const [filter, setFilter] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const s = theme.scale;

  const refresh = async () => {
    setLoading(true);
    setErr('');
    try {
      const res = await listManagedUsers(session);
      setUsers(res.users || []);
      setCounts(res.counts || { pending: 0, approved: 0, rejected: 0 });
    } catch (e) {
      setErr(e?.message || 'Unable to load users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, [session?.token]);

  const handleDecision = async (userId, decision) => {
    try {
      await decideUserApproval(session, { userId, decision });
      await refresh();
    } catch (e) {
      setErr(e?.message || 'Unable to update user status.');
    }
  };

  const visible = users.filter((u) => {
    if (filter === 'all') return true;
    if (filter === 'rejected') return u.status === 'rejected' || u.status === 'revoked';
    return u.status === filter;
  });

  return (
    <View>
      <View style={[styles.card, { backgroundColor: theme.surfaceAlt, borderColor: theme.primaryBright }]}>
        <Text style={[styles.topicTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
          ADMIN APPROVAL CONSOLE · {session?.backendUrl ? 'PRODUCTION SERVER' : 'LOCAL SANDBOX'}
        </Text>
        <Text style={[styles.cardTitle, { color: theme.text, fontSize: 17 * s }]}>
          Pending: {counts.pending} · Approved: {counts.approved} · Revoked/Rejected: {counts.rejected}
        </Text>
      </View>

      <View style={styles.pillRow}>
        {[
          { k: 'pending', l: `Pending (${counts.pending})` },
          { k: 'approved', l: `Approved (${counts.approved})` },
          { k: 'rejected', l: `Rejected (${counts.rejected})` },
          { k: 'all', l: `All (${users.length})` },
        ].map((f) => (
          <Pill key={f.k} active={filter === f.k} onPress={() => setFilter(f.k)} theme={theme}>
            {f.l}
          </Pill>
        ))}
        <Pill active={false} onPress={refresh} theme={theme}>
          Refresh ↻
        </Pill>
      </View>

      {err ? <NoticeBox label="ADMIN ERROR" text={err} warn theme={theme} /> : null}
      {loading ? <ActivityIndicator color={theme.primary} /> : null}

      {!loading && visible.length === 0 ? (
        <NoticeBox label="NO ACCOUNTS IN THIS VIEW" text="No staff accounts match the active filter." theme={theme} />
      ) : (
        visible.map((u) => (
          <View key={u.id} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.rowBetween}>
              <Text style={[styles.topicTag, { color: theme.primaryBright, fontSize: 10 * s }]}>
                {u.role.toUpperCase()} · @{u.username}
              </Text>
              <StatusBadge text={u.status.toUpperCase()} warn={u.status !== 'approved'} theme={theme} />
            </View>
            <Text style={[styles.cardTitle, { color: theme.text, fontSize: 15 * s }]}>
              {u.fullName}
            </Text>
            <Text style={{ color: theme.textMuted, fontSize: 12 * s, marginTop: 4 }}>
              {u.designation} · {u.circle} {u.email ? `· ${u.email}` : ''}
            </Text>
            {u.id !== session?.user?.id ? (
              <View style={[styles.pillRow, { marginTop: 10, marginBottom: 0 }]}>
                {u.status !== 'approved' ? (
                  <Button title="Approve ✓" theme={theme} onPress={() => handleDecision(u.id, 'approved')} />
                ) : null}
                {u.status === 'pending' ? (
                  <Button title="Reject ✕" secondary theme={theme} onPress={() => handleDecision(u.id, 'rejected')} />
                ) : u.status === 'approved' ? (
                  <Button title="Revoke Access" secondary theme={theme} onPress={() => handleDecision(u.id, 'revoked')} />
                ) : null}
              </View>
            ) : null}
          </View>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingTop: 4 },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  card: { borderWidth: 1, borderRadius: 16, padding: 14, marginBottom: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  topicTag: { fontWeight: '900', letterSpacing: 0.9 },
  cardTitle: { fontWeight: '800', marginBottom: 8 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 10, minHeight: 44 },
  msgBox: { borderWidth: 1, borderRadius: 12, padding: 10, marginBottom: 10 },
});
