import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, CalendarDays, Check, Sprout, ListChecks, Moon, NotebookPen, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const examples = [
  { name: 'Read 10 pages', time: 'Morning' },
  { name: 'Take a walk', time: 'Afternoon' },
  { name: 'Write one good thing', time: 'Evening' },
];

export function LandingPage() {
  const { user, loginAsDemo } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [checked, setChecked] = useState([true, false, false]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const openWorkspace = async () => {
    setBusy(true);
    setError('');
    try { if (!user) await loginAsDemo(); navigate('/today'); }
    catch (error) { setError((error as Error).message); }
    finally { setBusy(false); }
  };
  return <div className="dm-landing">
    <header className="dm-public-nav">
      <Link className="dm-brand" to="/"><span><Sprout size={19} /></span> Daymark</Link>
      <nav className="flex items-center gap-2" aria-label="Account">
        <button className="dm-icon" aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} onClick={toggleTheme}>{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
        <Link className="dm-button" to={user ? '/today' : '/login'}>{user ? 'Open workspace' : 'Sign in'}</Link>
      </nav>
    </header>
    <main className="dm-landing-main">
      <div className="dm-landing-grid">
        <div>
          <h1>Make time for what matters.</h1>
          <p className="dm-muted mt-5 max-w-md text-base leading-relaxed">Track daily habits, keep the ideas you want to remember, and see how small steps add up.</p>
          <div className="flex flex-wrap gap-2 mt-7">
            {user ? <Link className="dm-button primary" to="/today">Open workspace <ArrowRight size={17} /></Link> :
              <><Link className="dm-button primary" to="/register">Create an account <ArrowRight size={17} /></Link><button className="dm-button" onClick={() => void openWorkspace()} disabled={busy}>{busy ? 'Opening workspace…' : 'Try as a guest'}</button></>}
          </div>
          {error && <p className="dm-error mt-4" role="alert">{error}</p>}
        </div>
        <section className="dm-panel dm-landing-preview" aria-labelledby="preview-heading">
          <div className="dm-section-heading"><h2 id="preview-heading" className="flex items-center gap-2"><CalendarDays size={17} /> Today</h2><span className="dm-eyebrow">Interactive demo</span></div>
          <div className="dm-preview-progress"><strong className="font-mono">{checked.filter(Boolean).length} / {examples.length}</strong><span> habits complete</span>
            <progress max={examples.length} value={checked.filter(Boolean).length} aria-label="Example habits complete" /></div>
          <div className="space-y-2">{examples.map((habit, index) => <button className="dm-example-habit" key={habit.name} aria-pressed={checked[index]}
            onClick={() => setChecked((current) => current.map((value, i) => i === index ? !value : value))}>
            <span>{checked[index] && <Check size={16} />}</span><strong>{habit.name}</strong><small>{habit.time}</small>
          </button>)}</div>
        </section>
      </div>
      <div className="dm-landing-features">
        {[{ icon: ListChecks, title: 'Habits', text: 'Set schedules, log progress, and follow your streaks.' },
          { icon: NotebookPen, title: 'Notes', text: 'Write in Markdown and link notes to what you’re working on.' },
          { icon: BookOpen, title: 'Library', text: 'Track books and discover open editions and free apps.' }].map(({ icon: Icon, title, text }) =>
            <article className="dm-panel p-5" key={title}><Icon size={20} className="text-forest dark:text-forest-dark" /><h2 className="font-semibold mt-3">{title}</h2><p className="dm-muted text-sm mt-1 leading-relaxed">{text}</p></article>)}
      </div>
    </main>
    <footer className="dm-public-nav dm-public-footer text-sm dm-muted"><span>Daymark</span><div className="flex gap-4"><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link></div></footer>
  </div>;
}
