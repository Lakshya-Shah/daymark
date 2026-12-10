import React, { createContext, useContext, useState, useEffect } from 'react';
import { Article, Book, LearningPath, ReadingProgress, ReadingHighlight } from '../types';
import { SEED_ARTICLES, SEED_BOOKS, SEED_LEARNING_PATHS } from '../lib/seedData';

import { useAuth } from './AuthContext';
import { useWorkspaceValue } from '../lib/workspace';

const emptyProgress: Record<string, ReadingProgress> = {};
const emptyIds: string[] = [];

interface LibraryContextType {
  articles: Article[];
  books: Book[];
  learningPaths: LearningPath[];
  readingProgress: Record<string, ReadingProgress>; // key: itemId
  enrolledPathIds: string[];
  completedLessonIds: string[];
  // User Actions
  toggleBookmark: (itemId: string, itemType: 'article' | 'book') => void;
  updateReadingStatus: (itemId: string, itemType: 'article' | 'book', status: 'want_to_read' | 'reading' | 'finished', progressPercent?: number, pagesRead?: number) => void;
  savePersonalNote: (itemId: string, itemType: 'article' | 'book', notes: string) => void;
  addHighlight: (articleId: string, text: string, note?: string) => void;
  deleteHighlight: (articleId: string, highlightId: string) => void;
  enrollInPath: (pathId: string) => void;
  toggleLessonCompletion: (lessonId: string) => void;
  isLessonCompleted: (lessonId: string) => boolean;
  // CMS Admin Actions
  saveArticle: (article: Article) => void;
  deleteArticle: (id: string) => void;
  saveBook: (book: Book) => void;
  deleteBook: (id: string) => void;
  saveLearningPath: (path: LearningPath) => void;
  deleteLearningPath: (id: string) => void;
}

const LibraryContext = createContext<LibraryContextType | undefined>(undefined);

