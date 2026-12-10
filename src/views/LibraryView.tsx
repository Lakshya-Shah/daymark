import { useState } from 'react';
import { ArrowRight, Bookmark, BookOpen, Clock3, Search } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useLibrary } from '../context/LibraryContext';
import { EmptyState, PageHeading } from '../components/common/WorkspaceUI';

export function LibraryView() {
  const {articles,books,learningPaths,readingProgress,toggleBookmark}=useLibrary();
  const {pathname}=useLocation();
  const [query,setQuery]=useState('');
  const [topic,setTopic]=useState('');
  const published=articles.filter((item)=>item.status==='published');
  const q=query.trim().toLowerCase();
  const paths=learningPaths.filter((item)=>item.status==='published'&&[item.title,item.category,item.outcome].join(' ').toLowerCase().includes(q));
  const filtered=published.filter((item)=>(!topic||item.category===topic)&&[item.title,item.subtitle,item.category,item.author,...item.tags].join(' ').toLowerCase().includes(q));
  const featured=pathname==='/library'&&!q&&!topic?filtered[0]:undefined;
  const showArticles=!pathname.endsWith('/paths');
  const showPaths=!pathname.endsWith('/articles');
  const suggested=books.filter((item)=>item.status==='published'&&[item.title,...item.authors].join(' ').toLowerCase().includes(q));
  return <section className="dm-page">
    <PageHeading title="Discover" description="Read about habits and attention, or follow a guided learning path." />
    <nav className="dm-subnav" aria-label="Discover sections">
      <NavLink to="/library" end>Overview</NavLink><NavLink to="/library/articles">Articles</NavLink><NavLink to="/library/paths">Learning paths</NavLink><Link to="/library/books">Books</Link>
    </nav>
    <div className="dm-filterbar my-5">
      <label className="dm-search"><Search size={16}/><input aria-label="Search the library" placeholder="Search the library…" value={query} onChange={(event)=>setQuery(event.target.value)}/></label>
      {showArticles&&<select className="dm-field" aria-label="Article topic" value={topic} onChange={(event)=>setTopic(event.target.value)}><option value="">All topics</option>{[...new Set(published.map((item)=>item.category))].sort().map((item)=><option key={item}>{item}</option>)}</select>}
    </div>
    {featured&&<article className="dm-editorial-feature">
      <div><p className="dm-eyebrow">{featured.category} · {featured.readingTime} min read</p><Link to={'/article/'+featured.slug}><h2>{featured.title}</h2></Link><p className="dm-muted leading-relaxed mt-3">{featured.subtitle}</p>
        <Link className="dm-link flex items-center gap-2 mt-4 text-sm" to={'/article/'+featured.slug}>Read article <ArrowRight size={16}/></Link></div>
      {featured.coverImage&&<img alt="" src={featured.coverImage} referrerPolicy="no-referrer" decoding="async"/>}
    </article>}
    {showArticles&&<section className="mt-8 space-y-3">
      <h2 className="text-lg font-semibold">Articles</h2>
      {filtered.length ? filtered.filter((item)=>item.id!==featured?.id).map((item)=><article className="dm-editorial-row" key={item.id}>
        <div><p className="dm-muted text-xs">{item.category} · {item.readingTime} min read</p><Link className="block text-base font-semibold mt-1 hover:underline" to={'/article/'+item.slug}>{item.title}</Link><p className="dm-muted text-sm mt-1">{item.subtitle}</p></div>
        <button className="dm-icon" aria-label={'Save '+item.title} aria-pressed={Boolean(readingProgress[item.id])} onClick={()=>toggleBookmark(item.id,'article')}><Bookmark size={18} fill={readingProgress[item.id]?'currentColor':'none'}/></button>
      </article>):<EmptyState title="No matching articles"/>}
    </section>}
    {showPaths&&<section className="mt-8 space-y-3">
      <h2 className="text-lg font-semibold">Learning paths</h2>
      {paths.length?paths.map((item)=><Link className="dm-editorial-row" key={item.id} to={'/path/'+item.slug}>
        <div><p className="dm-muted text-xs">{item.category} · {item.estimatedTime}</p><h3 className="font-semibold mt-1">{item.title}</h3><p className="dm-muted text-sm mt-1">{item.outcome}</p></div><ArrowRight size={17}/></Link>):<EmptyState title="No matching learning paths"/>}
    </section>}
    {pathname==='/library'&&<section className="mt-8 space-y-3">
      <div className="dm-section-heading"><h2>Book summaries</h2><Link className="dm-link text-sm" to="/library/books">Open bookshelf</Link></div>
      {suggested.map((item)=><Link className="dm-editorial-row" key={item.id} to={'/library/books?book='+encodeURIComponent(item.id)}>
        <div><h3 className="font-semibold">{item.title}</h3><p className="dm-muted text-sm mt-1">{item.authors.join(', ')}</p></div><BookOpen size={17}/></Link>)}
    </section>}
  </section>;
}
