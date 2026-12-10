import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, Sprout } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function PasswordField({ label = 'Password', value, onChange, fresh = false }: {
  label?: string; value: string; onChange: (value: string) => void; fresh?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const id = React.useId();
  const strength = [value.length >= 10, value.length >= 14, /[0-9]/.test(value), /[^a-z0-9]/i.test(value)].filter(Boolean).length;
  return <div className="space-y-2">
    <label htmlFor={id}>{label}</label>
    <div className="relative">
      <input className="dm-field w-full pr-12" id={id} type={visible ? 'text' : 'password'} value={value}
        autoComplete={fresh ? 'new-password' : 'current-password'} minLength={fresh ? 10 : undefined} maxLength={128} required
        onChange={(event) => onChange(event.target.value)} />
      <button type="button" className="dm-icon absolute right-1 top-1" onClick={() => setVisible(!visible)} aria-label={visible ? 'Hide password' : 'Show password'}>
        {visible ? <EyeOff size={17} /> : <Eye size={17} />}
      </button>
    </div>
    {fresh && <div className="space-y-2">
      <div className="grid grid-cols-4 gap-1" aria-hidden="true">
        {[1, 2, 3, 4].map((step) => <div key={step} className={'h-1 rounded ' + (value && strength >= step ? 'bg-forest dark:bg-forest-dark' : 'bg-black/10 dark:bg-white/10')} />)}
      </div>
      <p className="dm-muted text-xs">{value.length < 10 ? 'Use at least 10 characters.' : ['','Basic strength','Fair strength','Good strength','Strong password'][strength]}</p>
    </div>}
  </div>;
}

function AuthPage({ mode }: { mode: 'login' | 'register' | 'forgot' }) {
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const token = new URLSearchParams(location.hash.slice(1)).get('token');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [challenge, setChallenge] = useState('');
  const [code, setCode] = useState('');
  const sendCode = async () => {
    const result = await auth.requestSignupCode(email);
    setChallenge(result.challenge);
    setCode('');
  };
  const isReset = mode === 'forgot' && Boolean(token);
  const transferGuest = mode === 'register' && auth.user?.isGuest === true && location.state?.transferGuest === true;
  const title = mode === 'login' ? 'Welcome back' : mode === 'register' ? 'Create your account' : isReset ? 'Choose a new password' : 'Reset your password';
  const returnTo = location.state?.from;
  const destination = typeof returnTo === 'string' && returnTo.startsWith('/') && !returnTo.startsWith('//') ? returnTo : '/today';
  const perform = async (action: () => Promise<void>) => {
    setBusy(true);
    setError('');
    try { await action(); } catch (error) { setError((error as Error).message); }
    finally { setBusy(false); }
  };
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    void perform(async () => {
      if (mode === 'login') await auth.login(email, password, remember);
      if (mode === 'register') {
        if (!challenge) { await sendCode(); return; }
        await auth.register(email, password, name, challenge, code, transferGuest);
      }
      if (mode === 'forgot') {
        if (token) {
          await auth.finishReset(token, password);
          await auth.reload();
          navigate('/login', { replace: true, state: { message: 'Password updated. Sign in with your new password.' } });
          return;
        }
        const result = await auth.resetPassword(email);
        setMessage(result.development
          ? 'If the account exists, the link is in the local recovery outbox (data/recovery-mail.jsonl).'
          : 'If the account exists, you’ll receive a password reset email.');
        return;
      }
      navigate(destination, { replace: true });
    });
  };
  return <div className="dm-auth">
    <aside className="dm-auth-art">
      <Link to="/" className="dm-brand"><span><Sprout size={19} /></span> Daymark</Link>
      <div><p className="dm-eyebrow">YOUR PERSONAL WORKSPACE</p><p className="dm-auth-display">Make time for what matters.</p>
        <p className="text-zinc-400 max-w-xs leading-relaxed">Build routines, keep notes, and see the progress that adds up over time.</p></div>
      <div className="dm-auth-blocks" aria-hidden="true">{Array.from({ length: 56 }, (_, i) => <i key={i} style={{ opacity: [0.1, 0.28, 0.48, 0.75, 1][(i * 11 + Math.floor(i / 7) * 3) % 5] }} />)}</div>
    </aside>
    <main className="dm-auth-main">
      <Link to="/" className="dm-muted inline-flex items-center gap-2 text-sm"><ArrowLeft size={15} /> Home</Link>
      <h1 className="mt-8 text-4xl font-semibold tracking-tight">{title}</h1>
      <p className="dm-muted mt-2 text-sm">{mode === 'login' ? 'Sign in to your Daymark workspace.' : mode === 'register' ? (transferGuest ? 'Keep your guest habits, check-ins, and notes with this account.' : 'Start with a fresh workspace.') : isReset ? 'Enter a new password for your account.' : 'We’ll send a link to the email on your account.'}</p>
      {(message || location.state?.message) && <p role="status" className="dm-panel p-4 mt-6 flex gap-2 text-sm"><Check size={17} />{message || location.state.message}</p>}
      {error && <p role="alert" className="dm-error mt-5">{error}</p>}
      {!message && <form className="space-y-4 mt-8 text-sm" onSubmit={submit}>
        {mode === 'register' && <label className="block">Full name<input className="dm-field w-full mt-2" autoComplete="name" maxLength={80} required value={name} onChange={(e) => setName(e.target.value)} /></label>}
        {!isReset && <label className="block">Email<input className="dm-field w-full mt-2" type="email" autoComplete="email" maxLength={254} required readOnly={Boolean(challenge)} value={email} onChange={(e) => setEmail(e.target.value)} /></label>}
        {(mode !== 'forgot' || isReset) && <PasswordField value={password} onChange={setPassword} fresh={mode !== 'login'} />}
        {mode === 'login' && <div className="flex justify-between gap-3 flex-wrap"><label className="flex items-center gap-2"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Remember me</label><Link className="dm-link" to="/reset-password">Forgot password?</Link></div>}
        {challenge && <>
          <p role="status" className="dm-muted">Enter the six-digit code sent to your email. It expires in 10 minutes.</p>
          <label className="block">Verification code<input key={challenge} autoFocus className="dm-field w-full mt-2" inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" required value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))} /></label>
          <div className="flex flex-wrap gap-4">
            <button type="button" className="dm-link" disabled={busy} onClick={() => void perform(sendCode)}>Resend code</button>
            <button type="button" className="dm-link" disabled={busy} onClick={() => { setChallenge(''); setCode(''); setError(''); }}>Change email</button>
          </div>
        </>}
        <button className="dm-button primary w-full" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : mode === 'register' ? (challenge ? 'Verify and create account' : 'Send verification code') : isReset ? 'Update password' : 'Send reset link'} <ArrowRight size={16} /></button>
      </form>}
      {mode === 'login' && <button className="dm-button w-full mt-3" disabled={busy || auth.loading} onClick={() => void perform(async () => { await auth.loginAsDemo(); navigate(destination, { replace: true }); })}>Continue as guest</button>}
      <p className="text-sm dm-muted mt-6">{mode === 'login' ? 'New to Daymark? ' : ''}<Link className="dm-link" to={mode === 'login' ? '/register' : '/login'} state={location.state}>{mode === 'login' ? 'Create an account' : 'Back to sign in'}</Link></p>
    </main>
  </div>;
}

export const LoginPage = () => <AuthPage key="login" mode="login" />;
export const RegisterPage = () => <AuthPage key="register" mode="register" />;
export const PasswordResetPage = () => <AuthPage key="reset" mode="forgot" />;
