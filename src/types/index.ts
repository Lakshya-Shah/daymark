export type HabitCategory = 
  | 'health' 
  | 'reading' 
  | 'focus' 
  | 'mindfulness' 
  | 'creativity' 
  | 'routine'
  | 'relationships';

export type HabitTrackingType = 'binary' | 'quantity' | 'duration';

export type HabitPreferredTime = 'morning' | 'afternoon' | 'evening' | 'anytime';

export interface HabitScheduleConfig {
  type: 'daily' | 'weekly' | 'custom';
  // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  daysOfWeek: number[]; 
  targetDaysPerWeek?: number; // For weekly target e.g. 3 times per week
}

export interface Habit {
  id: string;
  userId: string;
  title: string;
  description?: string;
  category: HabitCategory;
  icon: string;
  color: string;
  trackingType: HabitTrackingType;
  targetValue: number; // e.g. 1 for binary, 20 for pages, 25 for minutes
  targetUnit?: string; // 'pages', 'glasses', 'minutes', 'sessions'
  scheduleConfig: HabitScheduleConfig;
  preferredTime: HabitPreferredTime;
  startDate: string; // YYYY-MM-DD
  endDate?: string; // Optional YYYY-MM-DD
  implementationIntention?: string; // e.g. "After I pour my morning coffee, I will read for 10 minutes."
  status: 'active' | 'archived';
  reminderEnabled?: boolean;
  reminderTime?: string; // e.g. "08:00"
  createdAt: string;
  updatedAt: string;
}

export type CompletionStatus = 'completed' | 'partial' | 'skipped';

export interface HabitLog {
  id: string;
  userId: string;
  habitId: string;
  localDate: string; // YYYY-MM-DD
  completionStatus: CompletionStatus;
  streakFreeze?: boolean;
  recordedValue: number; // e.g., 1 or partial (e.g. 10/20 pages)
  note?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ArticleSource {
  title: string;
  url: string;
  verified: boolean;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  author: string;
  authorRole: string;
  category: string;
  tags: string[];
  body: string; // Markdown or rich HTML formatted text
  summary: string;
  keyTakeaways: string[];
  practicalQuestions: string[];
  weeklyExperiment: string;
  readingTime: number; // in minutes
  coverImage: string;
  sources: ArticleSource[];
  status: 'published' | 'draft';
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookLink {
  label: string;
  url: string;
}

export interface Book {
  id: string;
  slug: string;
  title: string;
  authors: string[];
  publisher: string;
  publicationYear: number;
  isbnWhenVerified?: string;
  coverImage: string;
  description: string;
  originalSummary: string;
  whyUseful: string;
  keyIdeas: string[];
  learningQuestions: string[];
  topics: string[];
  officialLinks: BookLink[];
  status: 'published' | 'draft';
  createdAt: string;
  updatedAt: string;
}

export interface PathLesson {
  id: string;
  title: string;
  summary: string;
  readingType: 'article' | 'book_overview' | 'exercise';
  readingId?: string; // Linked article or book ID
  estimatedMinutes: number;
  actionHabitSuggestion?: {
    title: string;
    category: HabitCategory;
    trackingType: HabitTrackingType;
    targetValue: number;
    targetUnit?: string;
    preferredTime: HabitPreferredTime;
    implementationIntention: string;
  };
}

export interface LearningPath {
  id: string;
  slug: string;
  title: string;
  outcome: string;
  estimatedTime: string;
  category: string;
  coverImage: string;
  lessons: PathLesson[];
  finalReflectionPrompt: string;
  status: 'published' | 'draft';
  createdAt: string;
  updatedAt: string;
}

export interface JournalEntry {
  id: string;
  userId: string;
  localDate: string; // YYYY-MM-DD
  title?: string;
  content: string;
  prompt?: string;
  linkedHabitId?: string;
  linkedReadingId?: string;
  mood?: 'energized' | 'calm' | 'thoughtful' | 'challenging' | 'grateful';
  createdAt: string;
  updatedAt: string;
}

export interface ReadingHighlight {
  id: string;
  text: string;
  note?: string;
  createdAt: string;
}

export interface ReadingProgress {
  id: string;
  userId: string;
  itemId: string;
  itemType: 'article' | 'book';
  status: 'want_to_read' | 'reading' | 'finished';
  progressPercent: number;
  pagesRead?: number;
  startedAt?: string;
  finishedAt?: string;
  personalNotes?: string;
  highlights?: ReadingHighlight[];
  updatedAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  role: 'user' | 'admin';
  createdAt: string;
  isGuest?: boolean;
}

export interface UserSettings {
  theme: 'light' | 'dark';
  weekStart: 'monday' | 'sunday';
  remindersEnabled: boolean;
  reminderTime: string;
  timeZone: string;
}
