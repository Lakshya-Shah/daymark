import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, NavLink } from 'react-router-dom';
import { useLibrary } from '../context/LibraryContext';
import { useToast } from '../context/ToastContext';
import { 
  ArrowLeft, 
  Bookmark, 
  CheckCircle, 
  Share2, 
  Type, 
  Clock, 
  Calendar, 
  ExternalLink, 
  Sparkles, 
  MessageSquare, 
  HelpCircle,
  FlaskConical,
  BookOpen
} from 'lucide-react';
import { format } from 'date-fns';

export const ArticleReaderView: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { articles, readingProgress, toggleBookmark, updateReadingStatus, savePersonalNote, addHighlight } = useLibrary();
  const { showToast } = useToast();

  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'xlarge'>('normal');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [personalNotes, setPersonalNotes] = useState('');
  const [isEditingNotes, setIsEditingNotes] = useState(false);

  const article = articles.find((a) => a.slug === slug);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  // Track scroll progress for reading indicator
  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        const current = (window.scrollY / totalHeight) * 100;
        setScrollProgress(Math.min(100, Math.max(0, current)));
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!article) {
    return (
      <div className="max-w-2xl mx-auto py-20 px-4 text-center space-y-4">
        <h2 className="text-xl font-serif font-bold text-ink dark:text-ink-dark">Article Not Found</h2>
        <p className="text-xs text-stone-muted">The requested article could not be located in the editorial library.</p>
        <button
          type="button"
          onClick={() => navigate('/library')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-forest text-white text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Library</span>
        </button>
      </div>
    );
  }

  const progress = readingProgress[article.id];
  const isFinished = progress?.status === 'finished';
  const isBookmarked = Boolean(progress);

  const handleToggleFinished = () => {
    if (isFinished) {
      updateReadingStatus(article.id, 'article', 'reading', 50);
      showToast('Marked as in progress.');
    } else {
      updateReadingStatus(article.id, 'article', 'finished', 100);
      showToast('Marked as read! Great learning.');
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast('Article link copied to clipboard.');
    }
  };

  const fontSizeClass = 
    fontSize === 'xlarge' ? 'text-lg leading-relaxed' :
    fontSize === 'large' ? 'text-base leading-relaxed' : 
    'text-sm leading-relaxed';

  return (
    <div className="min-h-screen bg-canvas-light dark:bg-canvas-dark text-ink dark:text-ink-dark pb-24">
      {/* Sticky Reading Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-border-editorial/40 dark:bg-border-dark/40 z-50">
        <div
          className="h-full bg-forest dark:bg-forest-dark transition-all duration-150"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Reader Navigation Header */}
      <header className="sticky top-1 z-40 bg-canvas-light/90 dark:bg-canvas-dark/90 backdrop-blur-md border-b border-border-editorial dark:border-border-dark px-4 sm:px-8 py-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-xs font-semibold text-stone-muted dark:text-stone-dark hover:text-ink transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Back</span>
          </button>

          {/* Reader Controls */}
          <div className="flex items-center gap-2">
            {/* Font Size Selector */}
            <div className="flex items-center p-0.5 rounded-lg border border-border-editorial dark:border-border-dark bg-surface-light dark:bg-surface-dark text-xs font-semibold">
              <button
                type="button"
                onClick={() => setFontSize('normal')}
                className={`px-2 py-1 rounded ${fontSize === 'normal' ? 'bg-sage text-forest font-bold' : 'text-stone-muted'}`}
                title="Normal text"
              >
                A
              </button>
              <button
                type="button"
                onClick={() => setFontSize('large')}
                className={`px-2 py-1 rounded ${fontSize === 'large' ? 'bg-sage text-forest font-bold' : 'text-stone-muted'}`}
                title="Larger text"
              >
                A+
              </button>
            </div>

            <button
              type="button"
              onClick={() => toggleBookmark(article.id, 'article')}
              className={`p-2 rounded-lg border border-border-editorial dark:border-border-dark transition-colors ${
                isBookmarked ? 'bg-forest text-white' : 'bg-surface-light dark:bg-surface-dark text-stone-muted hover:text-ink'
              }`}
              title={isBookmarked ? 'Saved to reading list' : 'Bookmark article'}
            >
              <Bookmark className="w-3.5 h-3.5 fill-current" />
            </button>

            <button
              type="button"
              onClick={handleToggleFinished}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                isFinished
                  ? 'border-forest bg-sage/40 dark:bg-sage-dark/40 text-forest dark:text-forest-dark'
                  : 'border-border-editorial dark:border-border-dark bg-surface-light dark:bg-surface-dark text-stone-muted hover:text-ink'
              }`}
            >
              <CheckCircle className="w-3.5 h-3.5" />
              <span>{isFinished ? 'Finished' : 'Mark Read'}</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="p-2 rounded-lg border border-border-editorial dark:border-border-dark bg-surface-light dark:bg-surface-dark text-stone-muted hover:text-ink"
              title="Share / Copy Link"
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Reader Central Column (~700px width for supreme editorial reading comfort) */}
      <article className="max-w-[720px] mx-auto px-4 sm:px-6 pt-10 sm:pt-14 space-y-8">
        {/* Breadcrumb & Metadata */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-muted">
            <span className="text-forest dark:text-forest-dark">{article.category}</span>
            <span>·</span>
            <span>{article.readingTime} min read</span>
            <span>·</span>
            <span>Published {format(new Date(article.publishedAt), 'MMMM d, yyyy')}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-serif text-ink dark:text-ink-dark leading-[1.15] tracking-tight">
            {article.title}
          </h1>

          <p className="text-base sm:text-lg text-stone-muted dark:text-stone-dark leading-relaxed font-sans font-normal">
            {article.subtitle}
          </p>

          {/* Author Block */}
          <div className="flex items-center gap-3 pt-3 pb-6 border-b border-border-editorial dark:border-border-dark">
            <div className="w-10 h-10 rounded-full bg-forest dark:bg-forest-dark text-white flex items-center justify-center font-bold text-sm">
              {article.author.charAt(0)}
            </div>
            <div>
              <div className="text-xs font-bold text-ink dark:text-ink-dark">{article.author}</div>
              <div className="text-[11px] text-stone-muted">{article.authorRole}</div>
            </div>
          </div>
        </div>

        {/* Hero Cover Image */}
        <div className="rounded-2xl overflow-hidden border border-border-editorial dark:border-border-dark shadow-subtle">
          <img
            src={article.coverImage}
            alt={article.title}
            className="w-full h-80 object-cover"
          />
        </div>

        {/* Article Body */}
        <div className={`prose prose-stone dark:prose-invert max-w-none ${fontSizeClass} space-y-5 text-ink dark:text-ink-dark leading-relaxed`}>
          {article.body.split('\n\n').map((paragraph, idx) => {
            if (paragraph.startsWith('## ')) {
              return (
                <h2 key={idx} className="text-xl sm:text-2xl font-serif font-bold text-ink dark:text-ink-dark pt-6 mb-2">
                  {paragraph.replace('## ', '')}
                </h2>
              );
            }
            if (paragraph.startsWith('### ')) {
              return (
                <h3 key={idx} className="text-base sm:text-lg font-serif font-bold text-ink dark:text-ink-dark pt-4 mb-2">
                  {paragraph.replace('### ', '')}
                </h3>
              );
            }
            if (paragraph.startsWith('> ')) {
              return (
                <blockquote key={idx} className="border-l-4 border-forest dark:border-forest-dark pl-4 italic text-stone-muted dark:text-stone-dark my-4 bg-sage/20 dark:bg-sage-dark/20 py-2 rounded-r-lg">
                  {paragraph.replace('> ', '')}
                </blockquote>
              );
            }
            if (paragraph.startsWith('```')) {
              return (
                <pre key={idx} className="p-4 rounded-xl bg-black/5 dark:bg-white/5 border border-border-editorial dark:border-border-dark font-mono text-xs overflow-x-auto my-4">
                  <code>{paragraph.replace(/```/g, '')}</code>
                </pre>
              );
            }
            if (paragraph.startsWith('1. ') || paragraph.startsWith('- ')) {
              return (
                <div key={idx} className="pl-4 space-y-1 my-3">
                  {paragraph.split('\n').map((item, iIdx) => (
                    <div key={iIdx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-forest mt-2 shrink-0" />
                      <span>{item.replace(/^(\d+\.|\-)\s*/, '')}</span>
                    </div>
                  ))}
                </div>
              );
            }
            return <p key={idx}>{paragraph}</p>;
          })}
        </div>

        {/* Editorial Takeaways & Synthesis Box */}
        <div className="p-6 rounded-2xl bg-sage/30 dark:bg-sage-dark/30 border border-forest/20 space-y-4 my-8">
          <div className="flex items-center gap-2 text-xs font-bold text-forest dark:text-forest-dark uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-terracotta dark:text-terracotta-dark" />
            <span>Key Scientific Takeaways</span>
          </div>

          <ul className="space-y-2.5">
            {article.keyTakeaways.map((takeaway, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-ink dark:text-ink-dark leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-forest dark:bg-forest-dark mt-2 shrink-0" />
                <span>{takeaway}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Weekly Suggested Behavioral Experiment */}
        <div className="p-6 rounded-2xl bg-surface-light dark:bg-surface-dark border border-border-editorial dark:border-border-dark shadow-subtle space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-terracotta dark:text-terracotta-dark uppercase tracking-wider">
            <FlaskConical className="w-4 h-4" />
            <span>Recommended Weekly Experiment</span>
          </div>
          <p className="text-xs sm:text-sm text-ink dark:text-ink-dark leading-relaxed italic">
            "{article.weeklyExperiment}"
          </p>
        </div>

        {/* Practical Reflection Questions */}
        <div className="p-6 rounded-2xl bg-surface-light dark:bg-surface-dark border border-border-editorial dark:border-border-dark shadow-subtle space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-stone-muted dark:text-stone-dark uppercase tracking-wider">
            <HelpCircle className="w-4 h-4 text-forest dark:text-forest-dark" />
            <span>Personal Reflection Questions</span>
          </div>
          <div className="space-y-2">
            {article.practicalQuestions.map((q, idx) => (
              <div key={idx} className="p-3.5 rounded-xl bg-canvas-light dark:bg-canvas-dark border border-border-editorial dark:border-border-dark text-xs text-ink dark:text-ink-dark italic">
                "{q}"
              </div>
            ))}
          </div>
        </div>

        {/* Private Notes & Synthesis */}
        <div className="p-6 rounded-2xl bg-surface-light dark:bg-surface-dark border border-border-editorial dark:border-border-dark shadow-subtle space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-ink dark:text-ink-dark">
            <span className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-stone-muted" />
              <span>My Private Notes for This Article</span>
            </span>
            {!isEditingNotes && (
              <button
                type="button"
                onClick={() => {
                  setPersonalNotes(progress?.personalNotes || '');
                  setIsEditingNotes(true);
                }}
                className="text-forest hover:underline text-xs"
              >
                {progress?.personalNotes ? 'Edit' : 'Add Note'}
              </button>
            )}
          </div>

          {isEditingNotes ? (
            <div className="space-y-2">
              <textarea
                rows={3}
                value={personalNotes}
                onChange={(e) => setPersonalNotes(e.target.value)}
                placeholder="What resonated with you? How will you adapt this to your routine?"
                className="w-full p-3 rounded-lg border border-border-editorial dark:border-border-dark text-xs bg-transparent text-ink dark:text-ink-dark focus:outline-hidden"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditingNotes(false)}
                  className="px-3 py-1 text-xs text-stone-muted"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    savePersonalNote(article.id, 'article', personalNotes);
                    setIsEditingNotes(false);
                    showToast('Reading notes saved.');
                  }}
                  className="px-4 py-1 bg-forest text-white rounded text-xs font-semibold"
                >
                  Save Note
                </button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-stone-muted italic">
              {progress?.personalNotes || 'No private notes saved yet. Capture your reflections while reading.'}
            </p>
          )}
        </div>

        {/* Verified Primary Sources & Citations */}
        <div className="pt-6 border-t border-border-editorial dark:border-border-dark space-y-3">
          <h4 className="text-xs font-bold text-stone-muted uppercase tracking-wider">
            Verified Primary Research & Citations
          </h4>
          <div className="space-y-2">
            {article.sources.map((src, idx) => (
              <div key={idx} className="flex items-start gap-2 text-xs text-stone-muted">
                <span className="w-1.5 h-1.5 rounded-full bg-forest mt-1.5 shrink-0" />
                <div className="flex-1">
                  <span>{src.title} </span>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-forest dark:text-forest-dark hover:underline ml-1"
                  >
                    <span>View Primary Source</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </article>
    </div>
  );
};
