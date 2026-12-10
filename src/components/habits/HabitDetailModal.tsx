import React, { useEffect } from 'react';
import { Habit } from '../../types';
import { useHabits } from '../../context/HabitContext';
import { calculateHabitStreak, isHabitScheduledForDate, isLogCompleted, formatDateToLocal } from '../../lib/habitUtils';
import { HabitIcon } from '../common/HabitIcon';
import { X, Flame, Calendar, Sparkles, Check, Edit3, MessageSquare, Clock, Target, ArrowRight } from 'lucide-react';
import { subDays, format } from 'date-fns';

interface HabitDetailModalProps {
  habit: Habit | null;
  onClose: () => void;
  onEdit: (habit: Habit) => void;
}

export const HabitDetailModal: React.FC<HabitDetailModalProps> = ({ habit, onClose, onEdit }) => {
  const { logs, getHabitHistory } = useHabits();

  // Escape key listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!habit) return null;

  const streakInfo = calculateHabitStreak(habit, logs, new Date());
  const historyLogs = getHabitHistory(habit.id);

  // Generate 28-day history grid
  const pastDays = Array.from({ length: 28 }, (_, i) => {
    const d = subDays(new Date(), 27 - i);
    const dateStr = formatDateToLocal(d);
    const scheduled = isHabitScheduledForDate(habit, d);
    const log = logs.find((l) => l.habitId === habit.id && l.localDate === dateStr);
    const done = isLogCompleted(habit, log);
    return {
      date: d,
      dateStr,
      scheduled,
      log,
      done,
    };
  });

  const completedCount = pastDays.filter((d) => d.done).length;
  const scheduledCount = pastDays.filter((d) => d.scheduled).length;
  const completionRate = scheduledCount > 0 ? Math.round((completedCount / scheduledCount) * 100) : 0;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div 
        className="w-full max-w-lg bg-surface-light dark:bg-surface-dark border border-border-editorial dark:border-border-dark rounded-3xl shadow-elevated overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-border-editorial dark:border-border-dark">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-sage dark:bg-sage-dark flex items-center justify-center text-forest dark:text-forest-dark shrink-0 shadow-xs">
              <HabitIcon name={habit.icon} className="w-5 h-5" color={habit.color} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-ink dark:text-ink-dark font-serif">
                  {habit.title}
                </h2>
                <span className="text-[10px] text-stone-muted dark:text-stone-dark uppercase px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/5 font-bold">
                  {habit.category}
                </span>
              </div>
              <p className="text-xs text-stone-muted dark:text-stone-dark mt-0.5">
                Initiated {format(new Date(habit.startDate), 'MMM d, yyyy')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(habit);
              }}
              title="Edit Habit"
              className="p-2 text-stone-muted hover:text-ink dark:hover:text-ink-dark rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-stone-muted hover:text-ink dark:hover:text-ink-dark rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Consistency & Streaks Summary Card */}
          <div className="grid grid-cols-2 gap-3.5 p-5 rounded-2xl bg-canvas-light/60 dark:bg-canvas-dark/60 border border-border-editorial dark:border-border-dark">
            <div>
              <div className="text-[11px] font-bold text-stone-muted uppercase tracking-wider flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-terracotta" />
                <span>Current Streak</span>
              </div>
              <div className="flex items-baseline gap-1.5 text-2xl font-bold text-ink dark:text-ink-dark mt-1 font-serif">
                <span>{streakInfo.currentStreak}</span>
                <span className="text-xs font-semibold text-terracotta">{streakInfo.streakType}</span>
              </div>
              <div className="text-[11px] text-stone-muted mt-0.5">
                Best milestone: {streakInfo.bestStreak} {streakInfo.streakType}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-bold text-stone-muted uppercase tracking-wider flex items-center gap-1">
                <Target className="w-3.5 h-3.5 text-forest" />
                <span>28-Day Consistency</span>
              </div>
              <div className="flex items-baseline gap-1.5 text-2xl font-bold text-ink dark:text-ink-dark mt-1 font-serif">
                <span>{completionRate}%</span>
              </div>
              <div className="text-[11px] text-stone-muted mt-0.5 capitalize">
                {habit.preferredTime} · {habit.scheduleConfig.type}
              </div>
            </div>
          </div>

          {/* Implementation Intention */}
          {habit.implementationIntention && (
            <div className="p-4 rounded-2xl bg-sage/30 dark:bg-sage-dark/30 border border-forest/20 text-xs">
              <div className="font-bold text-forest dark:text-forest-dark flex items-center gap-1.5 mb-1 uppercase tracking-wider text-[10px]">
                <Sparkles className="w-3.5 h-3.5 text-terracotta" />
                <span>Anchoring Prompt</span>
              </div>
              <p className="text-ink dark:text-ink-dark font-serif italic text-sm">
                "{habit.implementationIntention}"
              </p>
            </div>
          )}

          {/* 28-day Mini Consistency Grid */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-ink dark:text-ink-dark">
              <span>Past 28 Days Rhythm</span>
              <span className="text-[11px] font-mono text-stone-muted">
                {completedCount} of {scheduledCount} finished
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1.5 p-3.5 rounded-2xl bg-surface-light dark:bg-surface-dark border border-border-editorial dark:border-border-dark">
              {pastDays.map(({ date, dateStr, scheduled, done }) => (
                <div
                  key={dateStr}
                  title={`${format(date, 'EEE, MMM d')}: ${
                    done ? 'Completed' : scheduled ? 'Scheduled (Not completed)' : 'Rest day (Unscheduled)'
                  }`}
                  className={`h-8 rounded-xl flex items-center justify-center text-[10px] font-bold transition-all ${
                    done
                      ? 'bg-forest dark:bg-forest-dark text-white shadow-xs'
                      : scheduled
                      ? 'bg-black/5 dark:bg-white/10 text-stone-muted border border-border-editorial/50'
                      : 'bg-transparent text-stone-muted/30'
                  }`}
                >
                  {format(date, 'd')}
                </div>
              ))}
            </div>

            <div className="flex items-center gap-4 text-[11px] text-stone-muted justify-center pt-1">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-forest dark:bg-forest-dark" />
                <span>Done</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-black/10 dark:bg-white/10" />
                <span>Missed</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs border border-border-editorial" />
                <span>Rest</span>
              </div>
            </div>
          </div>

          {/* History Logs with Notes */}
          <div className="space-y-2.5">
            <div className="text-xs font-bold text-ink dark:text-ink-dark uppercase tracking-wider">
              Recent Reflection Notes
            </div>
            <div className="space-y-2">
              {historyLogs.filter((l) => l.note).length === 0 ? (
                <div className="p-5 text-center text-xs text-stone-muted rounded-2xl bg-canvas-light/50 dark:bg-canvas-dark/50 border border-border-editorial dark:border-border-dark">
                  No reflection notes recorded yet. Add notes by clicking the speech bubble icon on today's check-in row.
                </div>
              ) : (
                historyLogs
                  .filter((l) => l.note)
                  .slice(0, 5)
                  .map((log) => (
                    <div
                      key={log.id}
                      className="p-3.5 rounded-2xl border border-border-editorial dark:border-border-dark bg-canvas-light/40 dark:bg-canvas-dark/40 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between text-stone-muted text-[11px]">
                        <span className="font-bold text-ink dark:text-ink-dark">
                          {format(new Date(log.localDate), 'EEEE, MMMM d')}
                        </span>
                        <span className="font-mono">{log.recordedValue} {habit.targetUnit || 'completed'}</span>
                      </div>
                      <p className="text-ink dark:text-ink-dark font-serif italic text-xs leading-relaxed">
                        "{log.note}"
                      </p>
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
