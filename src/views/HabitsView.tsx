import { useSearchParams } from 'react-router-dom';
import { useMemo, useState } from 'react';
import { ArrowDownUp, Plus, Search, SlidersHorizontal } from 'lucide-react';
import { useHabits } from '../context/HabitContext';
import { useAuth } from '../context/AuthContext';
import { HabitRow } from '../components/habits/HabitRow';
import { HabitModal } from '../components/habits/HabitModal';
import { HabitDetailModal } from '../components/habits/HabitDetailModal';
import { Drawer, EmptyState, PageHeading } from '../components/common/WorkspaceUI';
import { calculateHabitStreak, calculateCompletionRate, formatDateToLocal } from '../lib/habitUtils';
import { Habit, HabitCategory, HabitPreferredTime } from '../types';
import { subDays } from 'date-fns';
import { useHabitReorderMotion } from '../lib/useHabitReorderMotion';

const templates: { title:string; category:HabitCategory; time:HabitPreferredTime; icon:string; description:string }[] = [
  {title:'Morning natural light',category:'health',time:'morning',icon:'sun',description:'Go outside after breakfast.'},
  {title:'Daily reading',category:'reading',time:'morning',icon:'book',description:'Read a few pages with your morning coffee.'},
  {title:'Uninterrupted focus',category:'focus',time:'morning',icon:'target',description:'Work on one task before opening email.'},
  {title:'Evening journal',category:'mindfulness',time:'evening',icon:'sparkles',description:'Write a short reflection before bed.'},
];
const categories = ['health','reading','focus','mindfulness','creativity','routine','relationships'];
export function HabitsView() {
  const { habits, logs, reorderHabits, createHabit } = useHabits();
  const {settings} = useAuth();
  const [state,setState] = useState<'active'|'archived'>('active');
  const [sort,setSort] = useState('manual');
  const [query,setQuery] = useState('');
  const [category,setCategory] = useState('');
  const [schedule,setSchedule] = useState('');
  const [time,setTime] = useState('');
  const [filters,setFilters] = useState(false);
  const [templateOpen,setTemplateOpen] = useState(false);
  const [edit,setEdit] = useState<Habit|null|undefined>();
  const [params,setParams] = useSearchParams();
  const detail = params.get('habit');
  const setDetail = (id?: string) => setParams(id ? { habit: id } : {});
  const current = habits.find((habit)=>habit.id===detail);
  const weekly = settings.weekStart === 'sunday' ? 0 : 1;
  const active = habits.filter((habit)=>habit.status==='active');
  const archived = habits.length-active.length;
  const now = new Date();
  const week = calculateCompletionRate(active,logs,subDays(now,6),now,weekly);
  const streaks = useMemo(()=>new Map(habits.map((habit)=>[habit.id,calculateHabitStreak(habit,logs,new Date(),weekly)])),[habits,logs,weekly]);
  const visible = habits.filter((habit)=>habit.status===state && (!category||category===habit.category) &&
    (!schedule||schedule===habit.scheduleConfig.type) && (!time||time===habit.preferredTime) &&
    (habit.title+' '+(habit.description||'')).toLowerCase().includes(query.trim().toLowerCase()));
  if(sort==='name') visible.sort((a,b)=>a.title.localeCompare(b.title));
  if(sort==='streak') visible.sort((a,b)=>(streaks.get(b.id)?.currentStreak||0)-(streaks.get(a.id)?.currentStreak||0));
  const habitList = useHabitReorderMotion<HTMLDivElement>(JSON.stringify(visible.map((habit) => habit.id)));
  function move(index:number,direction:number) {
    const first=visible[index], second=visible[index+direction];
    if(first&&second) reorderHabits(habits.map((item)=>item.id===first.id?second:item.id===second.id?first:item));
  }
  return <section className="dm-page">
    <PageHeading title="Habits" description="Make a routine that fits your day." action={<div className="flex flex-wrap gap-2"><button className="dm-button" onClick={()=>setTemplateOpen(true)}>Templates</button><button className="dm-button primary" onClick={()=>setEdit(null)}><Plus size={17}/> New habit</button></div>} />
    <div className="dm-split-metrics mb-5">
      <div><strong>{active.length}</strong><p className="dm-muted text-sm">Active habits</p></div>
      <div><strong>{week.scheduledCount ? week.rate+'%' : '—'}</strong><p className="dm-muted text-sm">Past 7 days</p></div>
      <div><strong>{week.completedCount}</strong><p className="dm-muted text-sm">Check-ins in 7 days</p></div>
    </div>
    <div className="dm-filterbar mb-3">
      <div className="dm-segments"><button aria-pressed={state==='active'} onClick={()=>setState('active')}>Active ({active.length})</button><button aria-pressed={state==='archived'} onClick={()=>setState('archived')}>Archived ({archived})</button></div>
      <label className="dm-search"><Search size={16}/><input placeholder="Find a habit…" aria-label="Search habits" value={query} onChange={(event)=>setQuery(event.target.value)}/></label>
      <button className="dm-button" aria-expanded={filters} onClick={()=>setFilters(!filters)}><SlidersHorizontal size={15}/> Filters{[category,schedule,time].filter(Boolean).length>0?' ('+[category,schedule,time].filter(Boolean).length+')':''}</button>
      <label className="flex gap-2 items-center"><ArrowDownUp size={15}/><select className="dm-field" aria-label="Sort habits" value={sort} onChange={(event)=>setSort(event.target.value)}><option value="manual">Manual order</option><option value="name">Name</option><option value="streak">Current streak</option></select></label>
    </div>
    {filters&&<div className="dm-filterbar dm-inline-reveal mb-5">
      <select className="dm-field capitalize" aria-label="Habit category" value={category} onChange={(event)=>setCategory(event.target.value)}><option value="">All categories</option>{categories.map((item)=><option key={item}>{item}</option>)}</select>
      <select className="dm-field" aria-label="Habit frequency" value={schedule} onChange={(event)=>setSchedule(event.target.value)}><option value="">All frequencies</option><option value="daily">Daily</option><option value="custom">Specific weekdays</option><option value="weekly">Weekly goal</option></select>
      <select className="dm-field capitalize" aria-label="Habit time" value={time} onChange={(event)=>setTime(event.target.value)}><option value="">Any time of day</option>{['morning','afternoon','evening','anytime'].map((item)=><option key={item}>{item}</option>)}</select>
      <button className="dm-button" onClick={()=>{setCategory('');setSchedule('');setTime('');}}>Clear filters</button>
    </div>}
    {visible.length ? <div ref={habitList}>{visible.map((habit,index)=><HabitRow key={habit.id} habit={habit} management onOpenDetail={(item)=>setDetail(item.id)} onEditHabit={setEdit} onMove={(direction)=>move(index,direction)}
      canMoveUp={sort==='manual'&&index>0} canMoveDown={sort==='manual'&&index<visible.length-1}/>)}</div> :
      <EmptyState title={query||category||schedule||time?'No matching habits':state==='archived'?'No archived habits':'Start with one habit'}>
        {state==='active'&&!active.length&&<button className="dm-button primary mt-4" onClick={()=>setEdit(null)}>Create a habit</button>}
      </EmptyState>}
    <HabitModal isOpen={edit!==undefined} habitToEdit={edit??null} onClose={()=>setEdit(undefined)}/>
    <HabitDetailModal habit={current??null} onClose={()=>setDetail(undefined)} onEdit={(item)=>{setDetail(undefined);setEdit(item);}}/>
    {templateOpen&&<Drawer title="Habit templates" close={()=>setTemplateOpen(false)}>{templates.map(({title,category,time,icon,description})=><article className="border-b border-border-editorial dark:border-border-dark pb-4" key={title}>
      <h3 className="font-semibold">{title}</h3><p className="dm-muted text-sm my-2">{description}</p><button className="dm-button" onClick={()=>{
        createHabit({title,description,category,icon,color:'#315C4B',trackingType:'binary',targetValue:1,preferredTime:time,startDate:formatDateToLocal(new Date()), scheduleConfig:{type:'daily',daysOfWeek:[0,1,2,3,4,5,6]}});
        setTemplateOpen(false);setState('active');setQuery('');setCategory('');setTime('');setSchedule('');
      }}><Plus size={16}/> Use template</button>
    </article>)}</Drawer>}
  </section>;
}
