import { Habit, HabitLog, HabitScheduleConfig } from '../types';
import { 
  parseISO, 
  format, 
  getDay, 
  subDays, 
  isBefore, 
  isAfter, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameDay,
  subWeeks,
  isValid
} from 'date-fns';

export function formatDateToLocal(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function parseLocalDate(dateStr: string): Date {
  // Treat YYYY-MM-DD as local date by appending midday time or parsing components
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    return new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10), 12, 0, 0);
  }
  return parseISO(dateStr);
}

/**
 * Determines whether a habit is scheduled for a specific date.
 */
export function isHabitScheduledForDate(habit: Habit, dateInput: Date | string): boolean {
  const date = typeof dateInput === 'string' ? parseLocalDate(dateInput) : dateInput;
  const dateStr = formatDateToLocal(date);
  
  // Date must not precede habit start date
  if (habit.startDate && dateStr < habit.startDate) {
    return false;
  }

  // Date must not exceed habit end date if present
  if (habit.endDate && dateStr > habit.endDate) {
    return false;
  }

  const { type, daysOfWeek, targetDaysPerWeek } = habit.scheduleConfig;

  if (type === 'daily') {
    return true;
  }

  if (type === 'custom') {
    const dayOfWeek = getDay(date); // 0 = Sun, 1 = Mon, ..., 6 = Sat
    return Array.isArray(daysOfWeek) && daysOfWeek.includes(dayOfWeek);
  }

  if (type === 'weekly') {
    // If specific days are assigned for weekly target, check those
    if (daysOfWeek && daysOfWeek.length > 0) {
      const dayOfWeek = getDay(date);
      return daysOfWeek.includes(dayOfWeek);
    }
    // Otherwise all days are potential opportunities up to target
    return true;
  }

  return true;
}

/**
 * Finds the log entry for a specific habit on a given date.
 */
export function getHabitLogForDate(habitId: string, dateStr: string, logs: HabitLog[]): HabitLog | undefined {
  return logs.find(log => log.habitId === habitId && log.localDate === dateStr);
}

/**
 * Checks if a habit log counts as completed.
 */
export function isLogCompleted(habit: Habit, log?: HabitLog): boolean {
  if (!log || log.streakFreeze || log.completionStatus === 'skipped') return false;
  if (habit.trackingType === 'binary') {
    return log.completionStatus === 'completed' || log.recordedValue >= 1;
  }
  // For quantity or duration, recordedValue must meet or exceed targetValue
  return log.recordedValue >= habit.targetValue;
}

/**
 * Calculates streak count for a habit up to referenceDate.
 * Respects custom schedule days so non-scheduled days do not break a streak.
 */
export function calculateHabitStreak(
  habit: Habit,
  logs: HabitLog[],
  referenceDateInput: Date | string = new Date(),
  weekStartsOn: 0 | 1 = 1,
): { currentStreak: number; bestStreak: number; streakType: 'days' | 'weeks' } {
  const referenceDate = typeof referenceDateInput === 'string' 
    ? parseLocalDate(referenceDateInput) 
    : referenceDateInput;

  const todayStr = formatDateToLocal(referenceDate);

  // If weekly schedule type with targetDaysPerWeek, calculate weekly streak
  if (habit.scheduleConfig.type === 'weekly' && (habit.scheduleConfig.targetDaysPerWeek || 0) > 0) {
    return calculateWeeklyTargetStreak(habit, logs, referenceDate, weekStartsOn);
  }

  // Daily or Custom schedule: count consecutive scheduled days completed
  let currentStreak = 0;
  let bestStreak = 0;
  let runningStreak = 0;

  // We scan the past 365 days
  const checkDate = new Date(referenceDate);
  
  // If today is scheduled and completed, start with 1.
  // If today is scheduled but not completed yet, check if yesterday was completed — don't break streak yet today.
  const todayScheduled = isHabitScheduledForDate(habit, todayStr);
  const todayLog = getHabitLogForDate(habit.id, todayStr, logs);
  const todayDone = isLogCompleted(habit, todayLog);

  let searchDate = todayDone || !todayScheduled 
    ? subDays(checkDate, todayDone ? 0 : 1) 
    : subDays(checkDate, 1);

  // If today was done, streak includes today
  if (todayDone && todayScheduled) {
    currentStreak = 1;
    runningStreak = 1;
    searchDate = subDays(checkDate, 1);
  }

  let streakActive = true;
  const maxDays = Math.max(365, Math.ceil((checkDate.getTime() - parseLocalDate(habit.startDate).getTime()) / 86_400_000) + 2 || 365);
  const startDateStr = habit.startDate;

  for (let i = 0; i < maxDays; i++) {
    const curDateStr = formatDateToLocal(searchDate);
    
    // Stop if before habit started
    if (startDateStr && curDateStr < startDateStr) {
      break;
    }

    const scheduled = isHabitScheduledForDate(habit, searchDate);
    if (scheduled) {
      const log = getHabitLogForDate(habit.id, curDateStr, logs);
      const done = isLogCompleted(habit, log);

      if (done) {
        if (streakActive) {
          currentStreak++;
        }
        runningStreak++;
        if (runningStreak > bestStreak) {
          bestStreak = runningStreak;
        }
      } else if (!log?.streakFreeze) {
        streakActive = false;
        runningStreak = 0;
      }
    }
    // If not scheduled, it's a rest day! We don't break the streak or increment it.

    searchDate = subDays(searchDate, 1);
  }

  bestStreak = Math.max(bestStreak, currentStreak);

  return {
    currentStreak,
    bestStreak,
    streakType: 'days',
  };
}

