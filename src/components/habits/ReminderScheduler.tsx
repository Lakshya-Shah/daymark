import { useEffect } from 'react';
import { useHabits } from '../../context/HabitContext';
import { useAuth } from '../../context/AuthContext';
import { format } from 'date-fns';
import { isHabitScheduledForDate, isLogCompleted } from '../../lib/habitUtils';
import { useToast } from '../../context/ToastContext';

export function ReminderScheduler() {
  const { user, settings } = useAuth();
  const { habits, logs } = useHabits();
  const { showToast } = useToast();
  useEffect(() => {
    if (!user || !settings.remindersEnabled || typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    const check = () => {
      const now = new Date();
      const date = format(now, 'yyyy-MM-dd');
      const time = format(now, 'HH:mm');
      const due = habits.filter((habit) => habit.reminderEnabled && habit.reminderTime === time && habit.status === 'active' &&
        isHabitScheduledForDate(habit, date) && !isLogCompleted(habit, logs.find((log) => log.habitId === habit.id && log.localDate === date)));
      const items = due.map((habit) => ({ id: habit.id, title: habit.title }));
      if (time === settings.reminderTime) items.push({ id: 'daily', title: 'Review your daily habits' });
      const key = 'daymark_reminders_' + user.id;
      const stored = localStorage.getItem(key)?.split('|') || [];
      const sent = new Set(stored[0] === date ? stored.slice(1) : []);
      for (const item of items) {
        if (sent.has(item.id)) continue;
        sent.add(item.id);
        localStorage.setItem(key, [date, ...sent].join('|'));
        try { new Notification('Daymark', { body: item.title, tag: item.id }); }
        catch { showToast(item.title); }
      }
    };
    check();
    const timer = window.setInterval(check, 20_000);
    document.addEventListener('visibilitychange', check);
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', check); };
  }, [user, settings, habits, logs, showToast]);
  return null;
}
