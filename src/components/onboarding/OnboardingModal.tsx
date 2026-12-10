import React, { useState } from 'react';
import { useHabits } from '../../context/HabitContext';
import { useAuth } from '../../context/AuthContext';
import { HabitCategory, HabitPreferredTime } from '../../types';
import { HabitIcon } from '../common/HabitIcon';
import { formatDateToLocal } from '../../lib/habitUtils';
import { Sparkles, Check, ArrowRight, ArrowLeft, Sun, Moon, Coffee, Heart, Target, BookOpen, Smile } from 'lucide-react';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const GOALS = [
  { id: 'reading', label: 'Learning & Reading', icon: BookOpen, desc: 'Read research, book summaries, and cultivate deep knowledge.' },
  { id: 'focus', label: 'Focus & Deep Work', icon: Target, desc: 'Block digital noise and master uninterrupted flow states.' },
  { id: 'mindfulness', label: 'Mindfulness & Rest', icon: Smile, desc: 'Ground attention with meditation, calm breathing, and journaling.' },
  { id: 'health', label: 'Health & Energy', icon: Heart, desc: 'Hydration, outdoor walks, restorative sleep, and physical vitality.' },
];

const STARTER_PRESETS = [
  {
    title: 'Morning Non-Fiction Reading',
    category: 'reading' as HabitCategory,
    icon: 'book',
    color: '#C8795A',
    trackingType: 'quantity' as const,
    targetValue: 15,
    targetUnit: 'pages',
    preferredTime: 'morning' as HabitPreferredTime,
    implementationIntention: 'After I pour my morning coffee, I will read 15 pages.',
  },
  {
    title: '25-Minute Deep Focus Sprint',
    category: 'focus' as HabitCategory,
    icon: 'target',
    color: '#315C45',
    trackingType: 'duration' as const,
    targetValue: 25,
    targetUnit: 'minutes',
    preferredTime: 'afternoon' as HabitPreferredTime,
    implementationIntention: 'After I sit down at my desk, I will complete a 25-minute sprint with phone on Do Not Disturb.',
  },
  {
    title: 'Daily Mindful Reflection',
    category: 'mindfulness' as HabitCategory,
    icon: 'sparkles',
    color: '#315C45',
    trackingType: 'binary' as const,
    targetValue: 1,
    preferredTime: 'evening' as HabitPreferredTime,
    implementationIntention: 'After I shut my laptop for the day, I will record one insight in Daymark journal.',
  },
  {
    title: 'Hydrate & Afternoon Walk',
    category: 'health' as HabitCategory,
    icon: 'footprints',
    color: '#74786F',
    trackingType: 'quantity' as const,
    targetValue: 8,
    targetUnit: 'glasses',
    preferredTime: 'afternoon' as HabitPreferredTime,
    implementationIntention: 'When my midday energy dips, I will drink a tall glass of water and walk outside for 10 minutes.',
  },
];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ isOpen, onClose }) => {
  const [step, setStep] = useState(1);
  const [selectedGoal, setSelectedGoal] = useState('reading');
  const [selectedHabitIndices, setSelectedHabitIndices] = useState<number[]>([0, 1]);
  const [timePreference, setTimePreference] = useState<'morning' | 'afternoon' | 'evening' | 'flexible'>('morning');

  const { createHabit } = useHabits();
  const { user } = useAuth();

  React.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleHabitPreset = (index: number) => {
    setSelectedHabitIndices((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const handleFinish = () => {
    const todayStr = formatDateToLocal(new Date());

    selectedHabitIndices.forEach((idx) => {
      const preset = STARTER_PRESETS[idx];
      createHabit({
        title: preset.title,
        category: preset.category,
        icon: preset.icon,
        color: preset.color,
        trackingType: preset.trackingType,
        targetValue: preset.targetValue,
        targetUnit: preset.targetUnit,
        scheduleConfig: {
          type: 'daily',
          daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
        },
        preferredTime: timePreference === 'flexible' ? preset.preferredTime : timePreference,
        startDate: todayStr,
        implementationIntention: preset.implementationIntention,
      });
    });

    onClose();
  };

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
        {/* Progress Strip */}
        <div className="h-1 bg-border-editorial dark:bg-border-dark">
          <div
            className="h-full bg-forest dark:bg-forest-dark transition-all duration-300"
            style={{ width: `${(step / 5) * 100}%` }}
          />
        </div>

        {/* Content Container */}
        <div className="p-6 sm:p-8">
          {/* Step 1: Growth Goal */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <span className="text-xs font-semibold text-stone-muted dark:text-stone-dark uppercase tracking-wider">
                  Step 1 of 5 · Focus
                </span>
                <h2 className="text-xl sm:text-2xl font-bold font-serif text-ink dark:text-ink-dark mt-1">
                  What would you like to build?
                </h2>
                <p className="text-xs sm:text-sm text-stone-muted dark:text-stone-dark mt-1">
                  Select your primary intention for the upcoming season.
                </p>
              </div>

              <div className="space-y-2.5">
                {GOALS.map((g) => {
                  const Icon = g.icon;
                  const isSelected = selectedGoal === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setSelectedGoal(g.id)}
                      className={`flex items-start gap-3.5 p-3.5 rounded-xl border w-full text-left transition-all ${
                        isSelected
                          ? 'border-forest dark:border-forest-dark bg-sage/30 dark:bg-sage-dark/30 ring-1 ring-forest/30'
                          : 'border-border-editorial dark:border-border-dark hover:border-border-editorial/90'
                      }`}
                    >
                      <div className={`p-2 rounded-lg shrink-0 ${isSelected ? 'bg-forest text-white' : 'bg-black/5 dark:bg-white/5 text-stone-muted'}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-ink dark:text-ink-dark">{g.label}</div>
                        <div className="text-xs text-stone-muted dark:text-stone-dark mt-0.5">{g.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 2: Starter Habits */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <span className="text-xs font-semibold text-stone-muted dark:text-stone-dark uppercase tracking-wider">
                  Step 2 of 5 · Presets
                </span>
                <h2 className="text-xl sm:text-2xl font-bold font-serif text-ink dark:text-ink-dark mt-1">
                  Choose 1–3 starter habits
                </h2>
                <p className="text-xs sm:text-sm text-stone-muted dark:text-stone-dark mt-1">
                  Starting small prevents cognitive fatigue. You can edit any details later.
                </p>
              </div>

              <div className="space-y-2.5">
                {STARTER_PRESETS.map((preset, idx) => {
                  const isChecked = selectedHabitIndices.includes(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => toggleHabitPreset(idx)}
                      className={`flex items-center justify-between p-3.5 rounded-xl border w-full text-left transition-all ${
                        isChecked
                          ? 'border-forest bg-sage/30 dark:bg-sage-dark/30'
                          : 'border-border-editorial dark:border-border-dark'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                            isChecked ? 'bg-forest text-white border-forest' : 'border-stone-muted/40'
                          }`}
                        >
                          {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-ink dark:text-ink-dark">{preset.title}</div>
                          <div className="text-[11px] text-stone-muted capitalize">{preset.category} · {preset.trackingType} target</div>
                        </div>
                      </div>
                      <span className="text-[11px] font-medium text-stone-muted capitalize">
                        {preset.preferredTime}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 3: Anchoring Intentions */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <span className="text-xs font-semibold text-stone-muted dark:text-stone-dark uppercase tracking-wider">
                  Step 3 of 5 · Behavioral Design
                </span>
                <h2 className="text-xl sm:text-2xl font-bold font-serif text-ink dark:text-ink-dark mt-1">
                  Anchor to an existing routine
                </h2>
                <p className="text-xs sm:text-sm text-stone-muted dark:text-stone-dark mt-1">
                  The secret to effortless consistency is piggybacking onto rituals that already happen without friction.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-canvas-light dark:bg-canvas-dark border border-border-editorial dark:border-border-dark space-y-3 text-xs">
                <div className="font-semibold text-ink dark:text-ink-dark flex items-center gap-2">
                  <Coffee className="w-4 h-4 text-terracotta" />
                  <span>The Recipe Formula:</span>
                </div>
                <div className="p-3 rounded-lg bg-surface-light dark:bg-surface-dark border border-border-editorial dark:border-border-dark font-mono text-[11px] text-forest dark:text-forest-dark">
                  "After I [Existing Anchor], I will [New Habit]."
                </div>
                <p className="text-stone-muted leading-relaxed">
                  Every habit you selected has been initialized with an evidence-based implementation intention. You can refine them anytime in your habit settings.
                </p>
              </div>
            </div>
          )}

          {/* Step 4: Time Preference */}
          {step === 4 && (
            <div className="space-y-5">
              <div>
                <span className="text-xs font-semibold text-stone-muted dark:text-stone-dark uppercase tracking-wider">
                  Step 4 of 5 · Rhythm
                </span>
                <h2 className="text-xl sm:text-2xl font-bold font-serif text-ink dark:text-ink-dark mt-1">
                  When do you prefer to complete habits?
                </h2>
                <p className="text-xs sm:text-sm text-stone-muted dark:text-stone-dark mt-1">
                  We'll group your Today view to match your biological momentum.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'morning', label: 'Morning', sub: 'Early wake-up anchor', icon: Sun },
                  { id: 'afternoon', label: 'Afternoon', sub: 'Midday focus blocks', icon: Target },
                  { id: 'evening', label: 'Evening', sub: 'Reflective wind-down', icon: Moon },
                  { id: 'flexible', label: 'Flexible', sub: 'Spread throughout day', icon: Sparkles },
                ].map((t) => {
                  const Icon = t.icon;
                  const isSel = timePreference === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTimePreference(t.id as any)}
                      className={`p-4 rounded-xl border text-left transition-all ${
                        isSel
                          ? 'border-forest bg-sage/30 dark:bg-sage-dark/30 ring-1 ring-forest/30'
                          : 'border-border-editorial dark:border-border-dark hover:border-border-editorial/90'
                      }`}
                    >
                      <Icon className={`w-5 h-5 mb-2 ${isSel ? 'text-forest dark:text-forest-dark' : 'text-stone-muted'}`} />
                      <div className="text-xs font-bold text-ink dark:text-ink-dark">{t.label}</div>
                      <div className="text-[10px] text-stone-muted mt-0.5">{t.sub}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 5: Ready Summary */}
          {step === 5 && (
            <div className="space-y-5 text-center py-2">
              <div className="w-14 h-14 rounded-2xl bg-forest dark:bg-forest-dark text-white flex items-center justify-center mx-auto shadow-sm">
                <Sparkles className="w-7 h-7" />
              </div>

              <div>
                <h2 className="text-2xl font-bold font-serif text-ink dark:text-ink-dark">
                  Your Daymark is Ready
                </h2>
                <p className="text-xs sm:text-sm text-stone-muted dark:text-stone-dark mt-2 max-w-sm mx-auto">
                  "Become who you want to be, one day at a time." Your dashboard is configured with your initial habits and curated reading recommendations.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-sage/40 dark:bg-sage-dark/40 border border-forest/20 text-xs text-forest dark:text-forest-dark font-medium max-w-sm mx-auto">
                {selectedHabitIndices.length} starter habits initialized · Scheduled for today
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-6 mt-6 border-t border-border-editorial dark:border-border-dark">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="flex items-center gap-1.5 text-xs font-semibold text-stone-muted hover:text-ink transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="text-xs font-semibold text-stone-muted hover:text-ink transition-colors"
              >
                Skip setup
              </button>
            )}

            {step < 5 ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                className="flex items-center gap-1.5 px-5 py-2 rounded-lg bg-forest hover:bg-forest-hover dark:bg-forest-dark text-white text-xs font-semibold shadow-xs transition-colors"
              >
                <span>Continue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                className="flex items-center gap-1.5 px-6 py-2.5 rounded-lg bg-forest hover:bg-forest-hover dark:bg-forest-dark text-white text-xs font-bold shadow-xs transition-colors"
              >
                <span>Enter Today Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
