import { useMemo, useState } from 'react';
import { addDays, addMonths, addWeeks, differenceInCalendarDays, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameMonth, startOfMonth, startOfWeek, subDays } from 'date-fns';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useHabits } from '../context/HabitContext';
import { useAuth } from '../context/AuthContext';
import { HabitRow } from '../components/habits/HabitRow';
import { HabitModal } from '../components/habits/HabitModal';
import { EmptyState, PageHeading } from '../components/common/WorkspaceUI';
import { formatDateToLocal, isHabitScheduledForDate, isLogCompleted, parseLocalDate } from '../lib/habitUtils';
import { Habit } from '../types';

export function CalendarHistoryView() {
  const { habits, logs } = useHabits();
  const { settings } = useAuth();
  const now = new Date();
  const current = formatDateToLocal(now);
  const weekStartsOn = settings.weekStart === 'sunday' ? 0 : 1;
  const [params,setParams]=useSearchParams();
  const fromUrl=params.get('date')||'';
  const key=/^\d{4}-\d{2}-\d{2}$/.test(fromUrl)&&formatDateToLocal(parseLocalDate(fromUrl))===fromUrl?fromUrl:current;
  const day=parseLocalDate(key);
  const [view,setView]=useState<'month'|'week'|'day'>('month');
  const [category,setCategory]=useState('');
  const [edit,setEdit]=useState<Habit>();
  const active=useMemo(()=>habits.filter((habit)=>habit.status==='active'),[habits]);
  const byDate=useMemo(()=>new Map(logs.map((log)=>[log.localDate+'|'+log.habitId,log])),[logs]);
  const stats=(date:Date, scope=active)=>{
    const dateKey=formatDateToLocal(date);
    const scheduled=scope.filter((habit)=>isHabitScheduledForDate(habit,dateKey));
    const done=scheduled.filter((habit)=>isLogCompleted(habit,byDate.get(dateKey+'|'+habit.id))).length;
    return {scheduled,done};
  };
  const calendarDays=view==='day'?[]:eachDayOfInterval(view==='week'
    ? {start:startOfWeek(day,{weekStartsOn}),end:endOfWeek(day,{weekStartsOn})}
    : {start:startOfWeek(startOfMonth(day),{weekStartsOn}),end:endOfWeek(endOfMonth(day),{weekStartsOn})});
  const names=Array.from({length:7},(_,index)=>format(addDays(startOfWeek(day,{weekStartsOn}),index),'EEE'));
  const {scheduled,done}=stats(day);
  const heatmapHabits=active.filter((habit)=>!category||habit.category===category);
  const from=subDays(now,364);
  const gap=differenceInCalendarDays(from,startOfWeek(from,{weekStartsOn}));
  const select=(date:Date)=>setParams({date:formatDateToLocal(date)},{replace:true});
  const step=(delta:number)=>select(view==='month'?addMonths(day,delta):view==='week'?addWeeks(day,delta):addDays(day,delta));
  return <section className="dm-page">
    <PageHeading title="Calendar" description="See what’s planned and revisit your check-ins." action={<button className="dm-button" onClick={()=>select(now)}><CalendarDays size={16}/> Today</button>}/>
    <div className="dm-calendar-layout">
      <section className="min-w-0 space-y-4" aria-label="Habit calendar">
        <div className="dm-section-heading">
          <div className="flex gap-1 items-center">
            <button className="dm-icon" onClick={()=>step(-1)} aria-label={'Previous '+view}><ChevronLeft size={18}/></button>
            <h2>{format(day,view==='month'?'MMMM yyyy':view==='week'?'MMMM yyyy':'MMM d, yyyy')}</h2>
            <button className="dm-icon" onClick={()=>step(1)} aria-label={'Next '+view}><ChevronRight size={18}/></button>
          </div>
          <div className="dm-segments">{(['month','week','day'] as const).map((option)=><button className="capitalize" key={option} aria-pressed={option===view} onClick={()=>setView(option)}>{option}</button>)}</div>
        </div>
        {view!=='day'?<div className="dm-calendar-table">
          {names.map((name)=><span className="dm-muted text-xs px-1 pb-2" key={name}>{name}</span>)}
          {calendarDays.map((date)=>{
            const id=formatDateToLocal(date);
            const info=stats(date);
            return <button key={id} className="dm-calendar-cell" aria-current={id===current?'date':undefined} aria-pressed={key===id}
              data-outside={view==='month'&&!isSameMonth(day,date)}
              aria-label={format(date,'EEEE, MMM d')+', '+(id>current?info.scheduled.length+' planned':info.done+' of '+info.scheduled.length+' complete')}
              onClick={()=>select(date)}>
              <b>{format(date,'d')}</b><small>{info.scheduled.length ? id>current?info.scheduled.length+' planned':info.done+'/'+info.scheduled.length : '–'}</small>
            </button>;
          })}
        </div>:<div className="dm-panel dm-inline-reveal p-5">
          <p className="dm-muted text-sm">{format(day,'EEEE')}</p>
          <p className="text-4xl font-semibold my-2 tabular-nums">{format(day,'d')}</p>
          <p className="dm-muted text-sm">{scheduled.length} {scheduled.length===1?'habit':'habits'} scheduled</p>
        </div>}
      </section>
      <section className="min-w-0 space-y-3" aria-labelledby="review-day">
        <div><h2 id="review-day" className="font-semibold text-lg">{format(day,'EEEE, MMMM d')}</h2>
        <p className="dm-muted text-sm">{key>current ? scheduled.length+' planned' : done+' of '+scheduled.length+' complete'}</p></div>
        {scheduled.length?scheduled.map((habit)=><HabitRow key={key+habit.id} habit={habit} dateStr={key} onEditHabit={setEdit}/>):<EmptyState title="No habits scheduled"/>}
      </section>
    </div>
    <section className="border-t border-border-editorial dark:border-border-dark mt-8 pt-6 space-y-4" aria-labelledby="activity">
      <div className="dm-section-heading"><div><h2 id="activity">Habit activity</h2><p className="dm-muted text-sm mt-1">Last 365 days</p></div>
        <select aria-label="Activity category" className="dm-field capitalize" value={category} onChange={(event)=>setCategory(event.target.value)}><option value="">All categories</option>{[...new Set(active.map((habit)=>habit.category))].sort().map((item)=><option key={item}>{item}</option>)}</select>
      </div>
      <div className="overflow-x-auto p-1">
        <div className="dm-activity-grid">
          {Array.from({length:gap},(_,i)=><span aria-hidden="true" key={i}/>)}
          {eachDayOfInterval({start:from,end:now}).map((date)=>{
            const id=formatDateToLocal(date);
            const {scheduled,done}=stats(date,heatmapHabits);
            const label=format(date,'EEEE, MMM d, yyyy')+', '+done+' of '+scheduled.length+' complete';
            const level=done===0?0:done===scheduled.length?3:done/scheduled.length>=.5?2:1;
            return <button key={id} title={label} aria-label={label} data-level={level} aria-pressed={id===key} onClick={()=>select(date)}/>;
          })}
        </div>
      </div>
      <p className="dm-muted text-xs">Stronger shading indicates a higher share of completed habits. Select a day to review it.</p>
    </section>
    <HabitModal isOpen={Boolean(edit)} habitToEdit={edit??null} onClose={()=>setEdit(undefined)}/>
  </section>;
}
