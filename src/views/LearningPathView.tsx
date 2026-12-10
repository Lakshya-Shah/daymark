import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLibrary } from '../context/LibraryContext';
import { useHabits } from '../context/HabitContext';
import { useToast } from '../context/ToastContext';
import { formatDateToLocal } from '../lib/habitUtils';
import { 
  ArrowLeft, 
  Sparkles, 
  CheckCircle2, 
  Circle, 
  Clock, 
  BookOpen, 
  Layers, 
  Plus, 
  ArrowRight,
  Target
} from 'lucide-react';

export const LearningPathView: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { learningPaths, isLessonCompleted, toggleLessonCompletion, enrolledPathIds, enrollInPath } = useLibrary();
  const { createHabit } = useHabits();
  const { showToast } = useToast();

  const path = learningPaths.find((p) => p.slug === slug) || learningPaths[0];

  if (!path) {
    return (
      <div className="max-w-2xl mx-auto py-20 px-4 text-center space-y-4">
        <h2 className="text-xl font-serif font-bold text-ink dark:text-ink-dark">Path Not Found</h2>
        <button
          type="button"
          onClick={() => navigate('/library')}
          className="px-4 py-2 bg-forest text-white rounded-lg text-xs font-semibold"
        >
          Return to Library
        </button>
      </div>
    );
  }

  const isEnrolled = enrolledPathIds.includes(path.id);
  const completedCount = path.lessons.filter((l) => isLessonCompleted(l.id)).length;
  const progressPercent = Math.round((completedCount / path.lessons.length) * 100);

  const handleEnroll = () => {
    enrollInPath(path.id);
    showToast(`Enrolled in "${path.title}"!`);
  };

  const handleAddSuggestedHabit = (suggestion: any) => {
    const todayStr = formatDateToLocal(new Date());
    createHabit({
      title: suggestion.title,
      category: suggestion.category,
      icon: 'sparkles',
      color: '#315C45',
      trackingType: suggestion.trackingType,
      targetValue: suggestion.targetValue,
      targetUnit: suggestion.targetUnit,
      scheduleConfig: {
        type: 'daily',
        daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
      },
      preferredTime: suggestion.preferredTime,
      startDate: todayStr,
      implementationIntention: suggestion.implementationIntention,
    });
    showToast(`Added habit "${suggestion.title}" to your daily practice!`);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      {/* Back button */}
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-xs font-semibold text-stone-muted hover:text-ink transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

      {/* Path Header */}
      <div className="p-8 rounded-3xl bg-surface-light dark:bg-surface-dark border border-border-editorial dark:border-border-dark shadow-elevated space-y-6">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-muted">
            <span className="text-forest dark:text-forest-dark font-bold">{path.category}</span>
            <span>·</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              <span>{path.estimatedTime}</span>
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-serif text-ink dark:text-ink-dark leading-tight">
            {path.title}
          </h1>

          <p className="text-sm sm:text-base text-stone-muted leading-relaxed max-w-2xl">
            {path.outcome}
          </p>
        </div>

        {/* Progress & Enrollment Action */}
        <div className="pt-4 border-t border-border-editorial/60 dark:border-border-dark/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5 flex-1 max-w-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-ink dark:text-ink-dark">
              <span>Path Progress</span>
              <span>{completedCount} of {path.lessons.length} lessons ({progressPercent}%)</span>
            </div>
            <div className="w-full bg-black/5 dark:bg-white/10 h-2 rounded-full overflow-hidden">
              <div
                className="bg-forest dark:bg-forest-dark h-full rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {!isEnrolled ? (
            <button
              type="button"
              onClick={handleEnroll}
              className="px-6 py-2.5 rounded-xl bg-forest hover:bg-forest-hover text-white text-xs font-bold shadow-xs transition-colors self-start sm:self-center"
            >
              Enroll in Learning Path
            </button>
          ) : progressPercent === 100 ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-forest dark:text-forest-dark bg-sage/60 dark:bg-sage-dark px-3 py-1.5 rounded-lg">
              <CheckCircle2 className="w-4 h-4" />
              <span>Path Completed</span>
            </span>
          ) : (
            <span className="text-xs font-semibold text-stone-muted">
              In progress · One step at a time
            </span>
          )}
        </div>
      </div>

      {/* Sequential Lessons List */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold font-serif text-ink dark:text-ink-dark">
          Curated Steps & Practical Exercises
        </h2>

        <div className="space-y-4">
          {path.lessons.map((lesson, idx) => {
            const completed = isLessonCompleted(lesson.id);
            return (
              <div
                key={lesson.id}
                className={`p-6 rounded-2xl border transition-all ${
                  completed
                    ? 'bg-sage/15 dark:bg-sage-dark/15 border-forest/30'
                    : 'bg-surface-light dark:bg-surface-dark border-border-editorial dark:border-border-dark shadow-subtle'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleLessonCompletion(lesson.id)}
                        className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                          completed
                            ? 'bg-forest text-white'
                            : 'border-2 border-stone-muted/40 hover:border-forest'
                        }`}
                        title={completed ? 'Mark incomplete' : 'Mark completed'}
                      >
                        {completed && <CheckCircle2 className="w-4 h-4" />}
                      </button>

                      <span className="text-xs font-semibold text-stone-muted uppercase tracking-wider">
                        Lesson {idx + 1} · {lesson.estimatedMinutes} mins
                      </span>
                    </div>

                    <h3 className="text-base font-bold font-serif text-ink dark:text-ink-dark pl-8">
                      {lesson.title}
                    </h3>

                    <p className="text-xs leading-relaxed text-stone-muted dark:text-stone-dark pl-8">
                      {lesson.summary}
                    </p>

                    {/* Action Habit Suggestion (Section 14 requirement: Turn lesson into tracked habit) */}
                    {lesson.actionHabitSuggestion && (
                      <div className="ml-8 mt-3 p-3.5 rounded-xl bg-canvas-light dark:bg-canvas-dark border border-border-editorial dark:border-border-dark flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <div className="space-y-0.5">
                          <div className="font-semibold text-forest dark:text-forest-dark flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-terracotta" />
                            <span>Actionable Habit: {lesson.actionHabitSuggestion.title}</span>
                          </div>
                          <p className="text-[11px] text-stone-muted italic">
                            "{lesson.actionHabitSuggestion.implementationIntention}"
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAddSuggestedHabit(lesson.actionHabitSuggestion)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-forest text-white text-[11px] font-semibold shrink-0 hover:opacity-90 shadow-xs"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Add as Tracked Habit</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Final Reflection Section */}
      <div className="p-6 rounded-2xl bg-surface-light dark:bg-surface-dark border border-border-editorial dark:border-border-dark shadow-subtle space-y-3">
        <h3 className="text-base font-bold font-serif text-ink dark:text-ink-dark flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-terracotta" />
          <span>Final Milestone Reflection</span>
        </h3>
        <p className="text-xs text-stone-muted leading-relaxed">
          {path.finalReflectionPrompt}
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => navigate('/journal')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest dark:text-forest-dark hover:underline"
          >
            <span>Record response in Daymark Journal</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
