import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Habit, HabitLog, HabitCategory, HabitTrackingType, HabitPreferredTime } from '../types';
import { INITIAL_HABITS, generateSeedLogs } from '../lib/seedData';
import { formatDateToLocal, isHabitScheduledForDate, isLogCompleted } from '../lib/habitUtils';

import { soundManager } from '../lib/soundUtils';

import { useAuth } from './AuthContext';
import { useWorkspaceValue } from '../lib/workspace';

const emptyHabits: Habit[] = [];
const emptyLogs: HabitLog[] = [];
const sampleLogs = generateSeedLogs();

interface HabitContextType {
  habits: Habit[];
  logs: HabitLog[];
  createHabit: (habitData: Omit<Habit, 'id' | 'userId' | 'createdAt' | 'updatedAt' | 'status'>) => Habit;
  updateHabit: (id: string, updates: Partial<Habit>) => void;
  archiveHabit: (id: string) => void;
  restoreHabit: (id: string) => void;
  deleteHabit: (id: string) => void;
  reorderHabits: (habits: Habit[]) => void;
  checkInHabit: (habitId: string, dateStr?: string, value?: number, note?: string) => void;
  undoCheckIn: (habitId: string, dateStr?: string) => void;
  updateHabitLog: (habitId: string, dateStr: string, updates: Partial<HabitLog>) => void;
  getHabitLog: (habitId: string, dateStr?: string) => HabitLog | undefined;
  triggerCelebration: (isAllDone?: boolean) => void;
  getTodayHabits: () => {
    morning: Habit[];
    afternoon: Habit[];
    evening: Habit[];
    anytime: Habit[];
    totalScheduled: number;
    completedCount: number;
  };
  getHabitHistory: (habitId: string) => HabitLog[];
}

const HabitContext = createContext<HabitContextType | undefined>(undefined);

