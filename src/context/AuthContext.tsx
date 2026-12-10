import React, { createContext, useContext, useEffect, useState, useSyncExternalStore } from 'react';
import { UserProfile, UserSettings } from '../types';
import { api, Session, Workspace, WorkspaceContext } from '../lib/workspace';
import { INITIAL_HABITS, INITIAL_JOURNAL_ENTRIES, generateSeedLogs } from '../lib/seedData';

const defaults: UserSettings = {
  theme: 'dark', weekStart: 'monday', remindersEnabled: false, reminderTime: '08:00',
  timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
};
const initialWorkspace = new Workspace('', {});
const AuthContext = createContext<ReturnType<typeof useSessionState> | null>(null);

function useSessionState() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [workspace, setWorkspace] = useState(initialWorkspace);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const settings = useSyncExternalStore(workspace.subscribe, () => workspace.get('settings', defaults));
  const saveState = useSyncExternalStore(workspace.subscribe, () => workspace.saveState);
  const applySession = ({ user, resources }: Session) => {
    setUser(user);
    setWorkspace(user ? new Workspace(user.id, resources) : initialWorkspace);
  };
  const reload = async () => {
    setLoading(true);
    setError('');
    try { applySession(await api<Session>('/session')); }
    catch (error) { setError((error as Error).message); }
    finally { setLoading(false); }
  };
  useEffect(() => { void reload(); }, []);
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (workspace.saveState !== 'All changes saved') event.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [workspace]);

  const authenticate = async (endpoint: string, body?: unknown) => {
    if (user) await workspace.flush();
    applySession(await api<Session>(endpoint, 'POST', body));
  };
  const login = (email: string, password: string, remember: boolean) => authenticate('/auth/login', { email, password, remember });
  const requestSignupCode = (email: string) => api<{ challenge: string }>('/auth/signup/code', 'POST', { email });
  const register = (email: string, password: string, name: string, challenge: string, code: string, transferGuest = false) =>
    authenticate('/auth/signup', { email, password, name, challenge, code, remember: true, transferGuest });
  const loginAsDemo = async (_role?: 'user' | 'admin') => {
    if (user) return;
    const session = await api<Session>('/auth/guest', 'POST');
    const store = new Workspace(session.user!.id, session.resources);
    // Keep data from the old single-browser demo with the first guest workspace.
    if (!Object.keys(session.resources).length) {
      const keys = ['habits','logs','journal','enrolled_paths','completed_lessons','reading_progress','onboarded','settings'];
      store.set('habits', INITIAL_HABITS.map((habit) => ({ ...habit, userId: store.id })));
      store.set('logs', generateSeedLogs().map((log) => ({ ...log, userId: store.id })));
      store.set('journal', INITIAL_JOURNAL_ENTRIES.map((entry) => ({ ...entry, userId: store.id })));
      for (const key of keys) {
        const saved = localStorage.getItem('daymark_' + key);
        if (saved !== null) {
          try { 
            const value = JSON.parse(saved);
            if (['habits','logs','journal','books','articles','paths','enrolled_paths','completed_lessons'].includes(key) && !Array.isArray(value)) continue;
            if (['settings','reading_progress'].includes(key) && (!value || typeof value !== 'object' || Array.isArray(value))) continue;
            if (key === 'onboarded' && typeof value !== 'boolean') continue;
            store.set(key, key === 'settings' ? { ...defaults, ...value } : value);
          } catch { /* ignore malformed legacy values */ }
        }
      }
      if (store.saveState !== 'All changes saved') {
        await store.flush();
        keys.forEach((key) => localStorage.removeItem('daymark_' + key));
        localStorage.removeItem('daymark_user');
      }
    }
    setUser(session.user);
    setWorkspace(store);
  };
  const logout = async () => {
    try {
      await workspace.flush();
      await api('/auth/logout', 'POST');
      applySession({ user: null, resources: {} });
    } catch (error) { setError((error as Error).message); }
  };
  const resetPassword = (email: string) => api<{ development: boolean }>('/auth/forgot', 'POST', { email });
  const finishReset = (token: string, password: string) => api('/auth/reset', 'POST', { token, password });
  const updateProfile = async (name: string) => setUser(await api<UserProfile>('/account', 'PATCH', { name }, workspace.id));
  const changePassword = async (current: string, password: string) => {
    await workspace.flush();
    await api('/account/password', 'POST', { current, password }, workspace.id);
  };
  const deleteAccount = async (current = '') => {
    await workspace.flush();
    await api('/account', 'DELETE', { current }, workspace.id);
    applySession({ user: null, resources: {} });
  };
  const updateSettings = (patch: Partial<UserSettings>) => workspace.set('settings', { ...workspace.get('settings', defaults), ...patch });
  const exportUserData = (format: 'json' | 'csv' = 'json') => {
    const data = { habits: [], logs: [], journal: [], notes: [], folders: [], reading_progress: {}, saved_apps: [], ...workspace.export() };
    const csvCell = (value: string) => '"' + value.replace(/"/g, '""') + '"';
    const rows = Object.entries(data).flatMap(([collection, value]) => {
      const entries = Array.isArray(value) ? value : collection === 'reading_progress' && value ? Object.values(value) : [value];
      return entries.map((entry) => ({ collection, ...(entry && typeof entry === 'object' ? entry : { value: entry }) } as Record<string, unknown>));
    });
    const columns = [...new Set(['collection', ...rows.flatMap((row) => Object.keys(row))])];
    const csvValue = (value: unknown) => {
      if (value === undefined || value === null) return '';
      const text = typeof value === 'object' ? JSON.stringify(value) : String(value);
      return csvCell(typeof value === 'string' && /^[\s]*[=+@-]/.test(text) ? "'" + text : text);
    };
    const contents = format === 'json'
      ? JSON.stringify({ exportedAt: new Date().toISOString(), user, settings, ...data }, null, 2)
      : [columns.map(csvCell).join(','), ...rows.map((row) => columns.map((column) => csvValue(row[column])).join(','))].join('\r\n');
    const url = URL.createObjectURL(new Blob([contents], { type: format === 'json' ? 'application/json' : 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `daymark-backup-${new Date().toISOString().slice(0, 10)}.${format}`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return {
    user, settings, loading, error, reload, saveState, workspace, login, register, requestSignupCode, loginAsDemo, logout,
    resetPassword, finishReset, updateProfile, changePassword, deleteAccount, updateSettings, exportUserData,
    isAuthenticated: Boolean(user), isAdmin: user?.role === 'admin',
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const auth = useSessionState();
  return <AuthContext.Provider value={auth}><WorkspaceContext.Provider value={auth.workspace}>{children}</WorkspaceContext.Provider></AuthContext.Provider>;
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('Missing AuthProvider');
  return auth;
}
