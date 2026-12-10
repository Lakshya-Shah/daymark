import { Article, Book, LearningPath, Habit, HabitLog, JournalEntry } from '../types';
import { subDays, format } from 'date-fns';

const today = new Date();
const todayStr = format(today, 'yyyy-MM-dd');

export const SEED_ARTICLES: Article[] = [
  {
    id: 'art-1',
    slug: 'science-of-habit-loops',
    title: 'The Cognitive Architecture of Habit Loops',
    subtitle: 'Why repetition alone is not enough—and how contextual cues encode automaticity in the striatum.',
    author: 'Dr. Elena Vance',
    authorRole: 'Cognitive Neuroscientist & Behavioral Researcher',
    category: 'Behavior & Psychology',
    tags: ['neuroscience', 'automaticity', 'context-cues'],
    summary: 'A deep examination into how neurological contextual associations turn deliberate, effortful tasks into low-friction automatic behaviors.',
    body: `## The Myth of Pure Repetition

For decades, popular self-help culture suggested that performing an action repeatedly was all that was needed to form a habit. However, contemporary neurobiology from researchers such as Dr. Wendy Wood at USC reveals a far more nuanced picture: **automaticity depends fundamentally on context-response associations, not merely frequency.**

When an action is initiated consciously, the prefrontal cortex burns significant glucose weighing tradeoffs, monitoring outcomes, and resisting immediate distractions. As an action is performed repeatedly in an identical environmental context—surrounded by stable cues such as time of day, preceding location, and sensory triggers—the cognitive control shifts from the prefrontal cortex to the dorsal striatum.

### The Role of Stable Anchors

A stable context acts as a neurological catalyst. If you attempt to meditate "sometime in the afternoon," your brain must continuously evaluate whether *now* is the ideal moment. Conversely, if meditation is tethered to an unshakeable anchor—such as "immediately after closing my laptop for the lunch hour"—the sensory cue triggers the behavioral cascade without demanding executive decision-making.

> "Habits are mental shortcuts learned from experience. When the context remains predictable, the cognitive burden of decision-making drops to near zero."
> — *Wendy Wood & Dennis Rünger (2016)*

### Reducing Friction Before Relying on Willpower

Willpower is an exhaustible executive resource prone to ego depletion, stress, and fatigue. Sustainable habit design focuses on shaping the immediate physical environment so that the desirable behavior requires fewer micro-decisions than the undesirable alternative.

By lowering the initiation barrier—such as setting reading material directly on top of your closed notebook the night before—you remove the friction that frequently derails good intentions.`,
    keyTakeaways: [
      'Automaticity is encoded in the dorsal striatum through stable contextual associations, not frequency alone.',
      'Willpower is vulnerable to fatigue; environmental architecture is permanent and consistent.',
      'Tethering new behaviors to established daily anchors removes the mental friction of choosing when to act.'
    ],
    practicalQuestions: [
      'What is one habit you struggle to keep, and is its current trigger vague or anchor-specific?',
      'How can you rearrange your immediate physical space tonight to reduce initiation friction tomorrow morning?'
    ],
    weeklyExperiment: 'Pick one habit this week and attach it to an exact existing sensory trigger: "When [Existing Event Occurs], I will immediately [Small Habit]." Track whether follow-through becomes smoother over five consecutive days.',
    readingTime: 6,
    coverImage: 'https://images.unsplash.com/photo-1507842229451-79b1be8868c2?auto=format&fit=crop&w=1200&q=80',
    sources: [
      {
        title: 'Wood, W., & Rünger, D. (2016). Psychology of Habit. Annual Review of Psychology, 67, 289-314.',
        url: 'https://www.annualreviews.org/doi/10.1146/annurev-psych-122414-033417',
        verified: true,
      },
      {
        title: 'Graybiel, A. M. (2008). Habits, rituals, and the evaluative brain. Annual Review of Neuroscience, 31, 359-387.',
        url: 'https://www.annualreviews.org/doi/10.1146/annurev.neuro.29.051605.112851',
        verified: true,
      }
    ],
    status: 'published',
    publishedAt: '2026-10-18T10:00:00Z',
    createdAt: '2026-10-18T10:00:00Z',
    updatedAt: '2026-10-18T10:00:00Z',
  },
  {
    id: 'art-2',
    slug: 'implementation-intentions-research',
    title: 'Implementation Intentions: Why "When X, Then Y" Triples Follow-Through',
    subtitle: 'Peter Gollwitzer’s classic meta-analyses demonstrate how proactive contingencies bypass motivational hesitation.',
    author: 'Marcus Chen',
    authorRole: 'Behavioral Systems Designer',
    category: 'Habit Formation',
    tags: ['implementation-intentions', 'psychology', 'planning'],
    summary: 'Discover the exact linguistic and mental framing that converts vague aspirational goals into concrete, situational action plans.',
    body: `## The Intention-Behavior Gap

Most people do not fail to achieve their personal goals due to lack of desire. They fail because of what psychologists term the **intention-behavior gap**: knowing what one wishes to accomplish, yet failing to initiate action when the critical opportunity arises.

In 1999, psychologist Peter Gollwitzer published foundational research on *implementation intentions*—a simple yet profound mental formulation that specifies the exact *where*, *when*, and *how* of an action:

\`\`\`
If situation X arises, then I will perform goal-directed response Y.
\`\`\`

### Meta-Analytic Evidence

Over 90 empirical studies involving thousands of participants demonstrated that creating an implementation intention yields a medium-to-large effect size (d = 0.65) on goal attainment compared to goal intentions alone ("I intend to read more").

By pre-committing to a specific situational cue, you delegate the initiation of the action to the environment. The cue seizes attention automatically, and the planned response is activated swiftly with minimal conscious deliberation.

### Designing Obstacle Contingencies (WOOP)

Professor Gabriele Oettingen expanded upon this with the **Mental Contrasting with Implementation Intentions (MCII)** model, often popularized as WOOP (Wish, Outcome, Obstacle, Plan):

1. **Wish:** Define the specific routine.
2. **Outcome:** Visualize the qualitative satisfaction.
3. **Obstacle:** Anticipate the exact internal obstacle (fatigue, notification distractions, sluggishness).
4. **Plan:** "If [Obstacle occurs], then I will [Counter-action]."`,
    keyTakeaways: [
      'Goal intentions ("I will do X") have low reliability compared to implementation intentions ("When X, I will Y").',
      'Pre-deciding the exact situational cue offloads initiation friction from working memory to environmental triggers.',
      'Anticipating obstacles with conditional "if-then" plans dramatically shields focus from derailment.'
    ],
    practicalQuestions: [
      'What specific daily obstacle most consistently derails your evening habits?',
      'How would you formulate an "If [Obstacle], Then [Response]" backup plan for that friction?'
    ],
    weeklyExperiment: 'Write an implementation intention on an index card for your most challenging habit: "After I [existing anchor], I will [habit] in [location]." Place it where you will see it at the trigger moment.',
    readingTime: 5,
    coverImage: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80',
    sources: [
      {
        title: 'Gollwitzer, P. M. (1999). Implementation intentions: Strong effects of simple plans. American Psychologist, 54(7), 493-503.',
        url: 'https://psycnet.apa.org/record/1999-05658-004',
        verified: true,
      },
      {
        title: 'Oettingen, G. (2014). Rethinking Positive Thinking: Inside the New Science of Motivation. Current.',
        url: 'https://woopmylife.org/en/science',
        verified: true,
      }
    ],
    status: 'published',
    publishedAt: '2026-10-20T08:30:00Z',
    createdAt: '2026-10-20T08:30:00Z',
    updatedAt: '2026-10-20T08:30:00Z',
  },
  {
    id: 'art-3',
    slug: 'streak-psychology-and-grace',
    title: 'Streak Psychology: When Consistency Empowers and When It Backfires',
    subtitle: 'Why the all-or-nothing mindset causes habit abandonment—and how thoughtful tracking preserves long-term momentum.',
    author: 'David K. Morales',
    authorRole: 'Product UX & Cognitive Psychologist',
    category: 'Motivation & Consistency',
    tags: ['streaks', 'motivation', 'burnout-prevention'],
    summary: 'An honest critique of gamified streaks, and how elastic habits and forgiveness rules build lifelong consistency without anxiety.',
    body: `## The Double-Edged Sword of Streaks

Streaks are one of the most widespread mechanisms in modern digital software. When you are on day 14 of an uninterrupted streak, loss aversion keeps you engaged: the thought of resetting to day 0 provides an extra surge of motivation on days when willpower is low.

However, clinical and behavioral research indicates that rigid streaks often carry a dangerous side effect: **the "what-the-hell" effect (counterregulatory behavior)**. When an unexpected life event, sickness, or travel forces a user to miss a single day, the psychological rupture of seeing a streak drop to zero frequently leads to complete habit abandonment.

### The Power of "Never Miss Twice"

In practice, high performers do not avoid all interruptions; rather, they practice rapid recovery. As behavioral author James Clear points out, missing one day is an accident; missing two is the start of a new, opposing habit.

At Daymark, our philosophy is anchored in **scheduled consistency** rather than punitive daily tallies:
- Rest days are recognized as essential components of health.
- A missed check-in is an invitation for gentle diagnostic reflection, not guilt or shame.
- Weekly consistency rates (e.g. 85% across the month) provide a far more honest picture of character than a brittle daily streak.`,
    keyTakeaways: [
      'Rigid daily streaks create fragile motivation vulnerable to the "what-the-hell" abandonment effect.',
      'Elastic habits that accommodate rest days and planned recovery lead to longer multi-year retention.',
      'Track cumulative consistency alongside streaks to reward resilience over mechanical perfection.'
    ],
    practicalQuestions: [
      'Have you ever abandoned a healthy routine because you missed a day and felt like you failed?',
      'How would your relationship with consistency change if you measured success by your weekly rhythm rather than an unbroken streak?'
    ],
    weeklyExperiment: 'Commit to the "Never Miss Twice" rule this week. If you miss a scheduled session, consciously forgive yourself, identify the friction, and ensure you perform at least a two-minute version the following day.',
    readingTime: 5,
    coverImage: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1200&q=80',
    sources: [
      {
        title: 'Polivy, J., & Herman, C. P. (1985). Dieting and binging: A causal analysis. American Psychologist, 40(2), 193-201.',
        url: 'https://psycnet.apa.org/record/1985-18873-001',
        verified: true,
      }
    ],
    status: 'published',
    publishedAt: '2026-10-22T14:00:00Z',
    createdAt: '2026-10-22T14:00:00Z',
    updatedAt: '2026-10-22T14:00:00Z',
  }
];

