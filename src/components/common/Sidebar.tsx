import { NavLink } from 'react-router-dom';
import { useState } from 'react';
import { Sprout, CalendarDays, LayoutDashboard, ListChecks, ChartNoAxesCombined, NotebookPen, BookOpen, Boxes, Bookmark, Settings, Sun, Moon, LogOut, ShieldCheck, PanelLeftClose, PanelLeftOpen, Compass, Search, BookHeart } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export const navigation = [
  { label: 'Daily workspace', items: [
    { name: 'Today', to: '/today', icon: LayoutDashboard },
    { name: 'Habits', to: '/habits', icon: ListChecks },
    { name: 'Calendar', to: '/calendar', icon: CalendarDays },
    { name: 'Insights', to: '/insights', icon: ChartNoAxesCombined },
  ] },
  { label: 'Personal space', items: [
    { name: 'Notes', to: '/notes', icon: NotebookPen },
    { name: 'Journal', to: '/journal', icon: BookHeart },
    { name: 'Books', to: '/library/books', icon: BookOpen },
    { name: 'Saved reading', to: '/saved', icon: Bookmark },
  ] },
  { label: 'Explore', items: [
    { name: 'Apps directory', to: '/apps', icon: Boxes },
    { name: 'Discover', to: '/library', icon: Compass },
  ] },
  { label: 'Account', items: [{ name: 'Settings', to: '/settings', icon: Settings }] },
];

export function Sidebar({ onSearch }: { onSearch: () => void }) {
  const { user, isAdmin, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [rail, setRail] = useState(() => localStorage.getItem('daymark_sidebar_rail') === 'true');
  return <aside className="dm-sidebar hidden md:flex" data-rail={rail}>
    <div className="dm-rail-brand">
      <NavLink className="dm-brand" to="/today" aria-label="Daymark home"><span><Sprout size={19} /></span><span className="dm-sidebar-name">Daymark</span></NavLink>
      <button className="dm-icon" aria-label={rail ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!rail} aria-controls="main-navigation" onClick={() => { localStorage.setItem('daymark_sidebar_rail', String(!rail)); setRail(!rail); }}>{rail ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}</button>
    </div>
    <button className={rail ? 'dm-icon mx-auto mb-3' : 'dm-button dm-top-search'} onClick={onSearch} aria-label="Search workspace"><Search size={16} />{!rail && <>Search <kbd>{navigator.platform.includes('Mac') ? '⌘ K' : 'Ctrl K'}</kbd></>}</button>
    <nav aria-label="Main navigation" id="main-navigation">
      {navigation.map((group) => <div className="dm-nav-group" key={group.label}><h2>{group.label}</h2>
        {group.items.map(({ name, to, icon: Icon }) => <NavLink key={to} title={rail ? name : undefined} aria-label={name} end={to === '/library'} to={to}><Icon size={17} /><span className="dm-nav-label">{name}</span></NavLink>)}
        {group.label === 'Account' && isAdmin && <NavLink to="/admin" aria-label="Editorial admin"><ShieldCheck size={17} /><span className="dm-nav-label">Editorial admin</span></NavLink>}
      </div>)}
    </nav>
    <div className="dm-sidebar-footer">
      <NavLink to="/settings" aria-label="Profile settings" className="dm-profile"><span className="dm-avatar">{user?.displayName[0]?.toUpperCase() || 'D'}</span><span className="min-w-0 dm-profile-meta"><strong className="block truncate">{user?.displayName}</strong><small>{user?.isGuest ? 'Guest workspace' : 'Your account'}</small></span></NavLink>
      <button className="dm-icon" aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} onClick={toggleTheme}>{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}</button>
      <button className="dm-icon" aria-label="Sign out" onClick={() => void logout()}><LogOut size={17} /></button>
    </div>
  </aside>;
}