/**
 * Calculates weekly target streak (e.g. completed 3+ days every week).
 */
function calculateWeeklyTargetStreak(
  habit: Habit,
  logs: HabitLog[],
  referenceDate: Date,
  weekStartsOn: 0 | 1
): { currentStreak: number; bestStreak: number; streakType: 'weeks' } {
  const target = habit.scheduleConfig.targetDaysPerWeek || 1;
  const firstWeek = startOfWeek(parseLocalDate(habit.startDate), { weekStartsOn });
  const currentWeek = startOfWeek(referenceDate, { weekStartsOn });
  const weekly = new Map<string, Set<string>>();
  for (const log of logs) {
    if (log.habitId !== habit.id || log.localDate > formatDateToLocal(referenceDate) ||
      !isHabitScheduledForDate(habit, log.localDate) || !isLogCompleted(habit, log)) continue;
    const key = formatDateToLocal(startOfWeek(parseLocalDate(log.localDate), { weekStartsOn }));
    if (!weekly.has(key)) weekly.set(key, new Set());
    weekly.get(key)!.add(log.localDate);
  }
  let currentStreak = 0;
  let bestStreak = 0;
  let run = 0;
  for (let week = firstWeek; week <= currentWeek; week = subWeeks(week, -1)) {
    const count = weekly.get(formatDateToLocal(week))?.size || 0;
    if (count >= target) run++;
    else if (week < currentWeek) run = 0;
    bestStreak = Math.max(bestStreak, run);
    currentStreak = run;
  }
  return { currentStreak, bestStreak, streakType: 'weeks' };
}

/**
 * Calculates completion rate across scheduled habit occurrences.
 */
export function calculateCompletionRate(
  habits: Habit[],
  logs: HabitLog[],
  startDate: Date,
  endDate: Date,
  weekStartsOn: 0 | 1 = 1,
): { rate: number; completedCount: number; scheduledCount: number } {
  const days = eachDayOfInterval({ start: startDate, end: endDate });
  let scheduledCount = 0;
  let completedCount = 0;

  habits.forEach(habit => {
    if (habit.status === 'archived') return;

    const weeklyDays = new Map<string, { scheduled: number; completed: number }>();
    days.forEach(day => {
      if (isHabitScheduledForDate(habit, day)) {
        const dateStr = formatDateToLocal(day);
        const log = getHabitLogForDate(habit.id, dateStr, logs);
        const complete = isLogCompleted(habit, log);
        if (habit.scheduleConfig.type === 'weekly') {
          const key = formatDateToLocal(startOfWeek(day, { weekStartsOn }));
          const week = weeklyDays.get(key) ?? { scheduled: 0, completed: 0 };
          week.scheduled++;
          if (complete) week.completed++;
          weeklyDays.set(key, week);
        } else {
          scheduledCount++;
          if (complete) completedCount++;
        }
      }
    });
    for (const week of weeklyDays.values()) {
      const target = Math.min(habit.scheduleConfig.targetDaysPerWeek || 1, week.scheduled);
      scheduledCount += target;
      completedCount += Math.min(target, week.completed);
    }
  });

  const rate = scheduledCount > 0 ? Math.round((completedCount / scheduledCount) * 100) : 0;
  return { rate, completedCount, scheduledCount };
}

/**
 * Calculates 7-day consistency data for charts & weekly strip.
 */
export function calculateWeeklyConsistency(
  habits: Habit[],
  logs: HabitLog[],
  weekStartDate: Date
): Array<{
  dateStr: string;
  dayName: string;
  dayNumber: number;
  completed: number;
  scheduled: number;
  percentage: number;
  isToday: boolean;
}> {
  const todayStr = formatDateToLocal(new Date());
  const activeHabits = habits.filter(h => h.status !== 'archived');
  const days = eachDayOfInterval({
    start: weekStartDate,
    end: endOfWeek(weekStartDate, { weekStartsOn: 1 })
  });

  return days.map(day => {
    const dateStr = formatDateToLocal(day);
    let scheduled = 0;
    let completed = 0;

    activeHabits.forEach(habit => {
      if (isHabitScheduledForDate(habit, day)) {
        scheduled++;
        const log = getHabitLogForDate(habit.id, dateStr, logs);
        if (isLogCompleted(habit, log)) {
          completed++;
        }
      }
    });

    const percentage = scheduled > 0 ? Math.round((completed / scheduled) * 100) : 0;

    return {
      dateStr,
      dayName: format(day, 'EEE'),
      dayNumber: day.getDate(),
      completed,
      scheduled,
      percentage,
      isToday: dateStr === todayStr,
    };
  });
}

/**
 * Generates honest, calculated natural-language insights based on real user records.
 */