export const SEED_BOOKS: Book[] = [
  {
    id: 'book-1',
    slug: 'atomic-habits-james-clear',
    title: 'Atomic Habits',
    authors: ['James Clear'],
    publisher: 'Avery (Penguin Random House)',
    publicationYear: 2018,
    isbnWhenVerified: '978-0735211292',
    coverImage: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
    description: 'An Easy & Proven Way to Build Good Habits & Break Bad Ones. A comprehensive, actionable framework based on cognitive psychology and behavioral design.',
    originalSummary: 'Clear synthesizes decades of behavioral research into the Four Laws of Behavior Change: make it obvious, make it attractive, make it easy, and make it satisfying. He emphasizes that true habit change is identity change—focusing not on what you want to achieve, but on the type of person you wish to become.',
    whyUseful: 'Provides the cleanest practical toolkit for diagnosing why a habit fails at each stage of execution and how to systematically engineer your environment for effortless consistency.',
    keyIdeas: [
      'Identity-based habits: Focus on casting votes for the identity you wish to embody.',
      'The Four Laws of Behavior Change: Obvious, Attractive, Easy, Satisfying.',
      'The Two-Minute Rule: When you start a new habit, it should take less than two minutes to do.',
      'Environment is the invisible hand that shapes human behavior.'
    ],
    learningQuestions: [
      'What identity does your most important daily habit cast a vote for?',
      'How can you scale your priority habit down to a 2-minute version for low-energy days?'
    ],
    topics: ['Habit Formation', 'Identity', 'Systems Thinking', 'Behavioral Psychology'],
    officialLinks: [
      { label: 'Official Author Website', url: 'https://jamesclear.com/atomic-habits' },
      { label: 'Penguin Random House', url: 'https://www.penguinrandomhouse.com/books/560848/atomic-habits-by-james-clear/' }
    ],
    status: 'published',
    createdAt: '2026-10-15T00:00:00Z',
    updatedAt: '2026-10-15T00:00:00Z',
  },
  {
    id: 'book-2',
    slug: 'tiny-habits-bj-fogg',
    title: 'Tiny Habits',
    authors: ['BJ Fogg, PhD'],
    publisher: 'Mariner Books',
    publicationYear: 2019,
    isbnWhenVerified: '978-0358003328',
    coverImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80',
    description: 'The Small Changes That Change Everything. Grounded in 20 years of research by the founder of the Stanford Behavior Design Lab.',
    originalSummary: 'Dr. Fogg presents the Fogg Behavior Model: Behavior happens when Motivation, Ability, and a Prompt converge at the same moment (B=MAP). He proves that relying on high motivation is a trap, because motivation is volatile. By keeping the behavior tiny and attaching it to an existing Anchor, anyone can build consistent routines effortlessly.',
    whyUseful: 'Solves the failure mode of being overly ambitious when starting out. Teaches the recipe formula: "After I [Anchor], I will [Tiny Habit]. Then I celebrate immediately."',
    keyIdeas: [
      'Fogg Behavior Model: B = MAP (Motivation, Ability, Prompt).',
      'The Anchor Moment: Tie the new behavior to an established daily routine that already exists.',
      'The Power of Celebration: Emotions create habits; immediate self-affirmation releases dopamine to encode the routine.',
      'Grow naturally: A tiny seed planted in good soil expands organically without strain.'
    ],
    learningQuestions: [
      'Which daily anchor in your routine never fails (brushing teeth, boiling kettle, sitting at desk)?',
      'What is an absurdly tiny version of your goal that takes under 30 seconds?'
    ],
    topics: ['Behavior Design', 'Stanford Research', 'Anchors', 'Emotional Reinforcement'],
    officialLinks: [
      { label: 'Tiny Habits Official Site', url: 'https://tinyhabits.com' },
      { label: 'Stanford Behavior Design Lab', url: 'https://behaviordesign.stanford.edu' }
    ],
    status: 'published',
    createdAt: '2026-10-15T00:00:00Z',
    updatedAt: '2026-10-15T00:00:00Z',
  },
  {
    id: 'book-3',
    slug: 'deep-work-cal-newport',
    title: 'Deep Work',
    authors: ['Cal Newport'],
    publisher: 'Grand Central Publishing',
    publicationYear: 2016,
    isbnWhenVerified: '978-1455586691',
    coverImage: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80',
    description: 'Rules for Focused Success in a Distracted World. A rigorous manifesto on the economic and cognitive necessity of sustained focus.',
    originalSummary: 'Newport argues that the ability to perform deep work—professional activities performed in a state of distraction-free concentration that push your cognitive capabilities to their limit—is becoming increasingly rare at the exact same time it is becoming increasingly valuable in our modern economy.',
    whyUseful: 'Essential for knowledge workers, researchers, and creators looking to build daily routines around uninterrupted blocks of high-leverage cognitive focus.',
    keyIdeas: [
      'Deep Work vs. Shallow Work: Distinguish high-value focus from logistical communication.',
      'Attention Residue: Multitasking leaves cognitive fragments that impair problem solving.',
      'Ritualize the process: Schedule time blocks in advance rather than waiting for inspiration.',
      'Embrace boredom: Train your brain to resist instant digital gratification.'
    ],
    learningQuestions: [
      'How many hours of truly distraction-free deep work do you achieve on an average weekday?',
      'What boundary can you set around communication tools during your morning focus window?'
    ],
    topics: ['Focus & Attention', 'Productivity', 'Cognitive Ergonomics', 'Creativity'],
    officialLinks: [
      { label: 'Cal Newport Official Website', url: 'https://calnewport.com/books/deep-work/' }
    ],
    status: 'published',
    createdAt: '2026-10-15T00:00:00Z',
    updatedAt: '2026-10-15T00:00:00Z',
  },
  {
    id: 'book-4',
    slug: 'indistractable-nir-eyal',
    title: 'Indistractable',
    authors: ['Nir Eyal'],
    publisher: 'BenBella Books',
    publicationYear: 2019,
    isbnWhenVerified: '978-1948836531',
    coverImage: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=800&q=80',
    description: 'How to Control Your Attention and Choose Your Life. A behavioral model for understanding and conquering internal and external distractions.',
    originalSummary: 'Eyal uncovers the truth about distraction: distraction is not caused by technology, but by our desire to escape internal emotional discomfort. By understanding internal triggers, making time for traction, hacking back external triggers, and making pre-commitments, you take control of your time.',
    whyUseful: 'Helps pinpoint why we break our own daily promises and how to structure calendar time-boxing to defend our habits.',
    keyIdeas: [
      'Traction vs. Distraction: Traction draws you toward what you truly value; distraction pulls you away.',
      'Root cause: Most distraction is an unhealthy response to discomfort (boredom, stress, anxiety).',
      'Timeboxing: You cannot call something a distraction unless you know what it distracted you from.',
      'Pre-commitments: Use effort and price pacts to prevent impulsive derailment.'
    ],
    learningQuestions: [
      'What uncomfortable sensation do you typically experience right before you abandon a focused habit?',
      'Have you time-boxed your priority routines on your calendar, or are they left floating?'
    ],
    topics: ['Attention', 'Habit Psychology', 'Time Management', 'Emotional Regulation'],
    officialLinks: [
      { label: 'Nir and Far Books', url: 'https://www.nirandfar.com/indistractable/' }
    ],
    status: 'published',
    createdAt: '2026-10-15T00:00:00Z',
    updatedAt: '2026-10-15T00:00:00Z',
  }
];

