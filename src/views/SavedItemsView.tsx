import { useState } from 'react';
import { ArrowUpRight, Bookmark, BookOpen, FileText, Search, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLibrary } from '../context/LibraryContext';
import { EmptyState, PageHeading } from '../components/common/WorkspaceUI';
import { editions } from '../lib/catalog';
import { ReadingProgress } from '../types';

const labels={want_to_read:'Want to read',reading:'Reading',finished:'Completed'};
export function SavedItemsView() {
  const { articles, books, readingProgress, toggleBookmark } = useLibrary();
  const [query,setQuery]=useState('');
  const [status,setStatus]=useState<ReadingProgress['status']|''>('');
  const items=[...articles.filter((item)=>item.status==='published').map((item)=>({id:item.id,title:item.title,type:'article' as const,href:'/article/'+item.slug})),
    ...[...books.filter((item)=>item.status==='published'),...editions].map((item)=>({id:item.id,title:item.title,type:'book' as const,href:'/library/books?book='+item.id}))];
  const saved=items.flatMap((item)=>readingProgress[item.id]?[{...item,progress:readingProgress[item.id]}]:[]);
  const rows=saved.filter((item)=>(!status||item.progress.status===status)&&[item.title,item.progress.personalNotes].join(' ').toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>b.progress.updatedAt.localeCompare(a.progress.updatedAt));
  return <section className="dm-page">
    <PageHeading title="Saved reading" description="Return to articles, books, and reading notes you’ve saved." action={<Link className="dm-button" to="/library">Browse library <ArrowUpRight size={16}/></Link>}/>
    <div className="dm-filterbar mb-5">
      <label className="dm-search"><Search size={16}/><input aria-label="Search saved reading" placeholder="Search titles or notes…" value={query} onChange={(event)=>setQuery(event.target.value)}/></label>
      <select className="dm-field" aria-label="Saved reading status" value={status} onChange={(event)=>setStatus(event.target.value as typeof status)}><option value="">All reading statuses</option>{Object.entries(labels).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select>
    </div>
    {rows.length ? rows.map((item)=><article key={item.id} className="dm-editorial-row">
      <div className="flex gap-3 min-w-0 items-start"><span className="dm-catalog-icon" aria-hidden="true">{item.type==='book'?<BookOpen size={18}/>:<FileText size={18}/>}</span>
        <div className="min-w-0"><Link className="font-semibold hover:underline" to={item.href}>{item.title}</Link>
          <p className="dm-muted text-xs mt-1">{item.type==='book'?'Book':'Article'} · {labels[item.progress.status]} · {item.progress.progressPercent}%</p>
          {item.progress.personalNotes&&<p className="dm-muted text-sm mt-2 line-clamp-2 break-words">{item.progress.personalNotes}</p>}
        </div></div>
      <button className="dm-icon" aria-label={'Remove '+item.title+' from saved reading'} onClick={()=>toggleBookmark(item.id,item.type)}><Bookmark size={18} fill="currentColor"/></button>
    </article>):<EmptyState title={saved.length?'No matching saved items':'Nothing saved yet'}>
      {saved.length?<button className="dm-button mt-4" onClick={()=>{setStatus('');setQuery('');}}><X size={16}/> Clear filters</button>:<p className="dm-muted text-sm mt-2">Save a book or article to see it here.</p>}
    </EmptyState>}
  </section>;
}
