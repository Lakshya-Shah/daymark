import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Bookmark, Boxes, Download, Search } from 'lucide-react';
import { apps } from '../lib/catalog';
import { useWorkspaceValue } from '../lib/workspace';
import { EmptyState, PageHeading } from '../components/common/WorkspaceUI';

const empty: string[] = [];
const categories = ['All apps', ...new Set(apps.map((app) => app.category)), 'Saved'];
const icons = new Set(['joplin','vlc','sharex','handbrake','audacity','inkscape','bitwarden','localsend']);
const pngIcons = new Set(['logseq','gimp']);
export function AppsView() {
  const [saved, setSaved] = useWorkspaceValue('saved_apps', empty);
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const setQuery = (value: string) => setParams(value ? { q: value } : {}, { replace: true });
  const [category, setCategory] = useState('All apps');
  const [platform, setPlatform] = useState('');
  const filtered = apps.filter((app) => {
    const matchesCategory = category === 'All apps' || (category === 'Saved' ? saved.includes(app.name) : app.category === category);
    return matchesCategory && (!platform || app.platforms.includes(platform)) &&
      [app.name, app.description, app.license, app.category].join(' ').toLowerCase().includes(query.trim().toLowerCase());
  });
  return <section className="dm-page">
    <PageHeading title="Apps directory" description="Free tools for taking notes, creating, and getting things done." />
    <div className="dm-filterbar">
      <div className="dm-segments" aria-label="App category">{categories.map((item) => <button key={item} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}</div>
      <label className="dm-search"><Search size={16} /><input aria-label="Search apps" placeholder="Search apps…" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      <select aria-label="Platform" className="dm-field" value={platform} onChange={(event) => setPlatform(event.target.value)}>
        <option value="">All platforms</option>{['Windows','macOS','Linux','Android','iOS','Web'].map((item) => <option key={item}>{item}</option>)}
      </select>
    </div>
    <p className="dm-result-count" role="status">{filtered.length} {filtered.length === 1 ? 'app' : 'apps'}</p>
    {filtered.length ? <div className="dm-directory">{filtered.map((app) => <article className="dm-directory-item" key={app.name}>
      <span className="dm-catalog-icon" aria-hidden="true">{pngIcons.has(app.name.toLowerCase()) || icons.has(app.name.toLowerCase()) ? <img src={'/app-icons/'+app.name.toLowerCase()+(pngIcons.has(app.name.toLowerCase())?'.png':'.ico')} alt="" loading="lazy" /> : <Boxes size={20} />}</span>
      <div className="min-w-0"><h2>{app.name}</h2><p className="dm-muted text-sm mt-1 leading-relaxed">{app.description}</p>
        <p className="dm-muted text-xs mt-2">{app.platforms.join(' · ')}<br/>{app.license}</p>
        <div className="dm-directory-links"><a className="dm-link" href={app.download} target="_blank" rel="noreferrer"><Download size={15} /> Official download</a>
          {app.web && <a className="dm-link" href={app.web} target="_blank" rel="noreferrer">Web <ArrowUpRight size={13} /></a>}
          {app.alternate && <a className="dm-link" href={app.alternate} target="_blank" rel="noreferrer">F-Droid <ArrowUpRight size={13} /></a>}</div>
      </div>
      <button className="dm-icon" aria-label={'Save ' + app.name} aria-pressed={saved.includes(app.name)} onClick={() => setSaved((current) => current.includes(app.name) ? current.filter((name) => name !== app.name) : [...current, app.name])}><Bookmark size={19} fill={saved.includes(app.name) ? 'currentColor' : 'none'} /></button>
    </article>)}</div> : <EmptyState title="No apps match your filters"><button className="dm-button mt-4" onClick={() => { setQuery(''); setPlatform(''); setCategory('All apps'); }}>Clear filters</button></EmptyState>}
  </section>;
}