export const SEED_LEARNING_PATHS: LearningPath[] = [
  {
    id: 'path-1',
    slug: 'build-first-consistent-routine',
    title: 'Build Your First Consistent Routine',
    outcome: 'Learn how to construct a sustainable, low-friction daily routine by anchoring tiny habits to existing rituals.',
    estimatedTime: '2 weeks · 10 mins/day',
    category: 'Habit Formation',
    coverImage: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1000&q=80',
    lessons: [
      {
        id: 'p1-l1',
        title: 'Step 1: The Anchor Audit',
        summary: 'Catalog your unbreakable daily anchors—morning coffee, walking the dog, shutting your laptop—to find fertile ground for new habits.',
        readingType: 'article',
        readingId: 'art-1',
        estimatedMinutes: 6,
        actionHabitSuggestion: {
          title: 'Review today’s 3 priorities',
          category: 'focus',
          trackingType: 'binary',
          targetValue: 1,
          preferredTime: 'morning',
          implementationIntention: 'After I sit down at my desk with my first drink, I will write down my 3 non-negotiable priorities.'
        }
      },
      {
        id: 'p1-l2',
        title: 'Step 2: Shrinking the Initiation Threshold',
        summary: 'Discover how reducing a habit to a 2-minute starter version prevents executive burnout on busy days.',
        readingType: 'book_overview',
        readingId: 'book-2',
        estimatedMinutes: 8,
        actionHabitSuggestion: {
          title: 'Read for 10 minutes',
          category: 'reading',
          trackingType: 'duration',
          targetValue: 10,
          targetUnit: 'minutes',
          preferredTime: 'morning',
          implementationIntention: 'After I pour my morning coffee, I will open my book and read for 10 minutes.'
        }
      },
      {
        id: 'p1-l3',
        title: 'Step 3: Creating If-Then Contingencies',
        summary: 'Anticipate schedule interruptions and create explicit contingency plans using implementation intentions.',
        readingType: 'article',
        readingId: 'art-2',
        estimatedMinutes: 5,
      },
      {
        id: 'p1-l4',
        title: 'Step 4: Grace, Elasticity, and Resilience',
        summary: 'Embrace the "Never Miss Twice" philosophy and learn why scheduled rest days strengthen long-term adherence.',
        readingType: 'article',
        readingId: 'art-3',
        estimatedMinutes: 5,
      }
    ],
    finalReflectionPrompt: 'Which anchor ritual became your most reliable trigger, and how will you protect this space as your routine grows?',
    status: 'published',
    createdAt: '2026-10-15T00:00:00Z',
    updatedAt: '2026-10-15T00:00:00Z',
  },
  {
    id: 'path-2',
    slug: 'deep-focus-protocol',
    title: 'The Deep Focus Protocol',
    outcome: 'Eliminate attention fragmentation, master cognitive energy, and protect dedicated daily blocks of creative deep work.',
    estimatedTime: '3 weeks · 15 mins/day',
    category: 'Focus & Attention',
    coverImage: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1000&q=80',
    lessons: [
      {
        id: 'p2-l1',
        title: 'Lesson 1: Diagnosing Attention Residue',
        summary: 'Understand the neurochemistry of distraction and how rapid context-switching leaves cognitive residue.',
        readingType: 'book_overview',
        readingId: 'book-3',
        estimatedMinutes: 10,
        actionHabitSuggestion: {
          title: '25-minute uninterrupted sprint',
          category: 'focus',
          trackingType: 'duration',
          targetValue: 25,
          targetUnit: 'minutes',
          preferredTime: 'morning',
          implementationIntention: 'After I silence my phone notifications, I will complete a 25-minute deep work sprint.'
        }
      },
      {
        id: 'p2-l2',
        title: 'Lesson 2: Taming Internal Distraction Triggers',
        summary: 'Explore how physical and mental discomfort triggers reflexive tab switching—and how to ride the urge.',
        readingType: 'book_overview',
        readingId: 'book-4',
        estimatedMinutes: 8,
      }
    ],
    finalReflectionPrompt: 'What changed in the depth and quality of your work when you shielded your mornings from immediate digital triage?',
    status: 'published',
    createdAt: '2026-10-15T00:00:00Z',
    updatedAt: '2026-10-15T00:00:00Z',
  }
];

