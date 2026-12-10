import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { startOfWeek } from 'date-fns';
import { Archive, Check, Edit3, Flame, MessageSquare, Minus, MoreHorizontal, Plus, Snowflake, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useHabits } from '../../context/HabitContext';
import { useToast } from '../../context/ToastContext';
import { calculateHabitStreak, formatDateToLocal, isHabitScheduledForDate, isLogCompleted, parseLocalDate } from '../../lib/habitUtils';
import { Habit } from '../../types';
import { HabitIcon } from '../common/HabitIcon';

interface HabitRowProps {
  habit: Habit;
  dateStr?: string;
  onEditHabit: (habit: Habit) => void;
  onOpenDetail?: (habit: Habit) => void;
  management?: boolean;
  onMove?: (direction: -1 | 1) => void;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
}

export function HabitRow({ habit, dateStr = formatDateToLocal(new Date()), onEditHabit, onOpenDetail, management, onMove, canMoveUp, canMoveDown }: HabitRowProps) {
  const { logs, checkInHabit, undoCheckIn, archiveHabit, deleteHabit, updateHabitLog, restoreHabit } = useHabits();
  const { settings } = useAuth();
  const { showToast } = useToast();
  const [menu, setMenu] = useState(false);
  const [reflect, setReflect] = useState(false);
  const [note, setNote] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const now = new Date();
  const today = formatDateToLocal(now);
  const weekStartsOn = settings.weekStart === 'sunday' ? 0 : 1;
  const log = logs.find((item) => item.habitId === habit.id && item.localDate === dateStr);
  const done = isLogCompleted(habit, log);
  const streak = calculateHabitStreak(habit, logs, now, weekStartsOn);
  const unavailable = habit.status === 'archived' || dateStr > today || !isHabitScheduledForDate(habit, dateStr);
  const current = log?.recordedValue ?? 0;
  const quantity = habit.trackingType !== 'binary';
  const weekOf = (key: string) => formatDateToLocal(startOfWeek(parseLocalDate(key), { weekStartsOn }));
  const canFreeze = !unavailable && dateStr < today && !done && habit.scheduleConfig.type !== 'weekly' &&
    !logs.some((entry) => entry.habitId === habit.id && entry.streakFreeze && weekOf(entry.localDate) === weekOf(dateStr));
  const schedule = habit.scheduleConfig.type === 'weekly' ? (habit.scheduleConfig.targetDaysPerWeek || 1) + ' times a week'
    : habit.scheduleConfig.type === 'custom' ? [...habit.scheduleConfig.daysOfWeek].sort().map((index) => ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][index]).join(', ') : 'Every day';
  const caption = management ? schedule + (habit.preferredTime === 'anytime' ? '' : ' · ' + habit.preferredTime) : habit.description || habit.implementationIntention;

  useEffect(() => {
    if (!menu) return;
    function dismiss(event: PointerEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setMenu(false);
    }
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [menu]);

  const toggle = () => {
    if (unavailable) return;
    if (done) {
      if (log?.note) updateHabitLog(habit.id, dateStr, { recordedValue: 0, completionStatus: 'partial', completedAt: undefined });
      else undoCheckIn(habit.id, dateStr);
    } else checkInHabit(habit.id, dateStr, habit.targetValue);
    showToast(done ? 'Check-in cleared.' : habit.title + ' completed.', {
      action: { label: 'Undo', onClick: () => log ? updateHabitLog(habit.id, dateStr, log) : undoCheckIn(habit.id, dateStr) },
    });
  };

  function action(callback: () => void) {
    setMenu(false);
    callback();
  }

  return <article data-habit-row={habit.id + dateStr} data-complete={done} className={'dm-habit-row ' + (menu ? 'z-40' : '')}>
    <div className="dm-habit-line">
      <button className="dm-check" type="button" aria-pressed={done} disabled={unavailable} onClick={toggle}
        aria-label={'Mark ' + habit.title + (done ? ' as incomplete' : ' as complete')}>
        {done ? <Check size={16} strokeWidth={2.8} /> : log?.streakFreeze ? <Snowflake size={15} /> : null}
      </button>
      <div className="dm-habit-main">
        <span className="dm-category-icon" title={habit.category}><HabitIcon name={habit.icon} className="w-4 h-4" /></span>
        <div className="dm-habit-identity">
          {onOpenDetail ? <button className="dm-habit-title" onClick={() => onOpenDetail(habit)}>{habit.title}</button> : <span className="dm-habit-title">{habit.title}</span>}
          {caption && <p className="dm-habit-caption" title={caption}>{caption}</p>}
          {(streak.currentStreak > 0 || log?.streakFreeze) && <p className="dm-habit-mini">{log?.streakFreeze ? 'Streak frozen' : <><Flame size={12} /> {streak.currentStreak} {streak.streakType.slice(0, streak.currentStreak === 1 ? -1 : undefined)} in a row</>}</p>}
        </div>
      </div>
      <div className="dm-habit-actions">
        {quantity && <div className="dm-habit-stepper">
          <button className="dm-icon" aria-label={'Decrease ' + habit.title} disabled={unavailable || current === 0} onClick={() => checkInHabit(habit.id, dateStr, Math.max(0, current - 1))}><Minus size={15} /></button>
          <span><strong key={current} className="dm-value-change">{current}</strong> / {habit.targetValue} {habit.targetUnit}</span>
          <button className="dm-icon" aria-label={'Increase ' + habit.title} disabled={unavailable} onClick={() => checkInHabit(habit.id, dateStr, current + 1)}><Plus size={15} /></button>
        </div>}
        <button className="dm-icon" aria-label={'Reflection for ' + habit.title} title={log?.note || 'Write a reflection'} aria-expanded={reflect} onClick={() => { setNote(log?.note || ''); setReflect(!reflect); }}><MessageSquare size={16} fill={log?.note ? 'var(--accent-soft)' : 'none'} /></button>
        <div ref={menuRef} className="relative" onKeyDown={(event) => { if (event.key === 'Escape') { setMenu(false); menuButton.current?.focus(); } }}>
          <button ref={menuButton} className="dm-icon" aria-label={'Options for ' + habit.title} aria-expanded={menu} onClick={() => setMenu(!menu)}><MoreHorizontal size={19} /></button>
          {menu && <div className="dm-habit-popover">
            <button onClick={() => action(() => onEditHabit(habit))}><Edit3 size={15} /> Edit habit</button>
            <Link onClick={() => setMenu(false)} to={'/notes?habit=' + encodeURIComponent(habit.id) + '&date=' + dateStr}><MessageSquare size={15} /> Write linked note</Link>
            {(log?.streakFreeze || canFreeze) && <button onClick={() => action(() => updateHabitLog(habit.id, dateStr, { streakFreeze: !log?.streakFreeze, completionStatus: log?.streakFreeze ? 'partial' : 'skipped' }))}><Snowflake size={15} /> {log?.streakFreeze ? 'Remove freeze' : 'Freeze streak for this day'}</button>}
            {canMoveUp && <button onClick={() => action(() => onMove?.(-1))}>Move up</button>}
            {canMoveDown && <button onClick={() => action(() => onMove?.(1))}>Move down</button>}
            <button onClick={() => action(() => habit.status === 'archived' ? restoreHabit(habit.id) : archiveHabit(habit.id))}><Archive size={15} /> {habit.status === 'archived' ? 'Restore' : 'Archive'}</button>
            <button className="text-red-700 dark:text-red-300" onClick={() => action(() => { if (window.confirm('Delete ' + habit.title + ' and its check-in history?')) deleteHabit(habit.id); })}><Trash2 size={15} /> Delete habit</button>
          </div>}
        </div>
      </div>
    </div>
    {reflect && <form className="dm-inline-reveal pb-4 flex flex-wrap gap-2 items-center" onSubmit={(event) => {
      event.preventDefault(); updateHabitLog(habit.id,dateStr,{ note:note.trim() }); setReflect(false); showToast('Reflection saved.');
    }}>
      <input autoFocus className="dm-field flex-1 min-w-[160px]" aria-label="Habit reflection" value={note} onChange={(event) => setNote(event.target.value)} placeholder="What helped you follow through?" />
      <button type="button" className="dm-button" onClick={() => setReflect(false)}>Cancel</button><button className="dm-button primary">Save</button>
    </form>}
  </article>;
}
