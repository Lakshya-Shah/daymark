import { describe, it, expect } from 'vitest';
import { 
  isHabitScheduledForDate, 
  calculateHabitStreak, 
  calculateCompletionRate,
  isLogCompleted,
  formatDateToLocal
} from './habitUtils';
import { Habit, HabitLog } from '../types';

describe('Habit Scheduling & Completion Calculations', () => {
  const baseHabit: Habit = {
    id: 'habit-1',
    userId: 'user-1',
    title: 'Morning Reading',
    category: 'reading',
    icon: 'book',
    color: '#315C45',
    trackingType: 'binary',
    targetValue: 1,
    scheduleConfig: {
      type: 'daily',
      daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    },
    preferredTime: 'morning',
    startDate: '2026-10-01',
    status: 'active',
    createdAt: '2026-10-01T08:00:00Z',
    updatedAt: '2026-10-01T08:00:00Z',
  };

  it('determines if daily habit is scheduled on a valid date', () => {
    expect(isHabitScheduledForDate(baseHabit, '2026-10-15')).toBe(true);
  });

  it('does not count days prior to habit start date as scheduled', () => {
    expect(isHabitScheduledForDate(baseHabit, '2026-09-30')).toBe(false);
  });

  it('respects custom schedule days (e.g. Mon, Wed, Fri only)', () => {
    const mwfHabit: Habit = {
      ...baseHabit,
      id: 'habit-mwf',
      scheduleConfig: {
        type: 'custom',
        daysOfWeek: [1, 3, 5], // Mon, Wed, Fri
      },
    };
    // 2026-10-19 is a Monday (1)
    expect(isHabitScheduledForDate(mwfHabit, '2026-10-19')).toBe(true);
    // 2026-10-20 is a Tuesday (2)
    expect(isHabitScheduledForDate(mwfHabit, '2026-10-20')).toBe(false);
    // 2026-10-21 is a Wednesday (3)
    expect(isHabitScheduledForDate(mwfHabit, '2026-10-21')).toBe(true);
  });

  it('correctly validates quantity and duration targets', () => {
    const quantityHabit: Habit = {
      ...baseHabit,
      trackingType: 'quantity',
      targetValue: 20, // 20 pages
      targetUnit: 'pages',
    };

    const partialLog: HabitLog = {
      id: 'log-1',
      userId: 'user-1',
      habitId: quantityHabit.id,
      localDate: '2026-10-15',
      completionStatus: 'partial',
      recordedValue: 10,
      createdAt: '2026-10-15T09:00:00Z',
      updatedAt: '2026-10-15T09:00:00Z',
    };

    const fullLog: HabitLog = {
      id: 'log-2',
      userId: 'user-1',
      habitId: quantityHabit.id,
      localDate: '2026-10-16',
      completionStatus: 'completed',
      recordedValue: 25,
      createdAt: '2026-10-16T09:00:00Z',
      updatedAt: '2026-10-16T09:00:00Z',
    };

    expect(isLogCompleted(quantityHabit, partialLog)).toBe(false);
    expect(isLogCompleted(quantityHabit, fullLog)).toBe(true);
  });

  it('calculates streaks correctly for daily habits', () => {
    const logs: HabitLog[] = [
      {
        id: 'l1',
        userId: 'user-1',
        habitId: baseHabit.id,
        localDate: '2026-10-20',
        completionStatus: 'completed',
        recordedValue: 1,
        createdAt: '2026-10-20T10:00:00Z',
        updatedAt: '2026-10-20T10:00:00Z',
      },
      {
        id: 'l2',
        userId: 'user-1',
        habitId: baseHabit.id,
        localDate: '2026-10-21',
        completionStatus: 'completed',
        recordedValue: 1,
        createdAt: '2026-10-21T10:00:00Z',
        updatedAt: '2026-10-21T10:00:00Z',
      },
      {
        id: 'l3',
        userId: 'user-1',
        habitId: baseHabit.id,
        localDate: '2026-10-22',
        completionStatus: 'completed',
        recordedValue: 1,
        createdAt: '2026-10-22T10:00:00Z',
        updatedAt: '2026-10-22T10:00:00Z',
      },
    ];

    // Reference date 2026-10-22
    const streakResult = calculateHabitStreak(baseHabit, logs, new Date('2026-10-22T12:00:00Z'));
    expect(streakResult.currentStreak).toBe(3);
  });

  it('does NOT break streak on non-scheduled days for custom schedules', () => {
    // Custom schedule: Mon (1) and Wed (3)
    const customHabit: Habit = {
      ...baseHabit,
      id: 'custom-mw',
      scheduleConfig: {
        type: 'custom',
        daysOfWeek: [1, 3],
      },
    };

    const logs: HabitLog[] = [
      // Mon 2026-10-19
      {
        id: 'cl1',
        userId: 'user-1',
        habitId: 'custom-mw',
        localDate: '2026-10-19',
        completionStatus: 'completed',
        recordedValue: 1,
        createdAt: '2026-10-19T10:00:00Z',
        updatedAt: '2026-10-19T10:00:00Z',
      },
      // Wed 2026-10-21 (Tuesday 10-20 was rest day!)
      {
        id: 'cl2',
        userId: 'user-1',
        habitId: 'custom-mw',
        localDate: '2026-10-21',
        completionStatus: 'completed',
        recordedValue: 1,
        createdAt: '2026-10-21T10:00:00Z',
        updatedAt: '2026-10-21T10:00:00Z',
      },
    ];

    // On Wed 2026-10-21, streak should be 2, because Tuesday was not scheduled!
    const streakResult = calculateHabitStreak(customHabit, logs, new Date('2026-10-21T12:00:00Z'));
    expect(streakResult.currentStreak).toBe(2);
  });

  it('accurately calculates completion rate without dividing by zero on empty sets', () => {
    const emptyRate = calculateCompletionRate([baseHabit], [], new Date('2026-09-01'), new Date('2026-09-10'));
    // Since start date is 2026-10-01, 0 scheduled occurrences exist in Sep
    expect(emptyRate.scheduledCount).toBe(0);
    expect(emptyRate.rate).toBe(0);
  });

  const log = (habit: Habit, date: string, streakFreeze = false): HabitLog => ({
    id: date, habitId: habit.id, userId: habit.userId, localDate: date,
    completionStatus: streakFreeze ? 'skipped' : 'completed', recordedValue: streakFreeze ? 0 : 1,
    streakFreeze, createdAt: date, updatedAt: date,
  });

  it('preserves the streak across a frozen day without counting it as a completion', () => {
    const freeze = log(baseHabit, '2026-10-02', true);
    const logs = [log(baseHabit, '2026-10-01'), freeze, log(baseHabit, '2026-10-03')];
    expect(isLogCompleted(baseHabit, freeze)).toBe(false);
    expect(calculateHabitStreak(baseHabit, logs, '2026-10-03')).toMatchObject({ currentStreak: 2, bestStreak: 2 });
  });

  it('keeps past best weekly streaks after a missed week and uses the weekly quota in analytics', () => {
    const habit = { ...baseHabit, scheduleConfig: { type: 'weekly' as const, targetDaysPerWeek: 2, daysOfWeek: [] } };
    const logs = ['2026-10-01', '2026-10-02', '2026-10-05', '2026-10-07', '2026-10-19'].map((date) => log(habit, date));
    expect(calculateHabitStreak(habit, logs, '2026-10-20')).toMatchObject({ currentStreak: 0, bestStreak: 2, streakType: 'weeks' });
    expect(calculateCompletionRate([habit], logs, new Date(2026, 9, 5), new Date(2026, 9, 11))).toMatchObject({ completedCount: 2, scheduledCount: 2, rate: 100 });
  });

  it('honors the current target after a quantity habit is edited', () => {
    const habit = { ...baseHabit, trackingType: 'quantity' as const, targetValue: 2 };
    expect(isLogCompleted(habit, log(habit, '2026-10-10'))).toBe(false);
  });
});
