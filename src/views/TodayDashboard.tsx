import React, { useEffect, useState } from 'react';
import { addDays, format, startOfWeek, addWeeks } from 'date-fns';
import { ArrowRight, CalendarDays, Check, ChevronLeft, ChevronRight, Flame, Moon, NotebookPen, Plus, Sun, Sunrise, Timer, ArrowUpRight, CircleDashed } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useHabits } from '../context/HabitContext';
import { useAuth } from '../context/AuthContext';
import { HabitRow } from '../components/habits/HabitRow';
import { HabitModal } from '../components/habits/HabitModal';
import { HabitDetailModal } from '../components/habits/HabitDetailModal';
import { EmptyState } from '../components/common/WorkspaceUI';
import { calculateCompletionRate, calculateHabitStreak, formatDateToLocal, isHabitScheduledForDate, isLogCompleted, parseLocalDate } from '../lib/habitUtils';
import { Habit } from '../types';
import { useHabitReorderMotion } from '../lib/useHabitReorderMotion';

const periods = [['morning','Morning',Sunrise],['afternoon','Afternoon',Sun],['evening','Evening',Moon],['anytime','Flexible',CircleDashed]] as const;
type Filter = 'all' | 'remaining' | 'completed';

export function TodayDashboard({ onSetup, onOpenFocus, focusCount }: {
  onSetup?: () => void;
  onOpenFocus: () => void;
  focusCount: number;
}) {
  const { habits, logs } = useHabits();
  const { user, settings } = useAuth();
  const [now, setNow] = useState(() => new Date());
  const today = formatDateToLocal(now);
  const [selectedDate, setDate] = useState<string>();
  const date = selectedDate ?? today;
  const [filter, setFilter] = useState<Filter>('all');
  const [edit, setEdit] = useState<Habit | null | undefined>();
  const [detail, setDetail] = useState<string>();
  const [weekOffset, setWeekOffset] = useState(0);
  const weekStartsOn = settings.weekStart === 'sunday' ? 0 : 1;

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);
  const active = habits.filter((habit) => habit.status === 'active');
  const day = (key: string) => {
    const list = active.filter((habit) => isHabitScheduledForDate(habit, key));
    const done = list.filter((habit) => isLogCompleted(habit, logs.find((log) => log.habitId === habit.id && log.localDate === key)));
    return { list, done, percent: list.length ? Math.round(done.length / list.length * 100) : 0 };
  };
  const { list, done, percent } = day(date);
  const filtered = list.filter((habit) => filter === 'all' || (done.includes(habit) === (filter === 'completed')));
  const habitList = useHabitReorderMotion(JSON.stringify([date, filtered.map((habit) => [habit.id, done.includes(habit)])]));
  const week = Array.from({ length: 7 }, (_, index) => addDays(startOfWeek(addWeeks(now, weekOffset), { weekStartsOn }), index));
  const streaks = active.map((habit) => ({ habit, ...calculateHabitStreak(habit, logs, now, weekStartsOn) }));
  const best = streaks.sort((a, b) => b.currentStreak - a.currentStreak)[0];
  const { completedCount: weekCompleted, scheduledCount: weekTotal } = calculateCompletionRate(active, logs, week[0], weekOffset === 0 ? now : week[6], weekStartsOn);
  const next = list.find((habit) => !done.includes(habit));
  const currentHabit = habits.find((habit) => habit.id === detail);
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening';
  const labels: Record<Filter, string> = { all: 'All habits', remaining: 'To do', completed: 'Done' };

  const browseWeek = (offset: number) => {
    setWeekOffset(offset);
    setDate(offset === 0 ? undefined : formatDateToLocal(startOfWeek(addWeeks(now, offset), { weekStartsOn })));
    setFilter('all');
  };
  return <section className="dm-page dm-today">
    <header className="dm-today-heading">
      <div><p className="dm-eyebrow flex items-center gap-2"><CalendarDays size={15} /> {format(now, 'EEEE, MMMM d')}</p>
        <h1>{greeting}{user?.displayName && !user.isGuest ? ', ' + user.displayName.split(' ')[0] : ''}.</h1></div>
      <div className="flex gap-2 flex-wrap">
        <button className="dm-button" aria-haspopup="dialog" onClick={onOpenFocus}><Timer size={16} /> Focus timer</button>
        <button className="dm-button primary" onClick={() => setEdit(null)}><Plus size={17} /> New habit</button>
      </div>
    </header>
    <div className="dm-today-grid">
      <div className="dm-today-primary min-w-0">
        <section className="dm-progress-panel" data-complete={percent === 100} aria-labelledby="progress-title">
          <div className="dm-progress-copy"><span className="dm-progress-label">{percent === 100 && <Check size={16} />} {date === today ? 'Today’s progress' : format(parseLocalDate(date), 'MMM d') + ' progress'}</span>
            <h2 id="progress-title"><strong>{done.length}</strong><span> / {list.length}</span></h2>
            <p>{list.length === 0 ? 'No habits scheduled for this day.' : done.length === list.length ? 'All scheduled habits complete.' : `${list.length - done.length} ${list.length - done.length === 1 ? 'habit' : 'habits'} left to check in`}</p>
          </div>
        <div className="dm-ring" role="img" aria-label={percent + '% complete'} style={{ '--progress': percent + '%' } as React.CSSProperties}>
            <div><strong key={percent} className="dm-value-change">{percent}%</strong><span>complete</span></div>
          </div>
        </section>

      </div>
        <section className="dm-panel dm-week">
          <div className="dm-section-heading"><h2>{weekOffset === 0 ? 'This week' : format(week[0], 'MMM d') + ' – ' + format(week[6], 'MMM d')}</h2>
            <div className="flex"><button className="dm-icon" aria-label="Previous week" onClick={() => browseWeek(weekOffset - 1)}><ChevronLeft size={17}/></button><button className="dm-icon" aria-label="Next week" disabled={weekOffset === 0} onClick={() => browseWeek(weekOffset + 1)}><ChevronRight size={17}/></button></div></div>
          <div className="dm-week-grid" key={weekOffset}>{week.map((dayDate) => {
            const key = formatDateToLocal(dayDate);
            const stats = day(key);
            return <button key={key} onClick={() => { setDate(key === today ? undefined : key); setFilter('all'); }} disabled={key > today}
              aria-pressed={date === key} aria-current={key === today ? 'date' : undefined} aria-label={format(dayDate, 'EEEE, MMMM d') + `, ${stats.done.length} of ${stats.list.length} complete`}>
              <span>{format(dayDate, 'EEEEE')}</span><strong>{format(dayDate, 'd')}</strong>
              {stats.percent === 100 ? <Check size={12} /> : <i className={stats.percent > 0 ? 'partial' : ''} />}
            </button>;
          })}</div>
          <Link to="/calendar" className="dm-link inline-flex items-center gap-1 mt-3 text-xs">{weekTotal ? weekCompleted + ' of ' + weekTotal + ' check-ins' : 'Open calendar'} <ArrowUpRight size={13}/></Link>
        </section>
        <section ref={habitList} aria-labelledby="habits-heading" className="dm-today-habits space-y-4">
          <div className="dm-section-heading">
            <div><h2 id="habits-heading">{date === today ? 'Your habits' : format(parseLocalDate(date), 'EEEE, MMM d')}</h2>
              {date !== today && <button className="dm-link text-sm mt-1" onClick={() => { browseWeek(0); }}>Back to today</button>}</div>
            <div className="dm-segments">{(Object.keys(labels) as Filter[]).map((item) => <button key={item} aria-pressed={filter === item} onClick={() => setFilter(item)}>{labels[item]}</button>)}</div>
          </div>
          {!filtered.length && <EmptyState title={list.length ? 'No habits in this view' : 'Nothing scheduled'}>
            <p className="dm-muted mt-2 text-sm">{list.length ? 'Pick another filter to see your habits.' : active.length ? 'Select another day to view its habits.' : 'Start with one small habit you can repeat.'}</p>
            {!active.length && <div className="flex gap-2 justify-center flex-wrap mt-4"><button className="dm-button primary" onClick={() => setEdit(null)}><Plus size={16} /> Create a habit</button>{onSetup && <button className="dm-button" onClick={onSetup}>Browse starter habits</button>}</div>}
          </EmptyState>}
          {periods.map(([period, name, Icon]) => {
            const group = filtered.filter((habit) => habit.preferredTime === period).sort((a,b)=>Number(done.includes(a))-Number(done.includes(b)));
            if (!group.length) return null;
            return <div key={period} className="dm-habit-group"><h3><Icon size={15} /> {name}<span>{group.filter((habit) => done.includes(habit)).length}/{group.length}</span></h3>
              {group.map((habit) => <HabitRow key={habit.id + date} habit={habit} dateStr={date} onEditHabit={setEdit} onOpenDetail={(item) => setDetail(item.id)} />)}
            </div>;
          })}
        </section>
      <aside className="dm-today-secondary space-y-4 min-w-0">
        <section className="dm-panel dm-streak">
          <div className="dm-section-heading"><h2><Flame size={17} /> Current streak</h2><Link className="dm-icon" aria-label="Open insights" to="/insights"><ArrowUpRight size={17} /></Link></div>
          <strong>{best?.currentStreak ?? 0} <span>{best?.streakType || 'days'}</span></strong>
          <p className="dm-muted text-sm">{best?.currentStreak ? best.habit.title : 'Check in to start building a streak.'}</p>
        </section>
        <section className="dm-aside-section pt-2">
          <h2 className="font-semibold flex items-center gap-2"><NotebookPen size={16}/> Daily reflection</h2>
          <p className="dm-muted text-sm mt-2 leading-relaxed">What made it easier to follow through today?</p>
          <Link className="dm-link inline-flex items-center gap-2 mt-3 text-sm" to={'/notes?new=' + date}>Write a note <ArrowRight size={15} /></Link>
        </section>
        <section className="dm-aside-section pt-2">
          <h2 className="font-semibold">Focus sessions</h2>
          <p className="dm-muted text-sm mt-2">{focusCount > 0 ? focusCount + (focusCount === 1 ? ' session' : ' sessions') + ' completed this visit' : 'Start a timed session when you’re ready.'}</p>
          {next && <p className="dm-muted text-sm mt-2">Up next · {next.title}</p>}
        </section>
      </aside>
    </div>
    <HabitModal isOpen={edit !== undefined} habitToEdit={edit ?? null} onClose={() => setEdit(undefined)} />
    <HabitDetailModal habit={currentHabit ?? null} onClose={() => setDetail(undefined)} onEdit={(habit) => { setDetail(undefined); setEdit(habit); }} />
  </section>;
}
