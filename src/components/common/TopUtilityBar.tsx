import { useState } from 'react';
import { FileText, Plus } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { navigation } from './Sidebar';

export function TopUtilityBar({ onOpenNewHabit, onOpenNewJournal }: {
  onOpenNewHabit: () => void; onOpenNewJournal: () => void;
}) {
  const { pathname } = useLocation();
  const item = navigation.flatMap((group) => group.items).find((entry) => entry.to === pathname);
  const [open, setOpen] = useState(false);
  return <header className="dm-topbar hidden md:flex">
    <span className="dm-muted text-sm">{item?.name || 'Workspace'}</span>
    <div className="flex items-center gap-2">
      <div className="relative" onKeyDown={(event) => { if (event.key === 'Escape') setOpen(false); }}
        onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
        <button className="dm-button" onClick={() => setOpen(!open)} aria-expanded={open}><Plus size={17} /> Create</button>
        {open && <div className="dm-panel dm-create-menu">
          <button onClick={() => { setOpen(false); onOpenNewHabit(); }}><Plus size={16} /> New habit</button>
          <button onClick={() => { setOpen(false); onOpenNewJournal(); }}><FileText size={16} /> New note</button>
        </div>}
      </div>
    </div>
  </header>;
}
