import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Moon, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { Drawer, PageHeading } from '../components/common/WorkspaceUI';
import { PasswordField } from './AuthPages';
import { soundManager } from '../lib/soundUtils';

export function SettingsView() {
  const auth = useAuth();
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();
  const [name, setName] = useState(auth.user?.displayName || '');
  const [current, setCurrent] = useState('');
  const [password, setPassword] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [confirmation, setConfirmation] = useState('');
  const [deletePassword, setDeletePassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  const [sound, setSound] = useState(() => soundManager.isEnabled());
  useEffect(() => setName(auth.user?.displayName || ''), [auth.user?.displayName]);
  const run = async (action: string, callback: () => Promise<void>, success: string) => {
    setBusy(action); setError('');
    try { await callback(); showToast(success); }
    catch (error) { setError((error as Error).message); }
    finally { setBusy(''); }
  };
  const guest = auth.user?.isGuest;
  return <section className="dm-page">
    <PageHeading title="Settings" description="Manage your profile, preferences, and workspace data." />
    {error && !deleting && <p role="alert" className="dm-error mb-4">{error}</p>}
    <div className="dm-settings-grid">
      <section className="dm-panel">
        <h2>Profile</h2>
        <p className="dm-muted">{guest ? 'Guest workspace' : auth.user?.email}</p>
        <form className="space-y-3 text-sm" onSubmit={(event) => {
          event.preventDefault();
          void run('profile', () => auth.updateProfile(name), 'Profile saved.');
        }}>
          <label className="block">Display name<input className="dm-field w-full mt-2" value={name} onChange={(event) => setName(event.target.value)} maxLength={80} required autoComplete="name" /></label>
          <button className="dm-button primary" disabled={Boolean(busy) || name.trim() === auth.user?.displayName}>Save profile</button>
        </form>
        {guest && <Link className="dm-link text-sm" to="/register" state={{ transferGuest: true }}>Create an account to keep this workspace</Link>}
      </section>
      <section className="dm-panel">
        <h2>Appearance</h2>
        <div className="dm-segments self-start">
          <button className="inline-flex items-center gap-2" aria-pressed={theme === 'light'} onClick={() => setTheme('light')}><Sun size={16} /> Light</button>
          <button className="inline-flex items-center gap-2" aria-pressed={theme === 'dark'} onClick={() => setTheme('dark')}><Moon size={16} /> Dark</button>
        </div>
        <label className="text-sm block">Week starts on<select className="dm-field w-full mt-2" value={auth.settings.weekStart} onChange={(event) => auth.updateSettings({ weekStart: event.target.value === 'sunday' ? 'sunday' : 'monday' })}><option value="monday">Monday</option><option value="sunday">Sunday</option></select></label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={sound} onChange={() => setSound(soundManager.toggle())} /> Play completion sounds on this device</label>
      </section>
      {!guest && <section className="dm-panel">
        <h2>Change password</h2>
        <form className="space-y-4 text-sm" onSubmit={(event) => {
          event.preventDefault();
          void run('password', async () => { await auth.changePassword(current, password); setCurrent(''); setPassword(''); }, 'Password changed. Other sessions were signed out.');
        }}>
          <PasswordField label="Current password" value={current} onChange={setCurrent} />
          <PasswordField label="New password" value={password} onChange={setPassword} fresh />
          <button className="dm-button" disabled={Boolean(busy)}>Update password</button>
        </form>
      </section>}
      <section className="dm-panel">
        <h2>Reminders</h2>
        <p className="dm-muted">Daily and individual habit reminders appear while Daymark is open. Your device time zone is {auth.settings.timeZone}.</p>
        <button className="dm-button self-start" onClick={() => void run('reminders', async () => {
          if (auth.settings.remindersEnabled) { auth.updateSettings({ remindersEnabled: false }); return; }
          if (typeof Notification === 'undefined') throw new Error('This browser does not support notifications.');
          if (await Notification.requestPermission() !== 'granted') throw new Error('Allow notifications for this site in your browser settings.');
          auth.updateSettings({ remindersEnabled: true });
        }, auth.settings.remindersEnabled ? 'Reminders turned off.' : 'Reminders enabled.')}>{auth.settings.remindersEnabled ? 'Turn reminders off' : 'Enable reminders'}</button>
        <label className="text-sm">Daily reminder time<input type="time" className="dm-field w-full mt-2" value={auth.settings.reminderTime} onChange={(event) => { if (event.target.value) auth.updateSettings({ reminderTime: event.target.value }); }} /></label>
      </section>
      <section className="dm-panel">
        <h2>Export workspace</h2>
        <p className="dm-muted">Download a backup of your habits, check-ins, notes, reading list, and settings.</p>
        <div className="flex gap-2 flex-wrap"><button className="dm-button" onClick={() => auth.exportUserData('json')}><Download size={16} /> Export JSON</button><button className="dm-button" onClick={() => auth.exportUserData('csv')}><Download size={16} /> Export CSV</button></div>
      </section>
      <section className="dm-panel">
        <h2>{guest ? 'Delete guest workspace' : 'Delete account'}</h2>
        <p className="dm-muted">Permanently remove this workspace, including its habits, check-ins, and notes.</p>
        <button className="dm-button self-start text-red-600 dark:text-red-300" onClick={() => { setError(''); setDeleting(true); }}>{guest ? 'Delete workspace…' : 'Delete account…'}</button>
      </section>
    </div>
    {deleting && <Drawer title={guest ? 'Delete guest workspace?' : 'Delete your account?'} close={() => { if (!busy) { setDeleting(false); setDeletePassword(''); setConfirmation(''); setError(''); } }}>
      <p className="dm-muted text-sm">Type DELETE to confirm permanent deletion.</p>
      {error && <p role="alert" className="dm-error">{error}</p>}
      <form className="space-y-4" onSubmit={(event) => {
        event.preventDefault();
        if (confirmation === 'DELETE') void run('delete', () => auth.deleteAccount(deletePassword), 'Workspace deleted.');
      }}>
        <label className="block text-sm">Confirmation<input className="dm-field w-full mt-2" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} required /></label>
        {!guest && <PasswordField label="Current password" value={deletePassword} onChange={setDeletePassword} />}
        <button className="dm-button text-red-600 dark:text-red-300" disabled={Boolean(busy) || confirmation !== 'DELETE'}>Delete permanently</button>
      </form>
    </Drawer>}
  </section>;
}
