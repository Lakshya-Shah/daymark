import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { CheckSquare, ArrowLeft, Shield, Lock, FileText, Sun, Moon } from 'lucide-react';

export const PrivacyPage: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-canvas-light dark:bg-canvas-dark text-ink dark:text-ink-dark pb-20 transition-colors duration-200">
      <header className="max-w-4xl mx-auto px-6 py-6 flex items-center justify-between border-b border-border-editorial dark:border-border-dark">
        <NavLink to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-forest dark:bg-forest-dark text-white flex items-center justify-center font-bold text-xs shadow-xs">
            <CheckSquare className="w-4.5 h-4.5 stroke-[2.2]" />
          </div>
          <span className="font-serif text-xl font-bold tracking-tight">DAYMARK</span>
        </NavLink>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-xl text-stone-muted dark:text-stone-dark hover:text-ink dark:hover:text-ink-dark hover:bg-black/5 dark:hover:bg-white/5 transition-colors tactile-btn"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
          </button>
          <NavLink to="/" className="text-xs font-semibold text-stone-muted dark:text-stone-dark hover:text-ink dark:hover:text-ink-dark flex items-center gap-1.5 transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Home</span>
          </NavLink>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 pt-12 space-y-6">
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-forest dark:text-forest-dark flex items-center gap-1.5">
            <Shield className="w-4 h-4" />
            <span>Privacy Commitments</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold font-serif text-ink dark:text-ink-dark">
            Privacy Policy & Data Sovereignty
          </h1>
          <p className="text-xs text-stone-muted dark:text-stone-dark">Last updated: October 2026</p>
        </div>

        <div className="prose dark:prose-invert text-xs sm:text-sm leading-relaxed space-y-5 pt-4 border-t border-border-editorial dark:border-border-dark text-stone-muted dark:text-stone-dark">
          <div>
            <h2 className="text-base font-bold font-serif text-ink dark:text-ink-dark mb-1.5">1. Core Philosophy</h2>
            <p>
              At DAYMARK, we believe your personal daily practices, struggles, and reflections belong solely to you. We do not sell personal data, license user records to advertisers, or train public AI models on your private journal reflections.
            </p>
          </div>

          <div>
            <h2 className="text-base font-bold font-serif text-ink dark:text-ink-dark mb-1.5">2. What Information We Store</h2>
            <p>
              Daymark stores your profile, password hash, habits, check-ins, journal, notes, reading list, saved apps, and preferences in the workspace database.
            </p>
          </div>

          <div>
            <h2 className="text-base font-bold font-serif text-ink dark:text-ink-dark mb-1.5">3. Account access</h2>
            <p>
              The server checks your session before returning workspace records. Your browser stores the session in an HTTP-only cookie. The operator of a hosted instance controls the database and optional recovery email service.
            </p>
          </div>

          <div>
            <h2 className="text-base font-bold font-serif text-ink dark:text-ink-dark mb-1.5">4. Data Export & Deletion Rights</h2>
            <p>
              Settings lets you export your workspace as JSON or CSV and permanently delete your account and active workspace data.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export const TermsPage: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-canvas-light dark:bg-canvas-dark text-ink dark:text-ink-dark pb-20 transition-colors duration-200">
      <header className="max-w-4xl mx-auto px-6 py-6 flex items-center justify-between border-b border-border-editorial dark:border-border-dark">
        <NavLink to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-forest dark:bg-forest-dark text-white flex items-center justify-center font-bold text-xs shadow-xs">
            <CheckSquare className="w-4.5 h-4.5 stroke-[2.2]" />
          </div>
          <span className="font-serif text-xl font-bold tracking-tight">DAYMARK</span>
        </NavLink>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-xl text-stone-muted dark:text-stone-dark hover:text-ink dark:hover:text-ink-dark hover:bg-black/5 dark:hover:bg-white/5 transition-colors tactile-btn"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
          </button>
          <NavLink to="/" className="text-xs font-semibold text-stone-muted dark:text-stone-dark hover:text-ink dark:hover:text-ink-dark flex items-center gap-1.5 transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Home</span>
          </NavLink>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 pt-12 space-y-6">
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-forest dark:text-forest-dark flex items-center gap-1.5">
            <FileText className="w-4 h-4" />
            <span>Legal Notice</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold font-serif text-ink dark:text-ink-dark">
            Terms of Service
          </h1>
          <p className="text-xs text-stone-muted dark:text-stone-dark">Last updated: October 2026</p>
        </div>

        <div className="prose dark:prose-invert text-xs sm:text-sm leading-relaxed space-y-5 pt-4 border-t border-border-editorial dark:border-border-dark text-stone-muted dark:text-stone-dark">
          <div>
            <h2 className="text-base font-bold font-serif text-ink dark:text-ink-dark mb-1.5">1. Purpose & Scope</h2>
            <p>
              DAYMARK provides tools for personal routine management, habit tracking, and curated educational reading. The service is provided to encourage consistency and self-reflection.
            </p>
          </div>

          <div>
            <h2 className="text-base font-bold font-serif text-ink dark:text-ink-dark mb-1.5">2. Editorial Synthesis & Copyright Compliance</h2>
            <p>
              Our library contains original editorial summaries and educational syntheses of published behavioral research and literature. We do not distribute pirated PDFs, unauthorized full-text book reproductions, or proprietary paywalled material. All external citations link to legitimate publisher or author sources.
            </p>
          </div>

          <div>
            <h2 className="text-base font-bold font-serif text-ink dark:text-ink-dark mb-1.5">3. Wellness Disclaimer</h2>
            <p>
              Daymark is a personal reflection and organization utility. It is not a clinical mental health or medical diagnostic tool. If you are experiencing clinical psychological distress, please seek support from licensed medical professionals.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};
