import { useMemo, useState } from 'react';
import { addDays, format, startOfDay, startOfWeek, subDays } from 'date-fns';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useHabits } from '../context/HabitContext';
import { useAuth } from '../context/AuthContext';
import { EmptyState, PageHeading } from '../components/common/WorkspaceUI';
import { calculateCompletionRate, calculateHabitStreak, formatDateToLocal, generateNaturalLanguageInsights } from '../lib/habitUtils';

export function InsightsView() {
  const {habits,logs}=useHabits();
  const {settings}=useAuth();
  const [length,setLength]=useState(14);
  const [category,setCategory]=useState('');
  const [metric,setMetric]=useState<'rate'|'completed'>('rate');
  const date=formatDateToLocal(new Date());
  const now=useMemo(()=>startOfDay(new Date()),[date]);
  const weekStartsOn=settings.weekStart==='sunday'?0:1;
  const active=useMemo(()=>habits.filter((item)=>item.status==='active'),[habits]);
  const tracked=useMemo(()=>active.filter((item)=>!category||item.category===category),[active,category]);
  const start=subDays(now,length-1);
  const stats=useMemo(()=>{
    const rate=(from:Date,to=now)=>calculateCompletionRate(tracked,logs,from,to,weekStartsOn);
    const trend=Array.from({length},(_,index)=>{
      const day=addDays(subDays(now,length-1),index); const score=rate(day,day);
      return {date:format(day,length>14?'MMM d':'EEE d'),completed:score.completedCount,scheduled:score.scheduledCount,rate:score.scheduledCount?score.rate:null};
    });
    return {range:rate(subDays(now,length-1)),week:rate(startOfWeek(now,{weekStartsOn})),month:rate(subDays(now,29)),trend,
      streaks:tracked.map((habit)=>({habit,...calculateHabitStreak(habit,logs,now,weekStartsOn)})),
      hints:generateNaturalLanguageInsights(tracked,logs)};
  },[tracked,logs,now,weekStartsOn,length]);
  const aggregate=(by:'category'|'preferredTime')=>[...new Set(tracked.map((item)=>item[by]))].map((key)=>({key,...calculateCompletionRate(tracked.filter((item)=>item[by]===key),logs,start,now,weekStartsOn)}));
  const hasLogs=logs.some((entry)=>entry.localDate<=date&&tracked.some((item)=>item.id===entry.habitId));
  const rows=(title:string,values:ReturnType<typeof aggregate>)=><section className="dm-analytics-block"><h2 className="font-semibold">{title}</h2>
    {values.length?values.map((item)=><div className="dm-insight-row" key={item.key}>
      <span className="capitalize">{item.key}</span><progress max={100} value={item.rate} aria-label={item.key+' completion rate'}/>
      <strong>{item.scheduledCount?item.rate+'%':'—'}</strong>
    </div>):<p className="dm-muted text-sm mt-3">No scheduled habits.</p>}
  </section>;
  return <section className="dm-page">
    <PageHeading title="Insights" description="Spot the routines that fit your day." action={<Link to="/calendar" className="dm-button">Activity calendar <ArrowUpRight size={15}/></Link>}/>
    <div className="dm-split-metrics mb-6">
      {[['Selected period',stats.range],['This week',stats.week],['Past 30 days',stats.month]].map(([title,item])=>{
        const result=item as typeof stats.range;
        return <div key={String(title)}><strong>{result.scheduledCount?result.rate+'%':'—'}</strong><p className="dm-muted text-sm">{String(title)}</p><p className="dm-muted text-xs mt-1">{result.completedCount} of {result.scheduledCount} complete</p></div>;
      })}
    </div>
    <div className="dm-filterbar">
      <div className="dm-segments">{[7,14,30].map((item)=><button key={item} aria-pressed={length===item} onClick={()=>setLength(item)}>{item} days</button>)}</div>
      <select className="dm-field capitalize" aria-label="Filter insights by category" value={category} onChange={(event)=>setCategory(event.target.value)}><option value="">All categories</option>{[...new Set(active.map((item)=>item.category))].sort().map((item)=><option key={item}>{item}</option>)}</select>
    </div>
    {!hasLogs ? <div className="mt-5"><EmptyState title="Build a little history"><p className="dm-muted text-sm mt-2">Your trends will start to appear after your first check-ins.</p></EmptyState></div> :
      <section className="dm-analytics-block mt-6" aria-labelledby="trend-title">
        <div className="dm-section-heading mb-5"><div><h2 id="trend-title">Daily completion</h2><p className="dm-muted text-sm mt-1">Check-ins and scheduled habits over the past {length} days.</p></div>
          <div className="dm-segments"><button aria-pressed={metric==='rate'} onClick={()=>setMetric('rate')}>Rate</button><button aria-pressed={metric==='completed'} onClick={()=>setMetric('completed')}>Check-ins</button></div>
        </div>
        <div className="dm-chart-reveal h-56 min-w-0" key={`${length}-${metric}-${category}`} aria-hidden="true"><ResponsiveContainer width="100%" height="100%" minWidth={0}>
          {metric==='rate'?<AreaChart data={stats.trend} margin={{top:8,right:8,left:-20,bottom:0}}>
            <CartesianGrid vertical={false} stroke="var(--border-color)"/><XAxis dataKey="date" minTickGap={36} tick={{fill:'var(--text-secondary)',fontSize:11}} axisLine={false} tickLine={false}/>
            <YAxis domain={[0,100]} tickFormatter={(value)=>value+'%'} tick={{fill:'var(--text-secondary)',fontSize:11}} axisLine={false} tickLine={false}/>
            <Tooltip contentStyle={{background:'var(--surface)',borderColor:'var(--border-color)',color:'var(--text-primary)'}} formatter={(value)=>[value+'%','Completed']}/>
            <Area dataKey="rate" type="monotone" stroke="var(--accent-primary)" fill="var(--accent-soft)" strokeWidth={2} isAnimationActive={false}/>
          </AreaChart>:<BarChart data={stats.trend} margin={{top:8,right:8,left:-20,bottom:0}}>
            <CartesianGrid vertical={false} stroke="var(--border-color)"/><XAxis dataKey="date" minTickGap={36} tick={{fill:'var(--text-secondary)',fontSize:11}} axisLine={false} tickLine={false}/>
            <YAxis allowDecimals={false} tick={{fill:'var(--text-secondary)',fontSize:11}} axisLine={false} tickLine={false}/>
            <Tooltip contentStyle={{background:'var(--surface)',borderColor:'var(--border-color)',color:'var(--text-primary)'}}/>
            <Bar dataKey="completed" fill="var(--accent-primary)" name="Completed" radius={[3,3,0,0]} isAnimationActive={false}/>
          </BarChart>}
        </ResponsiveContainer></div>
        <details className="text-sm mt-4"><summary className="dm-link cursor-pointer">View daily values</summary><table className="w-full text-left mt-3 dm-muted"><thead><tr><th>Date</th><th>Check-ins</th><th>Rate</th></tr></thead><tbody>{stats.trend.map((item)=><tr key={item.date}><td>{item.date}</td><td>{item.completed} / {item.scheduled}</td><td>{item.rate===null?'—':item.rate+'%'}</td></tr>)}</tbody></table></details>
      </section>}
    <div className="dm-insight-columns mt-6">{rows('By category',aggregate('category'))}{rows('Time of day',aggregate('preferredTime'))}</div>
    <section className="dm-analytics-block mt-6"><h2 className="font-semibold">Streak records</h2>
      {(['days','weeks'] as const).map((type)=>{
        const list=stats.streaks.filter((item)=>item.streakType===type);
        const best=[...list].sort((a,b)=>b.bestStreak-a.bestStreak)[0];
        const current=[...list].sort((a,b)=>b.currentStreak-a.currentStreak)[0];
        return best&&<p className="dm-muted text-sm mt-3" key={type}>Longest: <strong>{best.bestStreak} {type}</strong> · {best.habit.title}. Current: <strong>{current.currentStreak} {type}</strong> · {current.habit.title}.</p>;
      })}
      {!stats.streaks.length&&<p className="dm-muted text-sm mt-2">Streaks appear after you add a habit.</p>}
    </section>
    {hasLogs&&<section className="dm-analytics-block mt-6"><h2 className="font-semibold">Patterns to notice</h2>
      {stats.hints.map((item)=><div className="pt-3" key={item.id}><h3 className="font-semibold text-sm">{item.title}</h3><p className="dm-muted text-sm mt-1">{item.description}</p></div>)}
    </section>}
  </section>;
}
