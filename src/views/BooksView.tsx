import React, { useState } from 'react';
import { ArrowUpRight, Download, Search, Bookmark } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Drawer, EmptyState, PageHeading } from '../components/common/WorkspaceUI';
import { useLibrary } from '../context/LibraryContext';
import { editions } from '../lib/catalog';
import { ReadingProgress } from '../types';

const statusLabels = { want_to_read: 'Want to read', reading: 'Reading', finished: 'Completed' };
type ShelfBook = { id: string; title: string; author: string; genre: string; source: string; description: string; pages: number; summary?: string; publisher?: string; year?: number; isbn?: string; useful?: string; ideas?: string[]; questions?: string[]; links?: { url: string; label: string }[]; license?: string; preview?: string; download?: string; format?: string };

const verifiedCovers: Record<string, string> = {
  'gutenberg-4507': '/book-covers/as-a-man-thinketh-pg.jpg',
  'openlibrary-meditations': '/book-covers/meditations-openlibrary.jpg',
  'standard-meditations': '/book-covers/meditations-standard.jpg',
};

function Cover({ book }: { book: ShelfBook }) {
  const [failed,setFailed]=useState(false);
  const tone=[...book.id].reduce((sum,char)=>sum+char.charCodeAt(0),0)%5;
  return <div className="dm-cover" data-tone={tone} aria-hidden="true">
    <em>{book.summary ? 'Daymark reading guide' : book.source}</em>
    <strong>{book.title}</strong><span>{book.author}</span>
    {verifiedCovers[book.id]&&!failed&&<img src={verifiedCovers[book.id]} alt="" loading="lazy" decoding="async" onError={()=>setFailed(true)}/>}
  </div>;
}

