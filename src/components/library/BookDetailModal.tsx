import React, { useState, useEffect } from 'react';
import { Book } from '../../types';
import { useLibrary } from '../../context/LibraryContext';
import { useToast } from '../../context/ToastContext';
import { 
  X, 
  ExternalLink, 
  Bookmark, 
  Check, 
  Sparkles, 
  BookOpen, 
  Layers, 
  MessageSquare,
  HelpCircle
} from 'lucide-react';

interface BookDetailModalProps {
  book: Book | null;
  onClose: () => void;
}

export const BookDetailModal: React.FC<BookDetailModalProps> = ({ book, onClose }) => {
  const { readingProgress, updateReadingStatus, savePersonalNote, toggleBookmark } = useLibrary();
  const { showToast } = useToast();

  const [notes, setNotes] = useState('');
  const [editingNotes, setEditingNotes] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!book) return null;

  const progress = readingProgress[book.id];
  const currentStatus = progress?.status || 'want_to_read';
  const hasBookmarked = Boolean(progress);

  const handleStatusChange = (status: 'want_to_read' | 'reading' | 'finished') => {
    updateReadingStatus(book.id, 'book', status);
    showToast(`Reading status updated to: ${status.replace('_', ' ')}.`);
  };

  const handleSaveNotes = () => {
    savePersonalNote(book.id, 'book', notes);
    setEditingNotes(false);
    showToast('Personal notes saved.');
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div 
        className="w-full max-w-2xl bg-surface-light dark:bg-surface-dark border border-border-editorial dark:border-border-dark rounded-3xl shadow-elevated overflow-hidden my-8 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border-editorial dark:border-border-dark">
          <div className="flex items-center gap-2 text-xs font-semibold text-stone-muted dark:text-stone-dark uppercase tracking-wider">
            <Layers className="w-4 h-4 text-forest dark:text-forest-dark" />
            <span>Verified Book Metadata & Synthesis</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-stone-muted hover:text-ink rounded-md"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-8 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Top Overview: Cover, Title, Authors, Status */}
          <div className="flex flex-col sm:flex-row items-start gap-6">
            <img
              src={book.coverImage}
              alt={book.title}
              className="w-28 h-40 object-cover rounded-lg shadow-elevated border border-border-editorial shrink-0"
            />
            <div className="space-y-2 flex-1">
              <h2 className="text-xl sm:text-2xl font-bold font-serif text-ink dark:text-ink-dark">
                {book.title}
              </h2>
              <div className="text-xs text-stone-muted dark:text-stone-dark">
                By <span className="font-semibold text-ink dark:text-ink-dark">{book.authors.join(', ')}</span> · Published by {book.publisher} ({book.publicationYear})
              </div>
              {book.isbnWhenVerified && (
                <div className="text-[11px] text-stone-muted">
                  ISBN: {book.isbnWhenVerified}
                </div>
              )}

              {/* Reading Status Controls */}
              <div className="pt-2 flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => handleStatusChange('want_to_read')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                    currentStatus === 'want_to_read'
                      ? 'border-forest bg-sage/40 dark:bg-sage-dark/40 text-forest dark:text-forest-dark'
                      : 'border-border-editorial text-stone-muted hover:text-ink'
                  }`}
                >
                  Want to Read
                </button>
                <button
                  type="button"
                  onClick={() => handleStatusChange('reading')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                    currentStatus === 'reading'
                      ? 'border-forest bg-sage/40 dark:bg-sage-dark/40 text-forest dark:text-forest-dark'
                      : 'border-border-editorial text-stone-muted hover:text-ink'
                  }`}
                >
                  Currently Reading
                </button>
                <button
                  type="button"
                  onClick={() => handleStatusChange('finished')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                    currentStatus === 'finished'
                      ? 'border-forest bg-forest text-white'
                      : 'border-border-editorial text-stone-muted hover:text-ink'
                  }`}
                >
                  Finished
                </button>
              </div>
            </div>
          </div>

          {/* Topics & Categorization */}
          <div className="flex items-center gap-1.5 flex-wrap pt-1">
            {book.topics.map((t) => (
              <span
                key={t}
                className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-black/5 dark:bg-white/5 text-stone-muted dark:text-stone-dark"
              >
                {t}
              </span>
            ))}
          </div>

          {/* Editorial Synthesis */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold font-serif text-ink dark:text-ink-dark uppercase tracking-wider">
              Original Editorial Overview
            </h3>
            <p className="text-xs sm:text-sm leading-relaxed text-ink dark:text-ink-dark">
              {book.originalSummary}
            </p>
          </div>

          {/* Why It Is Useful */}
          <div className="p-4 rounded-xl bg-sage/20 dark:bg-sage-dark/20 border border-forest/20 space-y-1.5">
            <h4 className="text-xs font-bold text-forest dark:text-forest-dark flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-terracotta" />
              <span>Why This Work Matters</span>
            </h4>
            <p className="text-xs leading-relaxed text-ink dark:text-ink-dark">
              {book.whyUseful}
            </p>
          </div>

          {/* Key Ideas Summarized */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold text-stone-muted uppercase tracking-wider">
              Core Principles
            </h3>
            <ul className="space-y-2">
              {book.keyIdeas.map((idea, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs leading-relaxed text-ink dark:text-ink-dark">
                  <span className="w-1.5 h-1.5 rounded-full bg-forest mt-1.5 shrink-0" />
                  <span>{idea}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Practical Learning Questions */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold text-stone-muted uppercase tracking-wider flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-terracotta" />
              <span>Reflection Questions</span>
            </h3>
            <div className="space-y-2">
              {book.learningQuestions.map((q, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-black/5 dark:bg-white/5 text-xs text-ink dark:text-ink-dark italic">
                  "{q}"
                </div>
              ))}
            </div>
          </div>

          {/* User's Private Reading Notes */}
          <div className="p-4 rounded-xl border border-border-editorial dark:border-border-dark space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-ink dark:text-ink-dark">
              <span className="flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-stone-muted" />
                <span>My Private Notes for This Book</span>
              </span>
              {!editingNotes && (
                <button
                  type="button"
                  onClick={() => {
                    setNotes(progress?.personalNotes || '');
                    setEditingNotes(true);
                  }}
                  className="text-forest dark:text-forest-dark hover:underline text-[11px]"
                >
                  {progress?.personalNotes ? 'Edit Notes' : 'Add Note'}
                </button>
              )}
            </div>

            {editingNotes ? (
              <div className="space-y-2">
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Record your personal takeaways, lessons, or quotes..."
                  className="w-full p-2.5 rounded-lg border border-border-editorial text-xs bg-transparent text-ink dark:text-ink-dark focus:outline-hidden"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingNotes(false)}
                    className="px-2.5 py-1 text-xs text-stone-muted"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveNotes}
                    className="px-3 py-1 bg-forest text-white rounded text-xs font-semibold"
                  >
                    Save
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-stone-muted italic">
                {progress?.personalNotes || 'No notes added yet. Keep your private synthesis here.'}
              </p>
            )}
          </div>

          {/* Official Verification Links */}
          <div className="pt-2 border-t border-border-editorial dark:border-border-dark flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              {book.officialLinks.map((link, idx) => (
                <a
                  key={idx}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-stone-muted hover:text-forest dark:hover:text-forest-dark underline"
                >
                  <span>{link.label}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-surface-light dark:bg-surface-dark border border-border-editorial dark:border-border-dark text-xs font-semibold text-stone-muted hover:text-ink"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
