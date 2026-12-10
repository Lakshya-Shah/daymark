import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export function PageHeading({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return <header className="dm-page-heading">
    <div><h1>{title}</h1>{description && <p>{description}</p>}</div>{action}
  </header>;
}

export function Drawer({ title, close, children }: { title: string; close: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = React.useId();
  useEffect(() => {
    const dialog = ref.current;
    const previous = document.activeElement;
    dialog?.showModal();
    dialog?.querySelector<HTMLElement>('[data-initial-focus]')?.focus();
    return () => {
      dialog?.close();
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({preventScroll:true});
    };
  }, []);
  return <dialog ref={ref} aria-labelledby={id} className="dm-drawer" onCancel={(event) => { event.preventDefault(); close(); }}
    onClick={(event) => { if (event.target === event.currentTarget) close(); }}>
    <div className="dm-drawer-inner">
      <header><h2 id={id}>{title}</h2><button className="dm-icon" onClick={close} aria-label="Close details"><X size={20} /></button></header>
      {children}
    </div>
  </dialog>;
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return <div className="dm-panel dm-empty"><h3>{title}</h3>{children}</div>;
}