export function BooksView() {
  const library = useLibrary();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('');
  const [status, setStatus] = useState('all');
  const [shelf, setShelf] = useState<'all'|'free'|'saved'>('all');
  const books: ShelfBook[] = [...library.books.filter((book) => book.status === 'published').map((book) => ({
    id: book.id, title: book.title, author: book.authors.join(', '), genre: book.topics[0] || 'Personal growth',
    source: 'Daymark summary', pages: 0, description: book.description, publisher:book.publisher, year:book.publicationYear,
    isbn:book.isbnWhenVerified, summary: book.originalSummary, useful:book.whyUseful, ideas:book.keyIdeas, questions:book.learningQuestions, links: book.officialLinks,
  })), ...editions];
  const selected = books.find((item) => item.id === params.get('book'));
  const filtered = books.filter((item) => (shelf==='all' || (shelf==='free' ? item.download : library.readingProgress[item.id])) && (!genre || item.genre === genre) &&
    (status === 'all' || library.readingProgress[item.id]?.status === status) &&
    [item.title, item.author, item.genre, item.source].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const progress = selected ? library.readingProgress[selected.id] : undefined;
  const updateProgress = (value: number) => {
    if (!selected || !Number.isFinite(value)) return;
    const percent = Math.round(Math.max(0, Math.min(100, value)));
    library.updateReadingStatus(selected.id, 'book', percent === 100 ? 'finished' : percent > 0 ? 'reading' : progress?.status === 'want_to_read' ? 'want_to_read' : 'reading', percent);
  };
  return <section className="dm-page">
    <PageHeading title="Books" description="Save books, track your reading, and discover editions you can download for free." />
    <div className="dm-filterbar">
      <div className="dm-segments"><button onClick={() => setShelf('all')} aria-pressed={shelf==='all'}>All books</button><button onClick={() => setShelf('free')} aria-pressed={shelf==='free'}>Free editions</button><button onClick={() => setShelf('saved')} aria-pressed={shelf==='saved'}>My shelf</button></div>
      <label className="dm-search"><Search size={16} /><input aria-label="Search books" placeholder="Search title or author…" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      <select className="dm-field" aria-label="Genre" value={genre} onChange={(event) => setGenre(event.target.value)}><option value="">All genres</option>{[...new Set(books.map((book) => book.genre))].sort().map((item) => <option key={item}>{item}</option>)}</select>
      <select className="dm-field" aria-label="Filter by reading status" value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">Any reading status</option>{Object.entries(statusLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select>
    </div>
    <p className="dm-result-count" role="status">{filtered.length} {filtered.length === 1 ? 'book' : 'books'}</p>
    {filtered.length ? <div className="dm-book-shelf">{filtered.map((book) => {
      const reading = library.readingProgress[book.id];
      return <button key={book.id} onClick={() => setParams({ book: book.id })} className="dm-shelf-item">
        <Cover book={book}/><h2>{book.title}</h2><p className="dm-shelf-meta">{book.author}</p>
        <p className="dm-shelf-meta">{book.summary ? 'Daymark summary' : book.source + ' · ' + book.format}</p>
        {reading&&<><span className="dm-reading-status">{statusLabels[reading.status]} · {reading.progressPercent}%</span><progress className="w-full h-1 mt-2" aria-label={book.title+' reading progress'} max={100} value={reading.progressPercent}/></>}
      </button>;
    })}</div> : <EmptyState title={shelf==='saved'&&!query&&!genre&&status==='all'?'Your shelf is empty':'No books match your filters'}><button className="dm-button mt-4" onClick={() => { setQuery(''); setGenre(''); setStatus('all'); setShelf('all'); }}>Browse all books</button></EmptyState>}
    <section className="mt-8 space-y-3">
      <h2 className="text-sm font-semibold">Browse more open and public domain books</h2>
      <div className="flex flex-wrap gap-2">
        {Object.entries({ 'Project Gutenberg': 'https://www.gutenberg.org/ebooks/', 'Standard Ebooks': 'https://standardebooks.org/ebooks', 'Open Library': 'https://openlibrary.org/subjects/accessible_book', 'DOAB': 'https://www.doabooks.org/' }).map(([name, url]) => <a className="dm-button" href={url} key={name} target="_blank" rel="noreferrer">{name}<ArrowUpRight size={15} /></a>)}
      </div>
    </section>
    {selected && <Drawer title={selected.title} close={() => setParams({})}>
      <div className="dm-book-hero"><Cover book={selected}/><div><p className="font-semibold">{selected.author}</p><p className="dm-muted text-sm mt-2">{selected.source} · {selected.genre}</p>{selected.license&&<p className="dm-muted text-sm mt-2">{selected.license}</p>}</div></div>
      <p className="leading-relaxed">{selected.description}</p>
      <div className="flex flex-wrap gap-2">
        <button className="dm-button" aria-pressed={Boolean(progress)} onClick={()=>library.toggleBookmark(selected.id,'book')}><Bookmark size={16} fill={progress?'currentColor':'none'}/> {progress?'Remove from shelf':'Save to shelf'}</button>
        {selected.preview && <a className="dm-button" href={selected.preview} target="_blank" rel="noreferrer">Read online <ArrowUpRight size={15} /></a>}
        {selected.download && <a className="dm-button primary" href={selected.download} target="_blank" rel="noreferrer"><Download size={16} /> Download {selected.format}</a>}
        {selected.links?.map((item) => <a className="dm-button" key={item.url} href={item.url} target="_blank" rel="noreferrer">{item.label} <ArrowUpRight size={14} /></a>)}
      </div>
      <section className="dm-panel p-4 space-y-4">
        <h3 className="font-semibold">Your reading progress</h3>
        <label className="flex flex-col gap-2 text-sm">Reading status
          <select className="dm-field" value={progress?.status || ''} onChange={(event) => {
            const next = event.target.value as ReadingProgress['status'] | '';
            if (!next) { if (progress) library.toggleBookmark(selected.id, 'book'); return; }
            library.updateReadingStatus(selected.id, 'book', next, next === 'finished' ? 100 : next === 'want_to_read' ? 0 : Math.min(progress?.progressPercent ?? 0, 99));
          }}><option value="">Not on your reading list</option>{Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
        </label>
        <div className="flex items-end gap-4">
          <label className="flex-1 text-sm">Progress (%)<input type="number" className="dm-field w-full mt-2" min={0} max={100} value={progress?.progressPercent ?? 0} onChange={(event) => updateProgress(event.target.valueAsNumber)} /></label>
          {selected.pages > 0 && <label className="flex-1 text-sm">Pages read / {selected.pages}<input type="number" className="dm-field w-full mt-2" min={0} max={selected.pages} value={progress?.pagesRead ?? Math.round((progress?.progressPercent ?? 0) * selected.pages / 100)} onChange={(event) => {
            const value = event.target.valueAsNumber;
            if (!Number.isFinite(value)) return;
            const pages = Math.max(0, Math.min(selected.pages, value));
            const percent = pages === selected.pages ? 100 : Math.min(99, Math.round(pages / selected.pages * 100));
            library.updateReadingStatus(selected.id, 'book', percent === 100 ? 'finished' : 'reading', percent, pages);
          }} /></label>}
        </div>
        <progress className="w-full h-2" aria-label="Reading progress" max={100} value={progress?.progressPercent ?? 0} />
      </section>
      {selected.summary && <section className="space-y-2"><h3 className="font-semibold">Summary</h3><p className="dm-muted whitespace-pre-line leading-relaxed">{selected.summary}</p></section>}
      {selected.useful&&<section><h3 className="font-semibold mb-2">Why read it?</h3><p className="dm-muted leading-relaxed">{selected.useful}</p></section>}
      {Boolean(selected.ideas?.length)&&<section><h3 className="font-semibold mb-2">Key ideas</h3><ul className="list-disc pl-5 space-y-2 dm-muted">{selected.ideas?.map((idea)=><li key={idea}>{idea}</li>)}</ul></section>}
      {Boolean(selected.questions?.length)&&<section><h3 className="font-semibold mb-2">Questions to reflect on</h3><ul className="list-disc pl-5 space-y-2 dm-muted">{selected.questions?.map((question)=><li key={question}>{question}</li>)}</ul></section>}
      {selected.publisher&&<p className="dm-muted text-sm">{selected.publisher} · {selected.year}{selected.isbn?' · ISBN '+selected.isbn:''}</p>}
      <label className="space-y-2 text-sm">Reading notes
        <textarea className="dm-field w-full py-2 min-h-24" value={progress?.personalNotes ?? ''} onChange={(event) => library.savePersonalNote(selected.id, 'book', event.target.value)} />
      </label>
      <Link className="dm-button" to={'/notes?book=' + encodeURIComponent(selected.id)}>Write a note about this book <ArrowUpRight size={15} /></Link>
    </Drawer>}
  </section>;
}
