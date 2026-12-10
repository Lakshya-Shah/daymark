import { useState } from 'react';
import { BookHeart, Maximize2, Minimize2, PenLine, Plus, Search, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { useSearchParams } from 'react-router-dom';
import { useJournal } from '../context/JournalContext';
import { useHabits } from '../context/HabitContext';
import { useToast } from '../context/ToastContext';
import { Drawer, EmptyState, PageHeading } from '../components/common/WorkspaceUI';
import { JournalEntry } from '../types';
import { formatDateToLocal, parseLocalDate } from '../lib/habitUtils';

const prompts=['What made it easier to follow through today?','What gave you energy today?','What would you try differently tomorrow?','What are you glad you made time for?','What is one small thing you noticed?'];
const moods=['calm','energized','thoughtful','grateful','challenging'] as const;
type Draft = {id?:string; localDate:string; title:string; content:string; prompt:string; mood?:JournalEntry['mood']; linkedHabitId:string};

export function JournalView() {
  const {entries,createEntry,updateEntry,deleteEntry}=useJournal();
  const {habits}=useHabits();
  const {showToast}=useToast();
  const [params,setParams]=useSearchParams();
  const [draft,setDraft]=useState<Draft>();
  const [focus,setFocus]=useState(false);
  const [query,setQuery]=useState('');
  const [moodFilter,setMoodFilter]=useState('');
  const selected=entries.find((entry)=>entry.id===params.get('entry'));
  const visible=[...entries].filter((entry)=>(!moodFilter||entry.mood===moodFilter)&&[entry.title,entry.content,entry.prompt].join(' ').toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>b.localDate.localeCompare(a.localDate)||b.updatedAt.localeCompare(a.updatedAt));
  const date=formatDateToLocal(new Date());
  const titleOf=(entry:JournalEntry)=>entry.title||format(parseLocalDate(entry.localDate),'EEEE, MMMM d');
  const start=(entry?:JournalEntry)=>{
    setParams({});setFocus(false);
    setDraft({id:entry?.id,localDate:entry?.localDate||date,title:entry?.title||'',content:entry?.content||'',prompt:entry?.prompt??prompts[new Date().getDay()%prompts.length],mood:entry?.mood,linkedHabitId:entry?.linkedHabitId||''});
  };
  const update=(patch:Partial<Draft>)=>setDraft((current)=>current?{...current,...patch}:current);
  return <section className="dm-page">
    <PageHeading title="Journal" description={format(new Date(),'EEEE, MMMM d')} action={!draft&&<button className="dm-button primary" onClick={()=>start()}><Plus size={17}/> New entry</button>}/>
    {draft?<form className={'dm-journal-sheet space-y-4 '+(focus?'dm-journal-focus':'')} onSubmit={(event)=>{
      event.preventDefault();if(!draft.content.trim())return;
      const values={localDate:draft.localDate,title:draft.title.trim()||undefined,content:draft.content.trim(),prompt:draft.prompt||undefined,mood:draft.mood,linkedHabitId:draft.linkedHabitId||undefined};
      const id=draft.id||createEntry(values).id;
      if(draft.id)updateEntry(id,values);
      setDraft(undefined);setFocus(false);setParams({entry:id});showToast('Reflection saved.');
    }}>
      <div className="flex flex-wrap gap-2 items-center justify-between"><label className="dm-muted text-sm">Entry date <input className="dm-field" type="date" value={draft.localDate} required max={date} onChange={(event)=>update({localDate:event.target.value})}/></label>
        <button type="button" className="dm-button" onClick={()=>setFocus(!focus)}>{focus?<Minimize2 size={16}/>:<Maximize2 size={16}/>} {focus?'Exit focus':'Focus mode'}</button></div>
      <input className="dm-note-title" aria-label="Entry title" value={draft.title} onChange={(event)=>update({title:event.target.value})} placeholder="Give this moment a title" />
      {draft.prompt&&<blockquote className="text-sm">{draft.prompt}</blockquote>}
      <textarea aria-label="Journal entry" placeholder="Start wherever you are." required value={draft.content} onChange={(event)=>update({content:event.target.value})}/>
      {!focus&&<div className="dm-filterbar">
        <select className="dm-field max-w-full" aria-label="Reflection prompt" value={draft.prompt} onChange={(event)=>update({prompt:event.target.value})}><option value="">No prompt</option>{[...new Set([...prompts,draft.prompt].filter(Boolean))].map((prompt)=><option key={prompt}>{prompt}</option>)}</select>
        <select className="dm-field capitalize" aria-label="Mood" value={draft.mood||''} onChange={(event)=>update({mood:(event.target.value||undefined) as Draft['mood']})}><option value="">No mood</option>{moods.map((mood)=><option key={mood}>{mood}</option>)}</select>
        <select className="dm-field max-w-full" aria-label="Linked habit" value={draft.linkedHabitId} onChange={(event)=>update({linkedHabitId:event.target.value})}><option value="">No linked habit</option>{habits.map((habit)=><option key={habit.id} value={habit.id}>{habit.title}</option>)}</select>
      </div>}
      <div className="flex justify-end gap-2"><button type="button" className="dm-button" onClick={()=>{if(!draft.content.trim()||window.confirm('Discard unsaved changes?')){setDraft(undefined);setFocus(false);}}}>Cancel</button><button className="dm-button primary" disabled={!draft.content.trim()}>Save entry</button></div>
    </form>:<>
      <section className="dm-journal-sheet mb-8"><BookHeart size={21} className="dm-muted mb-4"/><h2 className="text-2xl font-semibold tracking-tight">{prompts[new Date().getDay()%prompts.length]}</h2><button className="dm-link flex items-center gap-2 mt-4 text-sm" onClick={()=>start()}><PenLine size={15}/> Write a reflection</button></section>
      <div className="dm-section-heading mb-4"><h2>Past entries</h2>
        <div className="dm-filterbar"><label className="dm-search"><Search size={16}/><input aria-label="Search journal" placeholder="Find a reflection…" value={query} onChange={(event)=>setQuery(event.target.value)}/></label>
          <select className="dm-field capitalize" aria-label="Filter by mood" value={moodFilter} onChange={(event)=>setMoodFilter(event.target.value)}><option value="">All moods</option>{moods.map((mood)=><option key={mood}>{mood}</option>)}</select></div>
      </div>
      {visible.length?visible.map((entry)=><button className="dm-journal-entry" key={entry.id} onClick={()=>setParams({entry:entry.id})}>
        <time className="dm-muted" dateTime={entry.localDate}>{format(parseLocalDate(entry.localDate),'MMM d, yyyy')}</time>
        <span><strong>{titleOf(entry)}</strong><small className="dm-muted line-clamp-2">{entry.content}</small></span>
        {entry.mood&&<em className="dm-muted capitalize">{entry.mood}</em>}
      </button>):<EmptyState title={query||moodFilter?'No matching entries':'Your journal is empty'}><p className="dm-muted text-sm mt-2">Your reflections will appear here.</p></EmptyState>}
    </>}
    {selected&&!draft&&<Drawer title={titleOf(selected)} close={()=>setParams({})}>
      <p className="dm-muted text-sm">{format(parseLocalDate(selected.localDate),'EEEE, MMMM d, yyyy')}{selected.mood?' · '+selected.mood:''}</p>
      {selected.prompt&&<blockquote className="dm-muted text-sm border-l-2 pl-3">{selected.prompt}</blockquote>}
      <p className="whitespace-pre-wrap break-words text-base leading-loose">{selected.content}</p>
      {habits.some((habit)=>habit.id===selected.linkedHabitId)&&<p className="dm-muted text-sm">Linked habit · {habits.find((habit)=>habit.id===selected.linkedHabitId)?.title}</p>}
      <div className="flex gap-2"><button className="dm-button" onClick={()=>start(selected)}><PenLine size={15}/> Edit</button>
      <button className="dm-button" onClick={()=>{if(window.confirm('Delete this journal entry?')){deleteEntry(selected.id);setParams({});}}}><Trash2 size={15}/> Delete</button></div>
    </Drawer>}
  </section>;
}
