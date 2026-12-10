import React, { useEffect, useRef, useState } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { BookOpen, CheckSquare, Code2, FileText, FolderPlus, PanelLeft, Pin, Plus, Quote, Search, Trash2 } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Drawer, EmptyState, PageHeading } from '../components/common/WorkspaceUI';
import { useWorkspaceValue } from '../lib/workspace';
import { useHabits } from '../context/HabitContext';
import { useLibrary } from '../context/LibraryContext';
import { useAuth } from '../context/AuthContext';
import { bookTitle, editions } from '../lib/catalog';
import { formatDateToLocal } from '../lib/habitUtils';

export type Note = { id: string; title: string; body: string; tags: string[]; folder: string; pinned: boolean; trashed: boolean; updated: string; habit?: string; date?: string; book?: string };
type Folder = { id: string; name: string };
const empty: Note[] = [];
const emptyFolders: Folder[] = [];
const tagColors = ['violet','blue','teal','amber','rose'];

export function NotesView() {
  const [notes, setNotes] = useWorkspaceValue('notes', empty);
  const [folders, setFolders] = useWorkspaceValue('folders', emptyFolders);
  const { saveState } = useAuth();
  const { habits } = useHabits();
  const { books } = useLibrary();
  const [params, setParams] = useSearchParams();
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [preview, setPreview] = useState(false);
  const [split, setSplit] = useState(false);
  const [showList,setShowList]=useState(true);
  const [folderOpen, setFolderOpen] = useState(false);
  const [folderName, setFolderName] = useState('');
  const [tagDraft, setTagDraft] = useState('');
  const handled = useRef('');
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  function addNote(links: Partial<Note> = {}) {
    const id = crypto.randomUUID();
    setNotes((current) => [{ id, title: '', body: '', tags: [], folder: folders.some((folder) => folder.id === filter) ? filter : '',
      pinned: false, trashed: false, updated: new Date().toISOString(), ...links }, ...current]);
    if (filter === 'trash') setFilter('all');
    setQuery('');
    setPreview(false);
    setParams({ note: id }, { replace: true });
    requestAnimationFrame(() => titleRef.current?.focus());
  }
  const request = params.toString();
  useEffect(() => {
    if (!params.has('new') && !params.has('book') && !params.has('habit')) { handled.current = ''; return; }
    if (handled.current === request) return;
    handled.current = request;
    const book = params.get('book') || undefined;
    const habit = params.get('habit') || undefined;
    const date = params.get('date') || formatDateToLocal(new Date());
    addNote({ book, habit, date: habit ? date : undefined, title: book ? bookTitle(book, books) ?? '' : habit ? habits.find((item) => item.id === habit)?.title ?? '' : '' });
  }, [request]);
  const selected = notes.find((note) => note.id === params.get('note'));
  const visible = notes.filter((note) => (filter === 'trash' ? note.trashed : !note.trashed && (filter === 'all' || note.folder === filter)) &&
    [note.title, note.body, ...note.tags].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updated.localeCompare(a.updated));
  const patch = (updates: Partial<Note>) => {
    if (selected) setNotes((current) => current.map((note) => note.id === selected.id ? { ...note, ...updates, updated: new Date().toISOString() } : note));
  };
  const addTag = (event: React.FormEvent) => {
    event.preventDefault();
    const value = tagDraft.trim();
    if (selected && value && !selected.tags.some((tag) => tag.toLowerCase() === value.toLowerCase())) patch({ tags: [...selected.tags, value] });
    setTagDraft('');
  };
  const insert = (before: string, after = '', placeholder = '') => {
    const input = bodyRef.current;
    if (!input || !selected) return;
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const inner = selected.body.slice(start, end) || placeholder;
    patch({ body: selected.body.slice(0, start) + before + inner + after + selected.body.slice(end) });
    requestAnimationFrame(() => { input.focus(); input.setSelectionRange(start + before.length, start + before.length + inner.length); });
  };
  const selectFilter = (next: string) => { setFilter(next); setParams({}); };
  return <section className="dm-page">
    <PageHeading title="Notes" description="Capture ideas, reading highlights, and habit reflections." action={<button className="dm-button primary" onClick={() => addNote()}><Plus size={17} /> New note</button>} />
    <div className={'dm-notes-layout ' + (selected ? 'has-note ' : '') + (selected&&!showList ? 'dm-notes-focus' : '')}>
      <aside className="dm-panel dm-notes-list" aria-label="Note library">
        <label className="dm-search"><Search size={16} /><input aria-label="Search notes" placeholder="Search all notes…" value={query} onChange={(event) => { setQuery(event.target.value); if (filter !== 'trash') setFilter('all'); }} /></label>
        <div className="dm-segments"><button aria-pressed={filter === 'all'} onClick={() => selectFilter('all')}>All notes</button><button aria-pressed={filter === 'trash'} onClick={() => selectFilter('trash')}>Trash</button></div>
        <div className="flex items-center gap-2">
          <select className="dm-field flex-1 min-w-0" aria-label="Filter by folder" value={folders.some((folder) => folder.id === filter) ? filter : ''} onChange={(event) => selectFilter(event.target.value || 'all')}><option value="">All folders</option>{folders.map((folder) => <option key={folder.id} value={folder.id}>{folder.name}</option>)}</select>
          <button className="dm-icon" aria-label="New folder" onClick={() => { setFolderName(''); setFolderOpen(true); }}><FolderPlus size={18} /></button>
        </div>
        <div className="dm-note-items">{visible.length ? visible.map((note) => <button key={note.id} className="dm-note-item" aria-pressed={selected?.id === note.id} onClick={() => { setParams({ note: note.id }); setTagDraft(''); }}>
          <span className="flex items-center gap-2 min-w-0">{note.pinned ? <Pin size={14} /> : <FileText size={14} />}<strong className="truncate">{note.title || 'Untitled note'}</strong></span>
          <span className="dm-muted truncate">{note.body.split('\n').find(Boolean) || new Date(note.updated).toLocaleDateString()}</span>
        </button>) : <p className="dm-muted text-sm px-2 py-4">{query ? 'No matching notes.' : filter === 'trash' ? 'Trash is empty.' : 'No notes here yet.'}</p>}</div>
      </aside>
      {selected ? <article className="dm-panel dm-note-editor dm-inline-reveal" key={selected.id}>
        <div className="flex flex-wrap gap-2 items-center">
          <button className="dm-icon md:hidden" aria-label="Back to notes" onClick={() => setParams({})}><PanelLeft size={18} /></button>
          <button className="dm-icon hidden md:inline-flex" aria-label={showList?'Hide notes list':'Show notes list'} aria-pressed={!showList} onClick={()=>setShowList(!showList)}><PanelLeft size={18}/></button>
          <p role="status" className="dm-muted text-xs mr-auto">{selected.trashed ? 'In trash' : saveState}</p>
          {selected.trashed ? <button className="dm-button" onClick={() => { patch({ trashed: false }); setFilter('all'); }}>Restore note</button> : <>
            <button className="dm-icon" aria-label={selected.pinned ? 'Unpin note' : 'Pin note'} aria-pressed={selected.pinned} onClick={() => patch({ pinned: !selected.pinned })}><Pin size={18} /></button>
            <button className="dm-icon" aria-label="Move note to trash" onClick={() => { patch({ trashed: true }); setParams({}); }}><Trash2 size={18} /></button>
          </>}
        </div>
        <input className="dm-note-title" aria-label="Note title" placeholder="Untitled note" ref={titleRef} readOnly={selected.trashed} value={selected.title} maxLength={160} onChange={(event) => patch({ title: event.target.value })} />
        {!selected.trashed && <>
          <div className="flex flex-wrap gap-2 items-center">
            <select aria-label="Notebook" className="dm-field" value={selected.folder} onChange={(event) => patch({ folder: event.target.value })}><option value="">No folder</option>{folders.map((folder) => <option key={folder.id} value={folder.id}>{folder.name}</option>)}</select>
            <form className="flex gap-2" onSubmit={addTag}><input className="dm-field max-w-36" aria-label="Tag name" placeholder="Add a tag…" value={tagDraft} maxLength={24} onChange={(event) => setTagDraft(event.target.value)} /><button className="dm-button" disabled={!tagDraft.trim()}>Add tag</button></form>
          </div>
          <div className="dm-badges">{selected.tags.map((tag) => <button key={tag} className={tagColors[tag.charCodeAt(0) % tagColors.length]} aria-label={'Remove tag ' + tag} onClick={() => patch({ tags: selected.tags.filter((item) => item !== tag) })}>{tag} ×</button>)}</div>
          <details className="dm-note-links">
            <summary>Linked habit or book</summary>
            <div className="grid sm:grid-cols-2 gap-2 mt-3">
              <select className="dm-field min-w-0" aria-label="Linked habit" value={selected.habit || ''} onChange={(event) => patch({ habit: event.target.value || undefined, date: event.target.value ? selected.date || formatDateToLocal(new Date()) : undefined })}><option value="">No habit</option>{habits.map((habit) => <option key={habit.id} value={habit.id}>{habit.title}</option>)}</select>
              <select className="dm-field min-w-0" aria-label="Linked book" value={selected.book || ''} onChange={(event) => patch({ book: event.target.value || undefined })}><option value="">No book</option>{[...books.filter((book) => book.status === 'published'), ...editions].map((book) => <option key={book.id} value={book.id}>{book.title}</option>)}</select>
              {selected.habit && <label className="text-sm">Reflection date<input type="date" className="dm-field w-full mt-1" value={selected.date || ''} max={formatDateToLocal(new Date())} onChange={(event) => patch({ date: event.target.value })} /></label>}
            </div>
          </details>
        </>}
        <div className="flex flex-wrap gap-2 text-sm">
          {selected.habit && habits.some((habit) => habit.id === selected.habit) && <Link className="dm-button" to={'/calendar?date=' + (selected.date || formatDateToLocal(new Date()))}>{habits.find((habit) => habit.id === selected.habit)?.title} · {selected.date}</Link>}
          {selected.book && bookTitle(selected.book, books) && <Link className="dm-button" to={'/library/books?book=' + selected.book}><BookOpen size={15} />{bookTitle(selected.book, books)}</Link>}
        </div>
        {!selected.trashed && <div className="dm-editor-bar">
          <button className="dm-icon font-bold" title="Bold" aria-label="Bold" onClick={() => insert('**', '**', 'strong text')} disabled={preview}>B</button>
          <button className="dm-icon italic" title="Italic" aria-label="Italic" onClick={() => insert('_', '_', 'emphasis')} disabled={preview}>I</button>
          <button className="dm-icon" aria-label="Insert checklist" onClick={() => insert('\n- [ ] ', '', 'Task')} disabled={preview}><CheckSquare size={17} /></button>
          <button className="dm-icon" aria-label="Insert code block" onClick={() => insert('\n```\n', '\n```\n', 'code')} disabled={preview}><Code2 size={17} /></button>
          <button className="dm-icon" aria-label="Insert callout" onClick={() => insert('\n> **Note:** ', '', 'Callout text')} disabled={preview}><Quote size={17} /></button>
          <button className="dm-button ml-auto" aria-pressed={split} onClick={() => { setPreview(false); setSplit(!split); }}>Split view</button>
          <button className="dm-button" aria-pressed={preview} onClick={() => { setSplit(false); setPreview(!preview); }}>{preview ? 'Edit Markdown' : 'Live preview'}</button>
        </div>}
        <div className={split && !selected.trashed ? 'grid lg:grid-cols-2 gap-3 min-w-0' : 'min-w-0'}>
        {!preview && !selected.trashed && <textarea ref={bodyRef} aria-label="Note body" className="dm-note-body" placeholder="Start writing… Markdown is supported." value={selected.body} onChange={(event) => patch({ body: event.target.value })} />}
        {(preview || split || selected.trashed) && <div className="dm-markdown">
          <Markdown remarkPlugins={[remarkGfm]} skipHtml disallowedElements={['img']}
            components={{ input: ({ node, checked, ...props }) => <input {...props} type="checkbox" disabled={selected.trashed} checked={checked} aria-label="Toggle checklist item" onChange={(event) => {
              const line = (node?.position?.start.line ?? 0) - 1;
              const lines = selected.body.split('\n');
              const indexes = lines.flatMap((text, i) => /^\s*[-*+]\s+\[[ xX]\]/.test(text) ? [i] : []);
              const dom = document.querySelectorAll('.dm-markdown input');
              const index = indexes[Array.from(dom).indexOf(event.currentTarget)] ?? line;
              if (lines[index]) { lines[index] = lines[index].replace(/\[([ xX])\]/, checked ? '[ ]' : '[x]'); patch({ body: lines.join('\n') }); }
            }} /> }}>{selected.body || 'Nothing to preview yet.'}</Markdown>
        </div>}
        </div>
      </article> : <div className="dm-notes-empty"><EmptyState title="Select a note or start writing"><button className="dm-button mt-4" onClick={() => addNote()}><Plus size={16} /> New note</button></EmptyState></div>}
    </div>
    {folderOpen && <Drawer title="New folder" close={() => setFolderOpen(false)}>
      <form className="space-y-4" onSubmit={(event) => {
        event.preventDefault();
        const name = folderName.trim();
        if (!name) return;
        const existing = folders.find((folder) => folder.name.toLowerCase() === name.toLowerCase());
        const id = existing?.id ?? crypto.randomUUID();
        if (!existing) setFolders((current) => [...current, { id, name }]);
        selectFilter(id);
        setFolderOpen(false);
      }}><label className="block">Folder name<input className="dm-field w-full mt-2" required maxLength={60} value={folderName} onChange={(event) => setFolderName(event.target.value)} /></label><button className="dm-button primary">Create folder</button></form>
    </Drawer>}
  </section>;
}