export const LibraryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [articles, setArticles] = useWorkspaceValue('articles', SEED_ARTICLES);
  const [books, setBooks] = useWorkspaceValue('books', SEED_BOOKS);
  const [learningPaths, setLearningPaths] = useWorkspaceValue('paths', SEED_LEARNING_PATHS);
  const [readingProgress, setReadingProgress] = useWorkspaceValue('reading_progress', emptyProgress);
  const [enrolledPathIds, setEnrolledPathIds] = useWorkspaceValue('enrolled_paths', emptyIds);
  const [completedLessonIds, setCompletedLessonIds] = useWorkspaceValue('completed_lessons', emptyIds);

  const toggleBookmark = (itemId: string, itemType: 'article' | 'book') => {
    setReadingProgress((prev) => {
      const existing = prev[itemId];
      if (existing) {
        const next = { ...prev };
        delete next[itemId];
        return next;
      }
      return {
        ...prev,
        [itemId]: {
          id: 'rp-' + Math.random().toString(36).substring(2, 8),
          userId: user?.id ?? '',
          itemId,
          itemType,
          status: 'want_to_read',
          progressPercent: 0,
          updatedAt: new Date().toISOString(),
        },
      };
    });
  };

  const updateReadingStatus = (
    itemId: string,
    itemType: 'article' | 'book',
    status: 'want_to_read' | 'reading' | 'finished',
    progressPercent?: number,
    pagesRead?: number,
  ) => {
    setReadingProgress((prev) => {
      const existing = prev[itemId] || {
        id: 'rp-' + Math.random().toString(36).substring(2, 8),
        userId: user?.id ?? '',
        itemId,
        itemType,
        status: 'want_to_read',
        progressPercent: 0,
        updatedAt: new Date().toISOString(),
      };

      const now = new Date().toISOString();
      return {
        ...prev,
        [itemId]: {
          ...existing,
          status,
          progressPercent: progressPercent !== undefined ? progressPercent : (status === 'finished' ? 100 : existing.progressPercent),
          pagesRead: progressPercent === undefined ? existing.pagesRead : pagesRead,
          startedAt: status === 'reading' && !existing.startedAt ? now : existing.startedAt,
          finishedAt: status === 'finished' ? now : undefined,
          updatedAt: now,
        },
      };
    });
  };

  const savePersonalNote = (itemId: string, itemType: 'article' | 'book', notes: string) => {
    setReadingProgress((prev) => {
      const existing = prev[itemId] || {
        id: 'rp-' + Math.random().toString(36).substring(2, 8),
        userId: user?.id ?? '',
        itemId,
        itemType,
        status: 'reading',
        progressPercent: 0,
        updatedAt: new Date().toISOString(),
      };

      return {
        ...prev,
        [itemId]: {
          ...existing,
          personalNotes: notes,
          updatedAt: new Date().toISOString(),
        },
      };
    });
  };

  const addHighlight = (articleId: string, text: string, note?: string) => {
    const newHighlight: ReadingHighlight = {
      id: 'hl-' + Math.random().toString(36).substring(2, 8),
      text,
      note,
      createdAt: new Date().toISOString(),
    };

    setReadingProgress((prev) => {
      const existing = prev[articleId] || {
        id: 'rp-' + Math.random().toString(36).substring(2, 8),
        userId: user?.id ?? '',
        itemId: articleId,
        itemType: 'article',
        status: 'reading',
        progressPercent: 50,
        updatedAt: new Date().toISOString(),
      };

      const curHighlights = existing.highlights || [];
      return {
        ...prev,
        [articleId]: {
          ...existing,
          highlights: [...curHighlights, newHighlight],
          updatedAt: new Date().toISOString(),
        },
      };
    });
  };

  const deleteHighlight = (articleId: string, highlightId: string) => {
    setReadingProgress((prev) => {
      const existing = prev[articleId];
      if (!existing || !existing.highlights) return prev;
      return {
        ...prev,
        [articleId]: {
          ...existing,
          highlights: existing.highlights.filter((h) => h.id !== highlightId),
          updatedAt: new Date().toISOString(),
        },
      };
    });
  };

  const enrollInPath = (pathId: string) => {
    setEnrolledPathIds((prev) => (prev.includes(pathId) ? prev : [...prev, pathId]));
  };

  const toggleLessonCompletion = (lessonId: string) => {
    setCompletedLessonIds((prev) =>
      prev.includes(lessonId) ? prev.filter((id) => id !== lessonId) : [...prev, lessonId]
    );
  };

  const isLessonCompleted = (lessonId: string) => completedLessonIds.includes(lessonId);

  // Admin CMS
  const saveArticle = (article: Article) => {
    setArticles((prev) => {
      const idx = prev.findIndex((a) => a.id === article.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...article, updatedAt: new Date().toISOString() };
        return next;
      }
      return [article, ...prev];
    });
  };

  const deleteArticle = (id: string) => {
    setArticles((prev) => prev.filter((a) => a.id !== id));
  };

  const saveBook = (book: Book) => {
    setBooks((prev) => {
      const idx = prev.findIndex((b) => b.id === book.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...book, updatedAt: new Date().toISOString() };
        return next;
      }
      return [book, ...prev];
    });
  };

  const deleteBook = (id: string) => {
    setBooks((prev) => prev.filter((b) => b.id !== id));
  };

  const saveLearningPath = (path: LearningPath) => {
    setLearningPaths((prev) => {
      const idx = prev.findIndex((p) => p.id === path.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...path, updatedAt: new Date().toISOString() };
        return next;
      }
      return [path, ...prev];
    });
  };

  const deleteLearningPath = (id: string) => {
    setLearningPaths((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <LibraryContext.Provider
      value={{
        articles,
        books,
        learningPaths,
        readingProgress,
        enrolledPathIds,
        completedLessonIds,
        toggleBookmark,
        updateReadingStatus,
        savePersonalNote,
        addHighlight,
        deleteHighlight,
        enrollInPath,
        toggleLessonCompletion,
        isLessonCompleted,
        saveArticle,
        deleteArticle,
        saveBook,
        deleteBook,
        saveLearningPath,
        deleteLearningPath,
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
};

export const useLibrary = () => {
  const context = useContext(LibraryContext);
  if (!context) {
    throw new Error('useLibrary must be used within a LibraryProvider');
  }
  return context;
};