export const INITIAL_HABITS: Habit[] = [
  {
    id: 'habit-starter-1',
    userId: 'default-user',
    title: 'Morning Mindful Reflection',
    description: 'Ground attention with 5 minutes of quiet breathing or journaling before checking devices.',
    category: 'mindfulness',
    icon: 'sparkles',
    color: '#315C45',
    trackingType: 'duration',
    targetValue: 5,
    targetUnit: 'minutes',
    scheduleConfig: {
      type: 'daily',
      daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    },
    preferredTime: 'morning',
    startDate: format(subDays(today, 14), 'yyyy-MM-dd'),
    implementationIntention: 'After I finish brushing my teeth, I will sit on my chair for 5 mindful minutes.',
    status: 'active',
    createdAt: subDays(today, 14).toISOString(),
    updatedAt: subDays(today, 14).toISOString(),
  },
  {
    id: 'habit-starter-2',
    userId: 'default-user',
    title: 'Read Non-Fiction & Research',
    description: 'Engage with books, science papers, or curated essays to expand mental models.',
    category: 'reading',
    icon: 'book-open',
    color: '#C8795A',
    trackingType: 'quantity',
    targetValue: 15,
    targetUnit: 'pages',
    scheduleConfig: {
      type: 'daily',
      daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    },
    preferredTime: 'morning',
    startDate: format(subDays(today, 20), 'yyyy-MM-dd'),
    implementationIntention: 'After I sit down with my morning coffee, I will read 15 pages.',
    status: 'active',
    createdAt: subDays(today, 20).toISOString(),
    updatedAt: subDays(today, 20).toISOString(),
  },
  {
    id: 'habit-starter-3',
    userId: 'default-user',
    title: 'Deep Focus Sprint',
    description: 'A 25-minute single-task work sprint with all messaging notifications silenced.',
    category: 'focus',
    icon: 'target',
    color: '#315C45',
    trackingType: 'duration',
    targetValue: 25,
    targetUnit: 'minutes',
    scheduleConfig: {
      type: 'custom',
      daysOfWeek: [1, 2, 3, 4, 5], // Mon to Fri
    },
    preferredTime: 'afternoon',
    startDate: format(subDays(today, 12), 'yyyy-MM-dd'),
    implementationIntention: 'After I clear my lunch dishes, I will launch my focus sprint.',
    status: 'active',
    createdAt: subDays(today, 12).toISOString(),
    updatedAt: subDays(today, 12).toISOString(),
  },
  {
    id: 'habit-starter-4',
    userId: 'default-user',
    title: 'Hydrate & Afternoon Walk',
    description: 'Step outside for daylight exposure, fresh air, and drink a tall glass of water.',
    category: 'health',
    icon: 'footprints',
    color: '#74786F',
    trackingType: 'quantity',
    targetValue: 8,
    targetUnit: 'glasses',
    scheduleConfig: {
      type: 'daily',
      daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    },
    preferredTime: 'afternoon',
    startDate: format(subDays(today, 10), 'yyyy-MM-dd'),
    implementationIntention: 'When my afternoon energy dips, I will drink a glass of water and walk outside.',
    status: 'active',
    createdAt: subDays(today, 10).toISOString(),
    updatedAt: subDays(today, 10).toISOString(),
  },
  {
    id: 'habit-starter-5',
    userId: 'default-user',
    title: 'Evening Daymark Journal',
    description: 'Record one lesson learned, one win, and set tomorrow’s intention.',
    category: 'routine',
    icon: 'pen-tool',
    color: '#C8795A',
    trackingType: 'binary',
    targetValue: 1,
    scheduleConfig: {
      type: 'daily',
      daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
    },
    preferredTime: 'evening',
    startDate: format(subDays(today, 14), 'yyyy-MM-dd'),
    implementationIntention: 'After I plug my phone in to charge across the room, I will open Daymark journal.',
    status: 'active',
    createdAt: subDays(today, 14).toISOString(),
    updatedAt: subDays(today, 14).toISOString(),
  }
];