export function generateNaturalLanguageInsights(
  habits: Habit[],
  logs: HabitLog[]
): Array<{ id: string; title: string; description: string; type: 'success' | 'encouragement' | 'neutral' }> {
  const activeHabits = habits.filter(h => h.status !== 'archived');
  if (activeHabits.length === 0) {
    return [{
      id: 'no-habits',
      title: 'Begin with one small step',
      description: 'Create your first habit to start gathering personal consistency insights.',
      type: 'neutral'
    }];
  }

  const now = new Date();
  const currentWeekStart = startOfWeek(now, { weekStartsOn: 1 });
  const prevWeekStart = subWeeks(currentWeekStart, 1);
  const prevWeekEnd = subDays(currentWeekStart, 1);

  const currentStats = calculateCompletionRate(activeHabits, logs, currentWeekStart, now);
  const prevStats = calculateCompletionRate(activeHabits, logs, prevWeekStart, prevWeekEnd);

  const insights: Array<{ id: string; title: string; description: string; type: 'success' | 'encouragement' | 'neutral' }> = [];

  // Insight 1: Compare this week to last week
  if (prevStats.scheduledCount > 0 && currentStats.scheduledCount > 0) {
    const diff = currentStats.rate - prevStats.rate;
    if (diff > 5) {
      insights.push({
        id: 'trend-up',
        title: 'Weekly consistency is up',
        description: `Your completion rate increased by ${diff}% compared to this time last week.`,
        type: 'success'
      });
    } else if (diff < -10) {
      insights.push({
        id: 'trend-gentle',
        title: 'Room to reset',
        description: `You completed ${currentStats.completedCount} of ${currentStats.scheduledCount} scheduled habits this week. Remember that consistency builds through small daily recommitments.`,
        type: 'encouragement'
      });
    } else {
      insights.push({
        id: 'trend-steady',
        title: 'Steady weekly rhythm',
        description: `You are tracking at ${currentStats.rate}% completion across scheduled habits this week.`,
        type: 'neutral'
      });
    }
  } else if (currentStats.scheduledCount > 0) {
    insights.push({
      id: 'current-status',
      title: 'Current week momentum',
      description: `You have completed ${currentStats.completedCount} of ${currentStats.scheduledCount} scheduled check-ins so far this week (${currentStats.rate}%).`,
      type: currentStats.rate >= 70 ? 'success' : 'neutral'
    });
  }

  // Insight 2: Best performing habit
  const habitPerformances = activeHabits.map(habit => {
    const { currentStreak, bestStreak } = calculateHabitStreak(habit, logs, now);
    const { rate, completedCount, scheduledCount } = calculateCompletionRate([habit], logs, subDays(now, 14), now);
    return { habit, currentStreak, bestStreak, rate, completedCount, scheduledCount };
  }).filter(h => h.scheduledCount > 0);

  if (habitPerformances.length > 0) {
    habitPerformances.sort((a, b) => b.rate - a.rate);
    const top = habitPerformances[0];
    if (top.rate >= 70) {
      insights.push({
        id: 'top-habit',
        title: `Anchor habit: ${top.habit.title}`,
        description: `Completed ${top.completedCount} of ${top.scheduledCount} scheduled sessions in the last 14 days (${top.rate}%).`,
        type: 'success'
      });
    }

    // Insight 3: Habit that may need an adjustment
    const struggling = habitPerformances.filter(h => h.scheduledCount >= 4 && h.rate < 40);
    if (struggling.length > 0) {
      const candidate = struggling[struggling.length - 1];
      insights.push({
        id: 'adjust-schedule',
        title: `Consider adjusting "${candidate.habit.title}"`,
        description: `Completed on ${candidate.completedCount} of ${candidate.scheduledCount} scheduled days recently. Reducing frequency or lowering the initial threshold often makes consistency easier.`,
        type: 'encouragement'
      });
    }
  }

  // Time-of-day pattern insight if habits exist across times
  const morningHabits = activeHabits.filter(h => h.preferredTime === 'morning');
  const eveningHabits = activeHabits.filter(h => h.preferredTime === 'evening');

  if (morningHabits.length > 0 && eveningHabits.length > 0) {
    const mStats = calculateCompletionRate(morningHabits, logs, subDays(now, 14), now);
    const eStats = calculateCompletionRate(eveningHabits, logs, subDays(now, 14), now);

    if (mStats.scheduledCount >= 5 && eStats.scheduledCount >= 5) {
      if (mStats.rate - eStats.rate >= 20) {
        insights.push({
          id: 'time-of-day',
          title: 'Morning routines are strongest',
          description: `Morning habits show an ${mStats.rate}% completion rate versus ${eStats.rate}% in the evening. Scheduling key priorities earlier in the day is working well.`,
          type: 'neutral'
        });
      } else if (eStats.rate - mStats.rate >= 20) {
        insights.push({
          id: 'time-of-day',
          title: 'Evening routines are strongest',
          description: `Evening habits show an ${eStats.rate}% completion rate versus ${mStats.rate}% in the morning.`,
          type: 'neutral'
        });
      }
    }
  }

  return insights;
}
