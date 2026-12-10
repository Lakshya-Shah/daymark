import { Fragment, useEffect, useId, useRef, useState } from 'react';
import { ArrowUpRight, BookOpen, Boxes, CheckSquare, FileText, LayoutDashboard, Plus, Search, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useHabits } from '../../context/HabitContext';
import { useLibrary } from '../../context/LibraryContext';
import { useJournal } from '../../context/JournalContext';
import { editions, apps } from '../../lib/catalog';
import { useWorkspaceValue } from '../../lib/workspace';
import type { Note } from '../../views/NotesView';
import { navigation } from './Sidebar';

const empty:Note[]=[];
type Result={name:string; group:string; Icon:typeof Search; to?:string; run?:()=>void; search?:string};
function Highlight({text,query}:{text:string;query:string}) {
  const index=query?text.toLowerCase().indexOf(query):-1;
  return index<0?<>{text}</>:<>{text.slice(0,index)}<mark>{text.slice(index,index+query.length)}</mark>{text.slice(index+query.length)}</>;
}
export function GlobalSearchModal({isOpen,onClose,onNewHabit}:{isOpen:boolean;onClose:()=>void;onNewHabit:()=>void}) {
  const [query,setQuery]=useState('');
  const [active,setActive]=useState(0);
  const {habits}=useHabits();
  const {books,articles}=useLibrary();
  const {entries}=useJournal();
  const [notes]=useWorkspaceValue('notes',empty);
  const dialog=useRef<HTMLDialogElement>(null);
  const input=useRef<HTMLInputElement>(null);
  const id=useId();
  const navigate=useNavigate();
  const cleaned=query.trim().toLowerCase();
  const groups: Result[][] = [
    [{name:'New habit',group:'Actions',Icon:Plus,run:onNewHabit},{name:'New note',group:'Actions',Icon:Plus,to:'/notes?new=command'},{name:'Open focus timer',group:'Actions',Icon:Plus,to:'/today?focus=1'}],
    navigation.flatMap((group)=>group.items.map((item)=>({name:item.name,group:'Pages',Icon:LayoutDashboard,to:item.to}))),
    habits.map((item)=>({name:item.title,group:'Habits',Icon:CheckSquare,to:'/habits?habit='+encodeURIComponent(item.id),search:item.description})),
    notes.filter((item)=>!item.trashed).map((item)=>({name:item.title||'Untitled note',group:'Notes',Icon:FileText,to:'/notes?note='+item.id,search:[item.body,...item.tags].join(' ')})),
    books.filter((item)=>item.status==='published').map((item)=>({name:item.title,group:'Books',Icon:BookOpen,to:'/library/books?book='+item.id,search:item.authors.join(' ')})),
    editions.map((item)=>({name:item.title+' · '+item.source,group:'Editions',Icon:BookOpen,to:'/library/books?book='+item.id,search:item.author})),
    entries.map((item)=>({name:item.title||item.localDate,group:'Journal',Icon:FileText,to:'/journal?entry='+item.id,search:item.content})),
    articles.filter((item)=>item.status==='published').map((item)=>({name:item.title,group:'Articles',Icon:BookOpen,to:'/article/'+item.slug,search:item.tags.join(' ')})),
    apps.map((item)=>({name:item.name,group:'Apps',Icon:Boxes,to:'/apps?q='+encodeURIComponent(item.name),search:item.description})),
  ];
  const results=(cleaned?groups.flatMap((group)=>group.filter((item)=>(item.name+' '+(item.search||'')).toLowerCase().includes(cleaned)).slice(0,5)):groups.slice(0,2).flat()).slice(0,32);
  function choose(item?:Result) {
    if(!item)return;
    onClose();
    if(item.run)item.run();else if(item.to)navigate(item.to);
  }
  useEffect(()=>{
    if(!isOpen)return;
    const element=dialog.current;
    const previous=document.activeElement as HTMLElement|null;
    element?.showModal();input.current?.focus();
    return ()=>{element?.close();if(previous?.isConnected)previous.focus({preventScroll:true});};
  },[isOpen]);
  useEffect(()=>{if(!isOpen){setQuery('');setActive(0);}},[isOpen]);
  useEffect(()=>{document.getElementById(id+'-'+active)?.scrollIntoView({block:'nearest'});},[active,id]);
  if(!isOpen)return null;
  return <dialog ref={dialog} className="dm-command" aria-label="Search workspace" onCancel={(event)=>{event.preventDefault();onClose();}}
    onClick={(event)=>{if(event.currentTarget===event.target)onClose();}}>
    <div className="flex items-center gap-3 px-4 border-b border-border-editorial dark:border-border-dark">
      <Search size={20} className="dm-muted shrink-0"/>
      <input ref={input} className="dm-command-input" role="combobox" aria-label="Search Daymark" aria-expanded={true} aria-controls={id}
        aria-activedescendant={results[active]?id+'-'+active:undefined} autoComplete="off" placeholder="Search pages, habits, notes, books…" value={query}
        onChange={(event)=>{setQuery(event.target.value);setActive(0);}} onKeyDown={(event)=>{
          if(!results.length)return;
          if(event.key==='Enter'){event.preventDefault();choose(results[active]||results[0]);}
          if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();setActive((i)=>(i+(event.key==='ArrowDown'?1:results.length-1))%results.length);}
        }}/>
      <button className="dm-icon" aria-label="Close search" onClick={onClose}><X size={17}/></button>
    </div>
    <div id={id} className="dm-command-results" role="listbox" aria-label="Search results">
      {!results.length&&<p className="dm-muted text-center p-6" role="status">No results for “{query}”.</p>}
      {results.map((item,index)=><Fragment key={item.to||item.name}>
        {results[index-1]?.group!==item.group&&<p className="dm-muted text-xs font-semibold px-2 py-2" aria-hidden="true">{item.group}</p>}
        <div role="option" aria-selected={index===active} aria-label={item.group+': '+item.name} id={id+'-'+index} className="dm-command-result cursor-pointer" onClick={()=>choose(item)} onPointerMove={()=>setActive(index)}>
          <item.Icon size={16} className="dm-muted shrink-0"/><span className="truncate"><Highlight text={item.name} query={cleaned}/></span><ArrowUpRight className="dm-muted ml-auto shrink-0" size={15}/>
        </div>
      </Fragment>)}
    </div>
    <footer className="border-t border-border-editorial dark:border-border-dark px-4 py-3 dm-muted text-xs hidden sm:block">↑ ↓ Move · Enter Open · Esc Close</footer>
  </dialog>;
}
