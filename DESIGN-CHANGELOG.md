# Daymark design changelog

## What changed

The original dashboard used bright purple accents, repeated card treatments, and similar visual weight for primary actions and supporting metrics. The reading library used mostly uniform cards, and search appeared in two places on desktop. These choices made check-ins and navigation slower to scan, especially on a small screen.

Calm Productivity gives Daymark a warm off-white light theme, neutral charcoal dark theme, and muted sea-glass accents for actions and progress. Inter headings, tabular figures, consistent spacing, and restrained borders distinguish work from supporting information. The redesign takes cues from Things’ list hierarchy, Notion Calendar’s date layout, Craft’s document typography, and Raycast’s keyboard navigation. [Things](https://culturedcode.com/things/), [Notion Calendar](https://www.notion.com/product/calendar), [Craft](https://www.craft.do/), [Raycast](https://www.raycast.com/).

| Screen | Changes |
| --- | --- |
| Workspace | Grouped collapsible sidebar, bottom navigation and More sheet, keyboard search with grouped results and direct links, shared overlays and loading states |
| Today and Habits | Daily progress ring, browsable weeks, grouped check-ins, quantity controls and undo, quieter streak feedback, habit editor and management actions |
| Calendar and Insights | Month, week, and day views, year activity heatmap, historical check-ins, period and category filters, chart and table views |
| Notes and Journal | Collapsible note browser, Markdown writing and previews, focused journal editor, mood and reflection history |
| Books and Saved | Reading shelf with edition covers, book detail drawer, progress and status, searchable saved reading and official edition downloads |
| Apps and Discover | Publisher artwork and platform filters, direct links to official releases, article and learning path browsing |
| Focus | Countdown ring, four presets, pause and resume, reset, optional habit context, completion feedback, countdown continues between workspace pages |
| Settings and sign-in | Shared theme, form, and feedback styling, updated Daymark mark, existing account protections and data export |

## Changed files

| Area | Files |
| --- | --- |
| Design system and shell | `src/calm.css`, `src/index.css`, `src/main.tsx`, `tailwind.config.js`, `src/App.tsx` |
| Common components | `src/components/common/Sidebar.tsx`, `MobileNav.tsx`, `TopUtilityBar.tsx`, `GlobalSearchModal.tsx`, `WorkspaceUI.tsx`, `FocusTimer.tsx` |
| Habits and feedback | `src/components/habits/HabitRow.tsx`, `HabitModal.tsx`, `src/context/HabitContext.tsx`, `ToastContext.tsx` |
| Workspace screens | `src/views/TodayDashboard.tsx`, `HabitsView.tsx`, `CalendarHistoryView.tsx`, `InsightsView.tsx`, `JournalView.tsx`, `NotesView.tsx`, `BooksView.tsx`, `AppsView.tsx`, `LibraryView.tsx`, `SavedItemsView.tsx`, `LandingPage.tsx`, `AuthPages.tsx` |
| Timer | `src/lib/focusTime.ts` and its regression tests |
| Assets and serving | `public/book-covers/`, `public/app-icons/`, `server/start.mjs`, `README.md`, `DESIGN-CHANGELOG.md` |

## Verification

- The production build, 12 frontend tests, and five API tests passed. The API suite exercises protected routes, guest transfer, account isolation, stale writes, password checks, recovery and session invalidation.
- Browser checks covered desktop and mobile layouts, both themes, keyboard search, book detail, habit check-in and undo, editing fields, calendar views, the year heatmap, Insights’ data table, journal focus, the note editor, theme persistence, focus controls, and an official app download destination.
- Major screens fit at 320 px without page-level horizontal overflow. Today also fit at 390, 480, 768, 1024, 1280, 1440, and 1920 px.
- Accessibility work includes visible focus, a skip link, named controls, dialog focus return, keyboard search, reduced-motion styles, and chart data tables. Verification used Chromium and keyboard interactions. A screen-reader audit, cross-browser testing, and a formal accessibility or Core Web Vitals audit remain outside the measured results.
- Focus sessions remain active between pages in the same workspace tab. Reloading the page resets the timer and session count. App downloads open the publisher’s release page so the user can select a platform package. External catalog coverage depends on the linked editions and publishers.
- Some supplied galleries were inaccessible or returned limited content during research. The links above identify the main references used to make design decisions.

## Run locally

Use Node.js 24 or later. From the project directory, run `npm install`, then `npm run dev`. Open [Daymark](http://127.0.0.1:5173/today). The app uses its existing SQLite workspace database. See [README](README.md) for deployment and recovery email configuration.
