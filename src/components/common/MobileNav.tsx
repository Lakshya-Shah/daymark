import { useState } from 'react';
import { Sprout, Menu, Moon, Search, Sun } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { Drawer } from './WorkspaceUI';
import { navigation } from './Sidebar';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export function MobileNav({ onOpenSearch }: { onOpenSearch: () => void }) {
  const [open, setOpen] = useState(false);
  const { logout, isAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const items = navigation.flatMap((group) => group.items);
  return <>
    <header className="dm-mobile-head md:hidden"><NavLink to="/today" className="dm-brand"><span><Sprout size={17} /></span> Daymark</NavLink><button className="dm-icon" aria-label="Search workspace" onClick={onOpenSearch}><Search size={20} /></button></header>
    <nav className="dm-mobile-nav md:hidden" aria-label="Mobile navigation">
      {['Today','Habits','Notes','Books'].map((name) => {
        const { to, icon: Icon } = items.find((item) => item.name === name)!;
        return <NavLink key={to} to={to}><Icon size={20} />{name}</NavLink>;
      })}
      <button aria-expanded={open} onClick={() => setOpen(true)}><Menu size={20} /> More</button>
    </nav>
    {open && <Drawer title="Workspace" close={() => setOpen(false)}>
      <nav className="grid gap-4 sm:grid-cols-2" aria-label="All pages">{navigation.map((group) => <section key={group.label}><h3 className="dm-muted text-xs px-2">{group.label}</h3><div className="dm-more-links">{group.items.map(({ name, to, icon: Icon }) => <NavLink key={to} to={to} onClick={() => setOpen(false)}><Icon size={17} />{name}</NavLink>)}</div></section>)}
        {isAdmin && <NavLink className="dm-button" to="/admin" onClick={() => setOpen(false)}>Editorial admin</NavLink>}
      </nav>
      <button className="dm-button" onClick={toggleTheme}>{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />} {theme === 'dark' ? 'Light mode' : 'Dark mode'}</button>
      <button className="dm-button" onClick={() => { setOpen(false); void logout(); }}>Sign out</button>
    </Drawer>}
  </>;
}
