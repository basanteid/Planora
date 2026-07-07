import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, Layers, Layout, Palette, Cpu, FolderTree, Database, GitBranch, Clock, Search, ChevronRight } from 'lucide-react';

const sections = [
  { id: 'overview', label: 'Product Overview', icon: BookOpen },
  { id: 'features', label: 'Features', icon: Layers },
  { id: 'pages', label: 'Pages Reference', icon: Layout },
  { id: 'design', label: 'Design System', icon: Palette },
  { id: 'tech', label: 'Tech Stack', icon: Cpu },
  { id: 'architecture', label: 'Architecture', icon: FolderTree },
  { id: 'data', label: 'Data Models', icon: Database },
  { id: 'flows', label: 'User Flows', icon: GitBranch },
  { id: 'changelog', label: 'Changelog', icon: Clock },
];

// ── Overview ──
const OverviewSection = () => (
  <div>
    <h2 className="text-2xl font-bold text-foreground mb-4">Product Overview</h2>
    <div className="space-y-6 text-sm text-muted-foreground leading-relaxed">
      <div className="rounded-2xl border border-border bg-card p-6">
        <h3 className="text-lg font-semibold text-foreground mb-3">The Problem</h3>
        <p>Modern professionals, students, and freelancers juggle multiple disconnected tools — Trello for tasks, Google Calendar for scheduling, Notion for notes, spreadsheets for clients, Toggl for time tracking. This fragmentation causes context switching, missed deadlines, and lost productivity.</p>
      </div>
      <div className="rounded-2xl border border-border bg-card p-6">
        <h3 className="text-lg font-semibold text-foreground mb-3">The Solution</h3>
        <p>Planora is a unified work management platform combining project tracking, task management, client CRM, appointment scheduling, and analytics into one workspace-based environment. Everything is interconnected — projects link to clients, tasks have dependencies and time tracking, and milestones feed into deadlines.</p>
      </div>
      <div className="rounded-2xl border border-border bg-card p-6">
        <h3 className="text-lg font-semibold text-foreground mb-3">Core Concept: Workspaces</h3>
        <p className="mb-3">Every piece of data lives within an isolated Workspace. Users can create multiple workspaces for different contexts:</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {['Freelance', 'Development', 'Study', 'Business', 'Personal'].map(t => (
            <span key={t} className="px-3 py-1.5 rounded-full bg-accent text-accent-foreground text-xs font-medium text-center">{t}</span>
          ))}
        </div>
      </div>
      <div className="rounded-2xl border border-border bg-card p-6">
        <h3 className="text-lg font-semibold text-foreground mb-3">Target Audience</h3>
        <div className="grid gap-3">
          {[
            { emoji: '🎓', who: 'Students', desc: 'Subjects, assignments, study schedules, and exam deadlines' },
            { emoji: '💼', who: 'Freelancers', desc: 'Multiple clients, project tracking, time logging, invoicing prep' },
            { emoji: '🛠️', who: 'Developers', desc: 'Sprint management, Kanban boards, task dependencies, milestones' },
            { emoji: '📊', who: 'Professionals', desc: 'Client engagements, meetings, deadline monitoring, reports' },
          ].map(a => (
            <div key={a.who} className="flex items-start gap-3">
              <span className="text-xl">{a.emoji}</span>
              <div><span className="font-semibold text-foreground">{a.who}</span> — <span>{a.desc}</span></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

// ── Features ──
const featureGroups = [
  { title: 'Authentication', items: ['Email/password registration and login', 'Persistent sessions via Zustand + localStorage', 'Change password & delete account'] },
  { title: 'Workspaces', items: ['Create unlimited workspaces (5 types)', 'Isolated data per workspace', 'Cascade delete removes all child entities', 'Workspace switching via sidebar'] },
  { title: 'Dashboard', items: ['Stat cards: Tasks Today, In Progress, Completed, Overdue', 'Productivity chart (Recharts)', 'Calendar widget with event dots', 'Draggable day detail floating card', 'Quick Add FAB with speed dial'] },
  { title: 'Projects', items: ['Full CRUD with status tracking (Active/Completed/On Hold)', 'Link projects to clients', 'Milestone system with ordered status tracking'] },
  { title: 'Tasks', items: ['List view & Kanban board (dnd-kit)', 'Priority levels: Low, Medium, High', 'Task dependencies (blocked by)', 'Time tracking with start/stop timer', 'Comments on tasks', 'Deadline warnings'] },
];

const FeaturesSection = () => (
  <div>
    <h2 className="text-2xl font-bold text-foreground mb-4">Features</h2>
    <div className="grid gap-4">
      {featureGroups.map(g => (
        <div key={g.title} className="rounded-2xl border border-border bg-card p-5">
          <h3 className="text-base font-semibold text-foreground mb-3">{g.title}</h3>
          <ul className="space-y-1.5">
            {g.items.map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  </div>
);

// ── Pages ──
const pages = [
  { route: '/login', name: 'Login', desc: 'Email/password authentication' },
  { route: '/register', name: 'Register', desc: 'New user account creation' },
  { route: '/onboarding', name: 'Onboarding', desc: '3-step guided setup wizard' },
  { route: '/dashboard', name: 'Dashboard', desc: 'Central hub with stats, charts, calendar' },
  { route: '/workspaces', name: 'Workspaces', desc: 'List and manage workspaces' },
  { route: '/projects', name: 'Projects', desc: 'Project management with milestones' },
  { route: '/tasks', name: 'Tasks', desc: 'List + Kanban task management' },
  { route: '/deadlines', name: 'Deadlines', desc: 'Unified deadline aggregation view' },
  { route: '/settings', name: 'Settings', desc: 'Theme, notifications, account' },
  { route: '/profile', name: 'Profile', desc: 'User profile and stats' },
  { route: '/docs', name: 'Documentation', desc: 'This page (not in sidebar)' },
];

const PagesSection = () => (
  <div>
    <h2 className="text-2xl font-bold text-foreground mb-4">Pages Reference</h2>
    <div className="rounded-2xl border border-border bg-card overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-accent/50">
            <th className="text-left p-3 font-semibold text-foreground">Route</th>
            <th className="text-left p-3 font-semibold text-foreground">Page</th>
            <th className="text-left p-3 font-semibold text-foreground hidden sm:table-cell">Description</th>
          </tr>
        </thead>
        <tbody>
          {pages.map((p, i) => (
            <tr key={p.route} className={i % 2 === 0 ? '' : 'bg-accent/20'}>
              <td className="p-3 font-mono text-xs text-primary">{p.route}</td>
              <td className="p-3 font-medium text-foreground">{p.name}</td>
              <td className="p-3 text-muted-foreground hidden sm:table-cell">{p.desc}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

// ── Design System ──
const colorTokens = [
  { token: '--background', light: '263 100% 98%', desc: 'Page backgrounds' },
  { token: '--foreground', light: '263 83% 15%', desc: 'Primary text' },
  { token: '--primary', light: '263 70% 50%', desc: 'Buttons, CTAs' },
  { token: '--accent', light: '263 100% 96%', desc: 'Hover states' },
  { token: '--muted', light: '263 14% 96%', desc: 'Muted backgrounds' },
  { token: '--destructive', light: '0 84% 60%', desc: 'Errors, danger' },
  { token: '--border', light: '263 80% 94%', desc: 'Borders' },
  { token: '--sidebar-background', light: '263 83% 15%', desc: 'Sidebar bg' },
];

const DesignSection = () => (
  <div>
    <h2 className="text-2xl font-bold text-foreground mb-4">Design System</h2>
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-card p-5">
        <h3 className="text-base font-semibold text-foreground mb-3">Brand</h3>
        <p className="text-sm text-muted-foreground mb-2">Logo: Fluid cursive "P" with gradient <code className="px-1.5 py-0.5 rounded bg-accent text-xs font-mono">#00E5B0 → #0055FF</code></p>
        <p className="text-sm text-muted-foreground">Font: Inter (Google Fonts) with system-ui fallbacks</p>
      </div>
      <div className="rounded-2xl border border-border bg-card p-5">
        <h3 className="text-base font-semibold text-foreground mb-3">Color Tokens (HSL)</h3>
        <div className="space-y-2">
          {colorTokens.map(c => (
            <div key={c.token} className="flex items-center gap-3 text-sm">
              <div className="w-8 h-8 rounded-lg border border-border shrink-0" style={{ background: `hsl(${c.light})` }} />
              <code className="font-mono text-xs text-primary w-48 shrink-0">{c.token}</code>
              <span className="text-muted-foreground">{c.desc}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-2xl border border-border bg-card p-5">
        <h3 className="text-base font-semibold text-foreground mb-3">Typography Scale</h3>
        <div className="space-y-2 text-sm text-muted-foreground">
          {[['H1', '28px / 700'], ['H2', '24px / 700'], ['H3', '20px / 600'], ['Body', '14px / 400'], ['Small', '12px / 400']].map(([level, spec]) => (
            <div key={level} className="flex gap-3">
              <span className="font-semibold text-foreground w-12">{level}</span>
              <span className="font-mono text-xs">{spec}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-2xl border border-border bg-card p-5">
        <h3 className="text-base font-semibold text-foreground mb-3">Border Radius</h3>
        <p className="text-sm text-muted-foreground">Base: <code className="px-1.5 py-0.5 rounded bg-accent text-xs font-mono">1rem (16px)</code> · Cards: 16–20px · Pills: 9999px · Modals: 20px</p>
      </div>
    </div>
  </div>
);

// ── Tech Stack ──
const techItems = [
  { cat: 'Framework', items: 'React 18, TypeScript 5.8, Vite 5.4' },
  { cat: 'Routing', items: 'React Router DOM 6.30 with lazy loading' },
  { cat: 'Styling', items: 'Tailwind CSS 3.4, tailwindcss-animate, tailwind-merge, CVA' },
  { cat: 'UI Library', items: 'shadcn/ui + Radix UI (20+ primitives)' },
  { cat: 'State', items: 'Zustand 5.0 with persist middleware' },
  { cat: 'Drag & Drop', items: '@dnd-kit/core + @dnd-kit/sortable' },
  { cat: 'Charts', items: 'Recharts 2.15 (Line, Bar, Pie)' },
  { cat: 'Forms', items: 'React Hook Form 7.61 + Zod 3.25' },
  { cat: 'Dates', items: 'date-fns 3.6' },
  { cat: 'Icons', items: 'Lucide React 0.462' },
  { cat: 'Storage', items: 'localStorage via Zustand persist' },
  { cat: 'Testing', items: 'Vitest 3.2 + Testing Library' },
];

const TechSection = () => (
  <div>
    <h2 className="text-2xl font-bold text-foreground mb-4">Tech Stack</h2>
    <div className="rounded-2xl border border-border bg-card overflow-hidden">
      {techItems.map((t, i) => (
        <div key={t.cat} className={`flex gap-4 p-4 text-sm ${i < techItems.length - 1 ? 'border-b border-border' : ''}`}>
          <span className="font-semibold text-foreground w-28 shrink-0">{t.cat}</span>
          <span className="text-muted-foreground">{t.items}</span>
        </div>
      ))}
    </div>
  </div>
);

// ── Architecture ──
const ArchitectureSection = () => (
  <div>
    <h2 className="text-2xl font-bold text-foreground mb-4">Architecture</h2>
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-card p-5">
        <h3 className="text-base font-semibold text-foreground mb-3">Folder Structure</h3>
        <pre className="text-xs font-mono text-muted-foreground bg-accent/50 rounded-xl p-4 overflow-x-auto leading-relaxed">{`src/
├── assets/illustrations/   # 20+ custom illustrations
├── components/
│   ├── layout/             # DashboardLayout, AppSidebar, TopBar
│   ├── calendar/           # CalendarWidget (draggable popup)
│   ├── shared/             # ErrorBoundary, PageLoader
│   └── ui/                 # 40+ shadcn/ui components
├── constants/              # routes.ts, colors.ts, config.ts
├── hooks/                  # use-mobile, use-toast, useNotifications
├── pages/                  # 20 lazy-loaded page components
├── store/useStore.ts       # Single Zustand store
├── types/index.ts          # All TypeScript interfaces
└── utils/                  # dateHelpers, scoreCalculator, validators`}</pre>
      </div>
      <div className="rounded-2xl border border-border bg-card p-5">
        <h3 className="text-base font-semibold text-foreground mb-3">State Flow</h3>
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-muted-foreground">
          {['User Action', '→', 'useStore()', '→', 'Zustand Action', '→', 'State Update', '→', 'Persist to localStorage', '→', 'Re-render'].map((s, i) => (
            s === '→' ? <ChevronRight key={i} className="w-3 h-3 text-primary" /> :
            <span key={i} className="px-2 py-1 rounded-lg bg-accent text-accent-foreground">{s}</span>
          ))}
        </div>
      </div>
      <div className="rounded-2xl border border-border bg-card p-5">
        <h3 className="text-base font-semibold text-foreground mb-3">localStorage Key</h3>
        <code className="text-xs font-mono text-primary bg-accent px-3 py-1.5 rounded-lg">"planora-store" → JSON serialized AppState</code>
      </div>
    </div>
  </div>
);

// ── Data Models ──
const models = [
  { name: 'User', fields: 'id, name, email, password, avatar?, preferences?, createdAt' },
  { name: 'Workspace', fields: 'id, userId, name, description, type, goals, createdAt' },
  { name: 'Project', fields: 'id, workspaceId, name, description, deadline, status, createdAt' },
  { name: 'Milestone', fields: 'id, projectId, name, description, deadline, status, order' },
  { name: 'Task', fields: 'id, projectId?, milestoneId?, workspaceId, title, description, priority, deadline, status, dependsOn[], timeTracked, createdAt' },
  { name: 'Comment', fields: 'id, taskId, userId, userName, text, createdAt' },
  { name: 'Appointment', fields: 'id, workspaceId, title, type, date, startTime, endTime, location, description, projectId?, reminder, recurrence, color, recurrenceGroupId?, createdAt' },
  { name: 'Notification', fields: 'id, workspaceId, message, type, read, createdAt' },
];

const DataSection = () => (
  <div>
    <h2 className="text-2xl font-bold text-foreground mb-4">Data Models</h2>
    <div className="grid gap-3">
      {models.map(m => (
        <div key={m.name} className="rounded-2xl border border-border bg-card p-4">
          <h3 className="text-sm font-bold text-primary mb-1.5">{m.name}</h3>
          <p className="text-xs font-mono text-muted-foreground leading-relaxed">{m.fields}</p>
        </div>
      ))}
    </div>
    <div className="mt-6 rounded-2xl border border-border bg-card p-5">
      <h3 className="text-base font-semibold text-foreground mb-3">Entity Relationships</h3>
      <pre className="text-xs font-mono text-muted-foreground bg-accent/50 rounded-xl p-4 overflow-x-auto leading-relaxed">{`User (1) → (N) Workspace
  Workspace → (N) Project, Client, Subject, Appointment, Notification
    Project → (N) Task, Milestone
      Task → (N) Comment
    Subject → (N) Assignment`}</pre>
    </div>
  </div>
);

// ── User Flows ──
const flows = [
  { name: 'New User Registration', steps: ['Register → /register', 'Onboarding Wizard (3 steps)', 'Create First Workspace', 'Redirect to Dashboard'] },
  { name: 'Returning User', steps: ['App loads → Zustand hydrates from localStorage', 'Session restored → Dashboard'] },
  { name: 'Project Management', steps: ['Create Project → Add Milestones', 'Add Tasks → Track Progress'] },
  { name: 'Daily Task Management', steps: ['Dashboard stats → Open Tasks', 'Kanban drag & drop', 'Start timer → Work → Stop timer', 'Mark complete → Check Analytics'] },
  { name: 'Client Workflow', steps: ['Add Client → Create Project', 'Link project to client', 'Track time → View reports'] },
  { name: 'Student Workflow', steps: ['Student Planner → Add Subjects', 'Add Assignments → Track deadlines', 'Check Appointments for lectures'] },
  { name: 'Schedule Appointment', steps: ['New Appointment → Set type & recurrence', 'Set reminder → Link to project', 'Calendar dot → Floating popup'] },
  { name: 'Global Search', steps: ['Ctrl+K → Type query', 'Real-time categorized results', 'Click result → Navigate'] },
  { name: 'Deadline Management', steps: ['View Overdue → Today → This Week → Upcoming', 'Click item → Navigate to source', 'Complete → Removed from view'] },
];

const FlowsSection = () => (
  <div>
    <h2 className="text-2xl font-bold text-foreground mb-4">User Flows</h2>
    <div className="grid gap-4">
      {flows.map((f, fi) => (
        <div key={f.name} className="rounded-2xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold text-foreground mb-3">
            <span className="text-primary mr-2">#{fi + 1}</span>{f.name}
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            {f.steps.map((s, i) => (
              <div key={i} className="flex items-center gap-2">
                {i > 0 && <ChevronRight className="w-3 h-3 text-primary shrink-0" />}
                <span className="px-2.5 py-1 rounded-lg bg-accent text-accent-foreground text-xs">{s}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
);

// ── Changelog ──
const ChangelogSection = () => (
  <div>
    <h2 className="text-2xl font-bold text-foreground mb-4">Changelog</h2>
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="flex items-center gap-3 mb-4">
        <span className="px-3 py-1 rounded-full bg-primary text-primary-foreground text-xs font-bold">v1.0.0</span>
        <span className="text-sm text-muted-foreground">March 2026 — Initial Release</span>
      </div>
      <div className="grid gap-3 text-sm text-muted-foreground">
        {[
          '🎉 Core platform with workspace-based organization',
          '📊 Dashboard with stats, charts, calendar widget',
          '📁 Full project + milestone management',
          '✅ Task system with List & Kanban views, drag-and-drop',
          '👤 Client CRM with project linking',
          '📅 Appointments with recurrence & reminders',
          '🎓 Student Planner (subjects + assignments)',
          '📈 Analytics dashboard with Recharts',
          '🔔 Notification system',
          '🔍 Global search (Ctrl+K)',
          '🎨 Purple monochromatic design + dark mode',
          '📱 PWA support',
          '⚡ Lazy loading + GPU-accelerated animations',
        ].map((item, i) => (
          <div key={i}>{item}</div>
        ))}
      </div>
    </div>
  </div>
);

// ── Render map ──
const sectionComponents: Record<string, React.FC> = {
  overview: OverviewSection,
  features: FeaturesSection,
  pages: PagesSection,
  design: DesignSection,
  tech: TechSection,
  architecture: ArchitectureSection,
  data: DataSection,
  flows: FlowsSection,
  changelog: ChangelogSection,
};

// ── Main Page ──
const DocsPage = () => {
  const navigate = useNavigate();
  const [active, setActive] = useState('overview');
  const [search, setSearch] = useState('');
  const contentRef = useRef<HTMLDivElement>(null);

  const filtered = sections.filter(s =>
    s.label.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [active]);

  const ActiveComponent = sectionComponents[active] || OverviewSection;

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 border-r border-border bg-card flex flex-col h-full">
        <div className="p-5 border-b border-border">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" /> Back to App
          </button>
          <h1 className="text-lg font-bold text-foreground">Planora Docs</h1>
          <p className="text-xs text-muted-foreground mt-1">Development Reference</p>
        </div>
        <div className="p-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search sections..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
          {filtered.map(s => {
            const Icon = s.icon;
            return (
              <button
                key={s.id}
                onClick={() => setActive(s.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                  active === s.id
                    ? 'bg-primary text-primary-foreground font-medium'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {s.label}
              </button>
            );
          })}
        </nav>
        <div className="p-4 border-t border-border">
          <p className="text-[10px] text-muted-foreground">Planora v1.0.0 · March 2026</p>
        </div>
      </aside>

      {/* Content */}
      <main ref={contentRef} className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto p-8">
          <ActiveComponent />
        </div>
      </main>
    </div>
  );
};

export default DocsPage;
