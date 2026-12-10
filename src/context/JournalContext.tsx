import React, { createContext, useContext, useState, useEffect } from 'react';
import { JournalEntry } from '../types';
import { INITIAL_JOURNAL_ENTRIES } from '../lib/seedData';
import { formatDateToLocal } from '../lib/habitUtils';

import { useAuth } from './AuthContext';
import { useWorkspaceValue } from '../lib/workspace';

const emptyEntries: JournalEntry[] = [];

interface JournalContextType {
  entries: JournalEntry[];
  createEntry: (entry: Omit<JournalEntry, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => JournalEntry;
  updateEntry: (id: string, updates: Partial<JournalEntry>) => void;
  deleteEntry: (id: string) => void;
  getEntryForDate: (dateStr: string) => JournalEntry | undefined;
}

const JournalContext = createContext<JournalContextType | undefined>(undefined);

export const JournalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [entries, setEntries] = useWorkspaceValue<JournalEntry[]>('journal', user?.isGuest ? INITIAL_JOURNAL_ENTRIES : emptyEntries);

  const createEntry = (entryData: Omit<JournalEntry, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): JournalEntry => {
    const now = new Date().toISOString();
    const newEntry: JournalEntry = {
      ...entryData,
      id: 'journal-' + Math.random().toString(36).substring(2, 9),
      userId: user?.id ?? '',
      createdAt: now,
      updatedAt: now,
    };

    setEntries((prev) => [newEntry, ...prev]);
    return newEntry;
  };

  const updateEntry = (id: string, updates: Partial<JournalEntry>) => {
    setEntries((prev) =>
      prev.map((e) =>
        e.id === id ? { ...e, ...updates, updatedAt: new Date().toISOString() } : e
      )
    );
  };

  const deleteEntry = (id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const getEntryForDate = (dateStr: string) => {
    return entries.find((e) => e.localDate === dateStr);
  };

  return (
    <JournalContext.Provider
      value={{
        entries,
        createEntry,
        updateEntry,
        deleteEntry,
        getEntryForDate,
      }}
    >
      {children}
    </JournalContext.Provider>
  );
};

export const useJournal = () => {
  const context = useContext(JournalContext);
  if (!context) {
    throw new Error('useJournal must be used within a JournalProvider');
  }
  return context;
};
