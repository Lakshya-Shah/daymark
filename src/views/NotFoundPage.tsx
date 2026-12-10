import React from 'react';
import { NavLink } from 'react-router-dom';
import { CheckSquare, ArrowLeft, Compass } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-canvas-light dark:bg-canvas-dark text-ink dark:text-ink-dark flex items-center justify-center p-4">
      <div className="w-full max-w-md text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-forest dark:bg-forest-dark text-white flex items-center justify-center mx-auto shadow-sm">
          <Compass className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-semibold text-stone-muted dark:text-stone-dark uppercase tracking-wider">
            Error 404 · Destination Unknown
          </span>
          <h1 className="text-3xl font-bold font-serif text-ink dark:text-ink-dark">
            Page Not Found
          </h1>
          <p className="text-xs sm:text-sm text-stone-muted dark:text-stone-dark leading-relaxed max-w-sm mx-auto">
            The page you requested does not exist or has been moved. You can return to your dashboard or explore the learning library.
          </p>
        </div>

        <div className="flex items-center justify-center gap-3">
          <NavLink
            to="/today"
            className="px-5 py-2.5 rounded-xl bg-forest hover:bg-forest-hover text-white text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Today Dashboard</span>
          </NavLink>
          <NavLink
            to="/library"
            className="px-5 py-2.5 rounded-xl border border-border-editorial dark:border-border-dark bg-surface-light dark:bg-surface-dark text-xs font-semibold text-ink dark:text-ink-dark hover:border-forest"
          >
            Explore Library
          </NavLink>
        </div>
      </div>
    </div>
  );
};
