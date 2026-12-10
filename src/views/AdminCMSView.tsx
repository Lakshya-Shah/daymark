import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLibrary } from '../context/LibraryContext';
import { useToast } from '../context/ToastContext';
import { Article, Book, LearningPath } from '../types';
import { 
  ShieldCheck, 
  Plus, 
  Edit3, 
  Trash2, 
  BookOpen, 
  Layers, 
  Sparkles, 
  Check, 
  X, 
  Eye,
  Lock
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const AdminCMSView: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const { articles, books, learningPaths, saveArticle, deleteArticle, saveBook, deleteBook } = useLibrary();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'articles' | 'books' | 'paths'>('articles');
  const [editingArticle, setEditingArticle] = useState<Partial<Article> | null>(null);

  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto py-24 px-4 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto">
          <Lock className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-serif font-bold text-ink dark:text-ink-dark">
          Protected Administrative Route
        </h2>
        <p className="text-xs text-stone-muted leading-relaxed">
          Access to the content management system is restricted to verified editorial curators. Switch to "Admin CMS" in the top bar to inspect this interface.
        </p>
        <button
          type="button"
          onClick={() => navigate('/today')}
          className="px-4 py-2 bg-forest text-white rounded-lg text-xs font-semibold"
        >
          Return to Member Dashboard
        </button>
      </div>
    );
  }

  const handleSaveArticle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingArticle?.title || !editingArticle?.body) {
      showToast('Title and body content are required.', { type: 'error' });
      return;
    }

    const now = new Date().toISOString();
    const articleToSave: Article = {
      id: editingArticle.id || 'art-' + Math.random().toString(36).substring(2, 8),
      slug: editingArticle.slug || editingArticle.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      title: editingArticle.title,
      subtitle: editingArticle.subtitle || '',
      author: editingArticle.author || user?.displayName || 'Editorial Team',
      authorRole: editingArticle.authorRole || 'Behavioral Researcher',
      category: editingArticle.category || 'Habit Formation',
      tags: editingArticle.tags || ['habits'],
      body: editingArticle.body,
      summary: editingArticle.summary || editingArticle.subtitle || '',
      keyTakeaways: editingArticle.keyTakeaways || ['Takeaway 1'],
      practicalQuestions: editingArticle.practicalQuestions || ['How will you test this?'],
      weeklyExperiment: editingArticle.weeklyExperiment || 'Try this for 5 days.',
      readingTime: editingArticle.readingTime || 5,
      coverImage: editingArticle.coverImage || 'https://images.unsplash.com/photo-1507842229451-79b1be8868c2?auto=format&fit=crop&w=1200&q=80',
      sources: editingArticle.sources || [],
      status: (editingArticle.status as 'published' | 'draft') || 'published',
      publishedAt: editingArticle.publishedAt || now,
      createdAt: editingArticle.createdAt || now,
      updatedAt: now,
    };

    saveArticle(articleToSave);
    setEditingArticle(null);
    showToast('Article saved to CMS.');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border-editorial dark:border-border-dark">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-forest dark:bg-forest-dark text-white flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold font-serif text-ink dark:text-ink-dark">
                Daymark CMS Administration
              </h1>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-forest/20 text-forest dark:text-forest-dark uppercase">
                Staff Authorization
              </span>
            </div>
            <p className="text-xs text-stone-muted dark:text-stone-dark mt-0.5">
              Curate verified books, publish cognitive science essays, and configure learning journeys.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingArticle({
              title: '',
              subtitle: '',
              author: user?.displayName || 'Editorial Curator',
              authorRole: 'Cognitive Neuroscientist',
              category: 'Habit Formation',
              readingTime: 5,
              body: '## Overview\n\nWrite research synthesis here...',
              status: 'published',
            });
          }}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest text-white text-xs font-semibold shadow-xs hover:bg-forest-hover self-start sm:self-center"
        >
          <Plus className="w-4 h-4" />
          <span>Draft New Article</span>
        </button>
      </div>

      {/* Editor Modal / Inline form when creating/editing */}
      {editingArticle && (
        <div className="p-6 sm:p-8 rounded-2xl bg-surface-light dark:bg-surface-dark border border-border-editorial dark:border-border-dark shadow-elevated space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-border-editorial dark:border-border-dark">
            <h2 className="text-base font-bold font-serif text-ink dark:text-ink-dark">
              {editingArticle.id ? 'Edit Article' : 'Draft New Article'}
            </h2>
            <button
              type="button"
              onClick={() => setEditingArticle(null)}
              className="p-1 text-stone-muted hover:text-ink"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSaveArticle} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-ink dark:text-ink-dark mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={editingArticle.title || ''}
                  onChange={(e) => setEditingArticle({ ...editingArticle, title: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-border-editorial bg-transparent text-ink dark:text-ink-dark"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink dark:text-ink-dark mb-1">Author Name *</label>
                <input
                  type="text"
                  required
                  value={editingArticle.author || ''}
                  onChange={(e) => setEditingArticle({ ...editingArticle, author: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-border-editorial bg-transparent text-ink dark:text-ink-dark"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink dark:text-ink-dark mb-1">Subtitle / Summary</label>
              <input
                type="text"
                value={editingArticle.subtitle || ''}
                onChange={(e) => setEditingArticle({ ...editingArticle, subtitle: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-lg border border-border-editorial bg-transparent text-ink dark:text-ink-dark"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-ink dark:text-ink-dark mb-1">Category</label>
                <input
                  type="text"
                  value={editingArticle.category || 'Habit Formation'}
                  onChange={(e) => setEditingArticle({ ...editingArticle, category: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-border-editorial bg-transparent text-ink dark:text-ink-dark"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink dark:text-ink-dark mb-1">Reading Time (Minutes)</label>
                <input
                  type="number"
                  min="1"
                  value={editingArticle.readingTime || 5}
                  onChange={(e) => setEditingArticle({ ...editingArticle, readingTime: Number(e.target.value) })}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-border-editorial bg-transparent text-ink dark:text-ink-dark"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink dark:text-ink-dark mb-1">Publication Status</label>
                <select
                  value={editingArticle.status || 'published'}
                  onChange={(e) => setEditingArticle({ ...editingArticle, status: e.target.value as any })}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-border-editorial bg-transparent text-ink dark:text-ink-dark"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink dark:text-ink-dark mb-1">Body Text (Markdown)</label>
              <textarea
                required
                rows={8}
                value={editingArticle.body || ''}
                onChange={(e) => setEditingArticle({ ...editingArticle, body: e.target.value })}
                className="w-full p-3 text-xs rounded-lg border border-border-editorial bg-transparent font-mono text-ink dark:text-ink-dark"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-border-editorial">
              <button
                type="button"
                onClick={() => setEditingArticle(null)}
                className="px-4 py-2 text-xs font-semibold text-stone-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-forest text-white rounded-lg text-xs font-bold shadow-xs"
              >
                Save & Commit Article
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-border-editorial dark:border-border-dark pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('articles')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
            activeTab === 'articles' ? 'bg-forest text-white' : 'text-stone-muted hover:text-ink'
          }`}
        >
          Articles ({articles.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('books')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
            activeTab === 'books' ? 'bg-forest text-white' : 'text-stone-muted hover:text-ink'
          }`}
        >
          Verified Books ({books.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('paths')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
            activeTab === 'paths' ? 'bg-forest text-white' : 'text-stone-muted hover:text-ink'
          }`}
        >
          Learning Paths ({learningPaths.length})
        </button>
      </div>

      {/* Content Management Table */}
      {activeTab === 'articles' && (
        <div className="space-y-3">
          {articles.map((art) => (
            <div
              key={art.id}
              className="p-4 rounded-xl bg-surface-light dark:bg-surface-dark border border-border-editorial dark:border-border-dark shadow-xs flex items-center justify-between gap-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                    art.status === 'published' ? 'bg-forest/15 text-forest' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {art.status}
                  </span>
                  <h3 className="text-sm font-bold font-serif text-ink dark:text-ink-dark truncate">
                    {art.title}
                  </h3>
                </div>
                <div className="text-xs text-stone-muted mt-0.5">
                  By {art.author} · {art.category} · {art.readingTime} min read
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => navigate(`/article/${art.slug}`)}
                  className="p-1.5 text-stone-muted hover:text-ink rounded"
                  title="Preview"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setEditingArticle(art)}
                  className="p-1.5 text-stone-muted hover:text-forest rounded"
                  title="Edit"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Delete article "${art.title}"?`)) {
                      deleteArticle(art.id);
                      showToast('Article deleted.');
                    }
                  }}
                  className="p-1.5 text-stone-muted hover:text-red-600 rounded"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'books' && (
        <div className="space-y-3">
          {books.map((b) => (
            <div
              key={b.id}
              className="p-4 rounded-xl bg-surface-light dark:bg-surface-dark border border-border-editorial dark:border-border-dark shadow-xs flex items-center justify-between gap-4"
            >
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-bold font-serif text-ink dark:text-ink-dark">
                  {b.title}
                </h3>
                <div className="text-xs text-stone-muted mt-0.5">
                  {b.authors.join(', ')} · Published by {b.publisher} ({b.publicationYear})
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 text-xs text-stone-muted">
                <span>{b.officialLinks.length} verified links</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'paths' && (
        <div className="space-y-3">
          {learningPaths.map((p) => (
            <div
              key={p.id}
              className="p-4 rounded-xl bg-surface-light dark:bg-surface-dark border border-border-editorial dark:border-border-dark shadow-xs flex items-center justify-between gap-4"
            >
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-bold font-serif text-ink dark:text-ink-dark">
                  {p.title}
                </h3>
                <div className="text-xs text-stone-muted mt-0.5">
                  {p.category} · {p.estimatedTime} · {p.lessons.length} lessons
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate(`/path/${p.slug}`)}
                className="text-xs font-semibold text-forest dark:text-forest-dark hover:underline"
              >
                View Path
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