// Pre-fill realistic historical logs for the last 14 days so analytics and heatmaps immediately show genuine data
export function generateSeedLogs(): HabitLog[] {
  const logs: HabitLog[] = [];
  
  INITIAL_HABITS.forEach(habit => {
    // Generate records for the past 14 days
    for (let i = 14; i >= 0; i--) {
      const d = subDays(today, i);
      const dStr = format(d, 'yyyy-MM-dd');
      const dayOfWeek = d.getDay();

      // Check if habit is scheduled
      if (habit.scheduleConfig.type === 'custom') {
        if (!habit.scheduleConfig.daysOfWeek.includes(dayOfWeek)) {
          continue; // rest day
        }
      }

      // Simulate realistic consistency: ~80% completion rate
      const shouldComplete = (i % 5 !== 0) || (i === 0 && habit.id === 'habit-starter-1');
      if (shouldComplete) {
        logs.push({
          id: `log-${habit.id}-${dStr}`,
          userId: 'default-user',
          habitId: habit.id,
          localDate: dStr,
          completionStatus: 'completed',
          recordedValue: habit.targetValue,
          note: i === 0 ? 'Started the day with calm clarity.' : undefined,
          completedAt: new Date(d.setHours(9, 30, 0, 0)).toISOString(),
          createdAt: d.toISOString(),
          updatedAt: d.toISOString(),
        });
      } else if (i % 6 === 0 && habit.trackingType === 'quantity') {
        // Partial quantity log
        logs.push({
          id: `log-${habit.id}-${dStr}`,
          userId: 'default-user',
          habitId: habit.id,
          localDate: dStr,
          completionStatus: 'partial',
          recordedValue: Math.floor(habit.targetValue / 2),
          note: 'Partial session completed.',
          completedAt: new Date(d.setHours(11, 0, 0, 0)).toISOString(),
          createdAt: d.toISOString(),
          updatedAt: d.toISOString(),
        });
      }
    }
  });

  return logs;
}

export const INITIAL_JOURNAL_ENTRIES: JournalEntry[] = [
  {
    id: 'journal-1',
    userId: 'default-user',
    localDate: todayStr,
    title: 'Morning Clarity & Small Steps',
    content: 'Felt calm and present during my reading this morning. It is remarkable how placing the physical book directly beside my notebook reduces the impulse to check email immediately upon waking. The smaller step made all the difference.',
    prompt: 'What made today easier?',
    linkedHabitId: 'habit-starter-2',
    mood: 'calm',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'journal-2',
    userId: 'default-user',
    localDate: format(subDays(today, 2), 'yyyy-MM-dd'),
    title: 'Diagnosing the Afternoon Energy Dip',
    content: 'Noticed that around 3 PM my focus dropped significantly. Instead of forcing willpower, taking a brisk 10-minute walk outside restored mental bandwidth. Moving forward, I will protect the afternoon walk as an energy reset rather than an optional chore.',
    prompt: 'What is one small adjustment I can try tomorrow?',
    linkedHabitId: 'habit-starter-4',
    mood: 'thoughtful',
    createdAt: subDays(today, 2).toISOString(),
    updatedAt: subDays(today, 2).toISOString(),
  }
];
