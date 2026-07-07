# Planora — Work Management System

## What is Planora?

Planora is a comprehensive, all-in-one work management platform designed to unify project tracking, task management, client relationships, scheduling, note-taking, and analytics into a single, beautifully crafted application. Built as a Progressive Web App (PWA) with a local-first architecture, Planora delivers instant responsiveness and offline capability without requiring external backend services.

Planora eliminates the need to juggle multiple productivity tools by combining the best aspects of project managers, calendars, note apps, and CRM systems into one cohesive workspace-based environment.

## Who is it for?

- **Students** — Track subjects, assignments, study schedules, and deadlines with the built-in Student Planner
- **Freelancers** — Manage multiple clients, projects, milestones, and billable time in isolated workspaces
- **Developers** — Organize sprints, track tasks on Kanban boards, manage dependencies, and monitor progress
- **Teams** — Collaborate through shared workspaces with activity logs and unified deadline views
- **Professionals** — Schedule appointments, manage client relationships, and generate PDF reports

## Quick Start

### Prerequisites
- Node.js 18+ or Bun runtime
- npm, yarn, or bun package manager

### Installation
```bash
# Clone the repository
git clone <repository-url>
cd planora

# Install dependencies
npm install
# or
bun install

# Start development server
npm run dev
# or
bun dev
```

### Build for Production
```bash
npm run build
npm run preview
```

### Run Tests
```bash
npm test
# or watch mode
npm run test:watch
```

## Project Structure
```
planora/
├── docs/           # Documentation (you are here)
├── public/         # Static assets, PWA manifest, icons
├── src/
│   ├── assets/     # Images, illustrations, logos
│   ├── components/ # Reusable UI components
│   ├── constants/  # App constants, routes, colors
│   ├── hooks/      # Custom React hooks
│   ├── pages/      # Page-level components
│   ├── store/      # Zustand state management
│   ├── types/      # TypeScript type definitions
│   └── utils/      # Utility functions
└── docs/           # Project documentation
```

## Documentation Index

| Document | Description |
|----------|-------------|
| [OVERVIEW.md](./OVERVIEW.md) | Product vision, goals, and unique features |
| [FEATURES.md](./FEATURES.md) | Complete feature documentation |
| [PAGES.md](./PAGES.md) | Every page and route documented |
| [COMPONENTS.md](./COMPONENTS.md) | Component library reference |
| [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) | Colors, typography, spacing, shadows |
| [TECH_STACK.md](./TECH_STACK.md) | All technologies and libraries |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Code architecture and patterns |
| [DATA_MODELS.md](./DATA_MODELS.md) | TypeScript interfaces and data models |
| [USER_FLOWS.md](./USER_FLOWS.md) | User journeys and interaction flows |
| [CHANGELOG.md](./CHANGELOG.md) | Version history |

## Links

- **Live Demo:** [planora-saas.lovable.app](https://planora-saas.lovable.app)
- **In-App Docs:** [/docs](https://planora-saas.lovable.app/docs)
