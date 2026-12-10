import React, { lazy, Suspense, useCallback, useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { useHabits } from './context/HabitContext';
import { Sidebar } from './components/common/Sidebar';
import { MobileNav } from './components/common/MobileNav';
import { TopUtilityBar } from './components/common/TopUtilityBar';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';
import { FocusTimer } from './components/common/FocusTimer';
import { HabitModal } from './components/habits/HabitModal';
import { OnboardingModal } from './components/onboarding/OnboardingModal';

// Views
import { LandingPage } from './views/LandingPage';
import { LoginPage, RegisterPage, PasswordResetPage } from './views/AuthPages';
import { PrivacyPage, TermsPage } from './views/PolicyPages';
import { TodayDashboard } from './views/TodayDashboard';
import { HabitsView } from './views/HabitsView';
import { CalendarHistoryView } from './views/CalendarHistoryView';
import { JournalView } from './views/JournalView';
import { LibraryView } from './views/LibraryView';
import { ArticleReaderView } from './views/ArticleReaderView';
import { LearningPathView } from './views/LearningPathView';
import { SavedItemsView } from './views/SavedItemsView';
import { SettingsView } from './views/SettingsView';
import { AdminCMSView } from './views/AdminCMSView';
import { NotFoundPage } from './views/NotFoundPage';
import { AppsView } from './views/AppsView';
import { BooksView } from './views/BooksView';
import { useWorkspaceValue } from './lib/workspace';
import { ReminderScheduler } from './components/habits/ReminderScheduler';

const NotesView = lazy(() => import('./views/NotesView').then((module) => ({ default: module.NotesView })));
const InsightsView = lazy(() => import('./views/InsightsView').then((module) => ({ default: module.InsightsView })));

export const App: React.FC = () => {
  const { isAuthenticated, loading, error, reload, saveState, workspace, user } = useAuth();
  const { habits } = useHabits();
  const location = useLocation();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();

  const [searchOpen, setSearchOpen] = useState(false);
  const [habitModalOpen, setHabitModalOpen] = useState(false);
  const [focusSessions, setFocusSessions] = useState<{ userId: string; count: number }>();
  const userId = user?.id;
  const onFocusComplete = useCallback(() => {
    if (!userId) return;
    setFocusSessions((previous) => ({
      userId,
      count: previous?.userId === userId ? previous.count + 1 : 1,
    }));
  }, [userId]);
  const setFocusOpen = (open: boolean) => {
    const next = new URLSearchParams(params);
    if (open) next.set('focus', '1');
    else next.delete('focus');
    setParams(next, { replace: true });
  };

  const [onboarded, setOnboarded] = useWorkspaceValue('onboarded', false);
  const [showSetup, setShowSetup] = useState(false);

  const isPublicPage = [
    '/',
    '/login',
    '/register',
    '/reset-password',
    '/privacy',
    '/terms',
  ].includes(location.pathname);

  const isArticleReader = location.pathname.startsWith('/article/');

  useEffect(() => {
    window.scrollTo(0, 0);
    setSearchOpen(false);
    setHabitModalOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!isAuthenticated || isPublicPage) return;
    const shortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((open) => !open);
        return;
      }
      const target = event.target as HTMLElement;
      if (event.key.toLowerCase() !== 'n' || event.ctrlKey || event.metaKey || event.altKey || event.repeat ||
          target.closest('input,textarea,select,[contenteditable="true"]') || document.querySelector('[aria-modal="true"], dialog[open]') || searchOpen || habitModalOpen || showSetup) return;
      if (location.pathname === '/notes' || event.shiftKey) navigate('/notes?new=' + Date.now());
      else setHabitModalOpen(true);
    };
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, [isAuthenticated, isPublicPage, location.pathname, navigate, searchOpen, habitModalOpen, showSetup]);

  if (loading) return <div role="status" className="dm-page"><span className="sr-only">Loading your workspace</span><div className="dm-skeleton w-52 h-10 mb-8" /><div className="dm-skeleton h-44 mb-4" /><div className="dm-skeleton h-56" /></div>;
  if (!isAuthenticated && !isPublicPage) {
    if (error) return <main className="dm-page"><h1>Could not open Daymark</h1><p role="alert">{error}</p><button className="dm-button mt-4" onClick={() => void reload()}>Try again</button></main>;
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  return (
    <div className="dm-app min-h-screen transition-colors duration-200">
      <ReminderScheduler />
      {isPublicPage ? (
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/reset-password" element={<PasswordResetPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      ) : isArticleReader ? (
        <Routes>
          <Route path="/article/:slug" element={<ArticleReaderView />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      ) : (
        /* Authenticated Application Shell */
        <div className="flex min-h-screen">
          {/* Fixed Desktop Sidebar (240–260px) */}
          <Sidebar onSearch={() => setSearchOpen(true)} />

          {/* Main Content Area */}
          <div className="flex-1 flex flex-col min-w-0 pb-16 md:pb-0">
            {/* Mobile Header & Bottom Navigation */}
            <MobileNav onOpenSearch={() => setSearchOpen(true)} />

            {/* Desktop Top Utility Bar */}
            <TopUtilityBar
              onOpenNewHabit={() => setHabitModalOpen(true)}
              onOpenNewJournal={() => navigate('/notes?new=' + Date.now())}
            />

            {/* Main Page View */}
            <a className="dm-skip" href="#main-content">Skip to content</a>
            <main id="main-content" className="flex-1 pb-12">
              {(error || (saveState !== 'Saving…' && saveState !== 'All changes saved')) && <div role="alert" className="dm-error mx-4 mt-4 flex items-center justify-between gap-3">
                {error || saveState} <button className="dm-button" onClick={() => void workspace.flush().catch(() => {})}>Retry save</button>
              </div>}
              <Suspense fallback={<div className="dm-page" role="status"><span className="sr-only">Loading page</span><div className="dm-skeleton w-48 h-10 mb-8" /><div className="dm-skeleton h-64" /></div>}><div className="dm-route-enter" key={location.pathname}><Routes>
                <Route path="/today" element={<TodayDashboard
                  onSetup={!onboarded ? () => setShowSetup(true) : undefined}
                  onOpenFocus={() => setFocusOpen(true)}
                  focusCount={focusSessions && focusSessions.userId === userId ? focusSessions.count : 0}
                />} />
                <Route path="/habits" element={<HabitsView />} />
                <Route path="/calendar" element={<CalendarHistoryView />} />
                <Route path="/insights" element={<InsightsView />} />
                <Route path="/journal" element={<JournalView />} />
                <Route path="/library" element={<LibraryView />} />
                <Route path="/library/articles" element={<LibraryView />} />
                <Route path="/library/books" element={<BooksView />} />
                <Route path="/apps" element={<AppsView />} />
                <Route path="/notes" element={<NotesView />} />
                <Route path="/library/paths" element={<LibraryView />} />
                <Route path="/path/:slug" element={<LearningPathView />} />
                <Route path="/saved" element={<SavedItemsView />} />
                <Route path="/settings" element={<SettingsView />} />
                <Route path="/admin" element={<AdminCMSView />} />
                <Route path="/" element={<Navigate to="/today" replace />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes></div></Suspense>
            </main>
          </div>
        </div>
      )}

      {/* Global Modals */}
      {isAuthenticated && <FocusTimer
        key={userId}
        habits={habits}
        open={!isPublicPage && params.has('focus')}
        onClose={() => setFocusOpen(false)}
        onComplete={onFocusComplete}
      />}
      <GlobalSearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNewHabit={() => setHabitModalOpen(true)}
      />

      <HabitModal
        isOpen={habitModalOpen}
        onClose={() => setHabitModalOpen(false)}
      />

      <OnboardingModal
        isOpen={showSetup && !isPublicPage}
        onClose={() => { setOnboarded(true); setShowSetup(false); }}
      />
    </div>
  );
};