export const HabitProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, workspace } = useAuth();
  const [habits, setHabits] = useWorkspaceValue<Habit[]>('habits', user?.isGuest ? INITIAL_HABITS : emptyHabits);
  const [logs, setLogs] = useWorkspaceValue<HabitLog[]>('logs', user?.isGuest ? sampleLogs : emptyLogs);

  const createHabit = (habitData: Omit<Habit, 'id' | 'userId' | 'createdAt' | 'updatedAt' | 'status'>): Habit => {
    const now = new Date().toISOString();
    const newHabit: Habit = {
      ...habitData,
      id: 'habit-' + Math.random().toString(36).substring(2, 9),
      userId: user?.id ?? '',
      status: 'active',
      createdAt: now,
      updatedAt: now,
    };

    setHabits((prev) => [newHabit, ...prev]);
    return newHabit;
  };

  const updateHabit = (id: string, updates: Partial<Habit>) => {
    setHabits((prev) =>
      prev.map((h) =>
        h.id === id ? { ...h, ...updates, updatedAt: new Date().toISOString() } : h
      )
    );
  };

  const archiveHabit = (id: string) => {
    setHabits((prev) =>
      prev.map((h) =>
        h.id === id ? { ...h, status: 'archived', updatedAt: new Date().toISOString() } : h
      )
    );
  };

  const restoreHabit = (id: string) => {
    setHabits((prev) =>
      prev.map((h) =>
        h.id === id ? { ...h, status: 'active', updatedAt: new Date().toISOString() } : h
      )
    );
  };

  const deleteHabit = (id: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
    setLogs((prev) => prev.filter((l) => l.habitId !== id));
  };

  const reorderHabits = (newHabits: Habit[]) => {
    setHabits(newHabits);
  };

  const triggerCelebration = useCallback((isAllDone?: boolean) => {
    try {
      if (isAllDone) soundManager.playAllDoneFanfare();
      else soundManager.playCheckin();
    } catch { /* Audio can be unavailable in embedded browsers. */ }
  }, []);

  const checkInHabit = (
    habitId: string,
    dateStr: string = formatDateToLocal(new Date()),
    value?: number,
    note?: string
  ) => {
    const habit = habits.find((h) => h.id === habitId);
    if (!habit) return;

    const currentLogs = workspace.get('logs', logs);
    const existingIndex = currentLogs.findIndex((l) => l.habitId === habitId && l.localDate === dateStr);
    const targetVal = habit.targetValue;
    const recordedVal = value !== undefined ? value : targetVal;
    const isComplete = recordedVal >= targetVal;

    const now = new Date().toISOString();

    if (existingIndex >= 0) {
      // Toggle or update existing
      const currentLog = currentLogs[existingIndex];
      const isCurrentlyDone = isLogCompleted(habit, currentLog);

      if (value === undefined && isCurrentlyDone) {
        // Toggle off if clicked when already complete and no explicit value given
        setLogs((prev) => prev.filter((_, idx) => idx !== existingIndex));
        return;
      }

      const updatedLog: HabitLog = {
        ...currentLog,
        streakFreeze: undefined,
        completionStatus: isComplete ? 'completed' : 'partial',
        recordedValue: recordedVal,
        note: note !== undefined ? note : currentLog.note,
        completedAt: isComplete ? currentLog.completedAt || now : undefined,
        updatedAt: now,
      };

      setLogs((prev) => {
        const next = [...prev];
        next[existingIndex] = updatedLog;
        return next;
      });

      if (isComplete && !isCurrentlyDone) {
        triggerCelebration();
      }
    } else {
      // Create new log
      const newLog: HabitLog = {
        id: `log-${habitId}-${dateStr}`,
        userId: user?.id ?? '',
        habitId,
        localDate: dateStr,
        completionStatus: isComplete ? 'completed' : 'partial',
        recordedValue: recordedVal,
        note,
        completedAt: isComplete ? now : undefined,
        createdAt: now,
        updatedAt: now,
      };

      setLogs((prev) => [newLog, ...prev]);

      if (isComplete) {
        triggerCelebration();
      }
    }
  };

  const undoCheckIn = (habitId: string, dateStr: string = formatDateToLocal(new Date())) => {
    setLogs((prev) => prev.filter((l) => !(l.habitId === habitId && l.localDate === dateStr)));
  };

  const updateHabitLog = (habitId: string, dateStr: string, updates: Partial<HabitLog>) => {
    const currentLogs = workspace.get('logs', logs);
    const existingIndex = currentLogs.findIndex((l) => l.habitId === habitId && l.localDate === dateStr);
    const now = new Date().toISOString();

    if (existingIndex >= 0) {
      setLogs((prev) => {
        const next = [...prev];
        next[existingIndex] = { ...next[existingIndex], ...updates, updatedAt: now };
        return next;
      });
    } else {
      const newLog: HabitLog = {
        id: `log-${habitId}-${dateStr}`,
        userId: user?.id ?? '',
        habitId,
        localDate: dateStr,
        completionStatus: updates.completionStatus || 'partial',
        recordedValue: updates.recordedValue ?? 0,
        note: updates.note,
        createdAt: now,
        updatedAt: now,
        ...updates,
      };
      setLogs((prev) => [newLog, ...prev]);
    }
  };

  const getHabitLog = (habitId: string, dateStr: string = formatDateToLocal(new Date())) => {
    return logs.find((l) => l.habitId === habitId && l.localDate === dateStr);
  };

  const getTodayHabits = useCallback(() => {
    const today = new Date();
    const todayStr = formatDateToLocal(today);
    const activeHabits = habits.filter((h) => h.status !== 'archived');
    
    // Filter habits scheduled for today
    const scheduledHabits = activeHabits.filter((h) => isHabitScheduledForDate(h, today));

    let completedCount = 0;
    scheduledHabits.forEach((h) => {
      const log = logs.find((l) => l.habitId === h.id && l.localDate === todayStr);
      if (isLogCompleted(h, log)) {
        completedCount++;
      }
    });

    const morning = scheduledHabits.filter((h) => h.preferredTime === 'morning');
    const afternoon = scheduledHabits.filter((h) => h.preferredTime === 'afternoon');
    const evening = scheduledHabits.filter((h) => h.preferredTime === 'evening');
    const anytime = scheduledHabits.filter((h) => h.preferredTime === 'anytime');

    return {
      morning,
      afternoon,
      evening,
      anytime,
      totalScheduled: scheduledHabits.length,
      completedCount,
    };
  }, [habits, logs]);

  const getHabitHistory = (habitId: string) => {
    return logs.filter((l) => l.habitId === habitId).sort((a, b) => b.localDate.localeCompare(a.localDate));
  };

  return (
    <HabitContext.Provider
      value={{
        habits,
        logs,
        createHabit,
        updateHabit,
        archiveHabit,
        restoreHabit,
        deleteHabit,
        reorderHabits,
        checkInHabit,
        undoCheckIn,
        updateHabitLog,
        getHabitLog,
        triggerCelebration,
        getTodayHabits,
        getHabitHistory,
      }}
    >
      {children}
    </HabitContext.Provider>
  );
};

export const useHabits = () => {
  const context = useContext(HabitContext);
  if (!context) {
    throw new Error('useHabits must be used within a HabitProvider');
  }
  return context;
};
