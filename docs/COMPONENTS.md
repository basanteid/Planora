# Components Reference

## Layout Components

### DashboardLayout
- **Path:** `src/components/layout/DashboardLayout.tsx`
- **Purpose:** Main application shell with sidebar and top bar
- **Children:** Renders `<Outlet />` for nested routes
- **Structure:** Fixed sidebar (240px) + top bar (64px) + scrollable content area

### AppSidebar
- **Path:** `src/components/layout/AppSidebar.tsx`
- **Purpose:** Primary navigation sidebar
- **Features:** Workspace selector, navigation links with icons, active route highlighting, collapsible on mobile
- **Background:** Uses `--sidebar-background` token (deep purple in light, near-black in dark)

### TopBar
- **Path:** `src/components/layout/TopBar.tsx`
- **Purpose:** Top navigation bar with search, notifications, and user menu
- **Features:** Global search trigger (Ctrl+K), notification bell with unread badge, user avatar dropdown

### GlobalSearchDialog
- **Path:** `src/components/layout/GlobalSearchDialog.tsx`
- **Purpose:** Command palette for global search
- **Implementation:** Built with `cmdk` library
- **Trigger:** Ctrl+K / Cmd+K keyboard shortcut

### SidebarContext
- **Path:** `src/components/layout/SidebarContext.tsx`
- **Purpose:** React context for sidebar open/collapse state

---

## Navigation

### NavLink
- **Path:** `src/components/NavLink.tsx`
- **Purpose:** Sidebar navigation link with active state styling
- **Props:** `to`, `icon`, `label`, `badge?`

---

## Branding

### PlanoraLogo
- **Path:** `src/components/PlanoraLogo.tsx`
- **Purpose:** Renders the Planora logo (gradient P mark + wordmark)
- **Variants:** Full logo or icon-only

---

## Quick Actions

### QuickAdd
- **Path:** `src/components/QuickAdd.tsx`
- **Purpose:** Floating Action Button with speed dial for quick creation
- **Options:** Task, Project, Note, Appointment, Client
- **Animation:** Pulse effect, fan-out speed dial

---

## Calendar

### CalendarWidget
- **Path:** `src/components/calendar/CalendarWidget.tsx`
- **Purpose:** Monthly calendar with event indicators and draggable day detail popup
- **Features:**
  - Month navigation
  - Colored dots per day (appointments, tasks, milestones, assignments)
  - Floating draggable card popup (no backdrop)
  - GPU-accelerated drag via `transform: translate()` + `requestAnimationFrame`
  - Touch and mouse support
  - Viewport boundary clamping
  - "Drag to move" first-time hint

---

## Shared Components

### ErrorBoundary
- **Path:** `src/components/shared/ErrorBoundary.tsx`
- **Purpose:** React error boundary catching component tree errors
- **Fallback:** Error message with retry option

### PageLoader
- **Path:** `src/components/shared/PageLoader.tsx`
- **Purpose:** Loading spinner/skeleton shown during lazy component loading

---

## UI Library (Shadcn/UI + Radix)

All components in `src/components/ui/` are from the **shadcn/ui** component library built on **Radix UI** primitives. They are customized with Planora's design tokens.

| Component | File | Radix Primitive |
|-----------|------|-----------------|
| Accordion | `accordion.tsx` | `@radix-ui/react-accordion` |
| Alert Dialog | `alert-dialog.tsx` | `@radix-ui/react-alert-dialog` |
| Alert | `alert.tsx` | — |
| Aspect Ratio | `aspect-ratio.tsx` | `@radix-ui/react-aspect-ratio` |
| Avatar | `avatar.tsx` | `@radix-ui/react-avatar` |
| Badge | `badge.tsx` | — |
| Breadcrumb | `breadcrumb.tsx` | — |
| Button | `button.tsx` | `@radix-ui/react-slot` |
| Calendar | `calendar.tsx` | `react-day-picker` |
| Card | `card.tsx` | — |
| Carousel | `carousel.tsx` | `embla-carousel-react` |
| Chart | `chart.tsx` | `recharts` |
| Checkbox | `checkbox.tsx` | `@radix-ui/react-checkbox` |
| Collapsible | `collapsible.tsx` | `@radix-ui/react-collapsible` |
| Command | `command.tsx` | `cmdk` |
| Context Menu | `context-menu.tsx` | `@radix-ui/react-context-menu` |
| Dialog | `dialog.tsx` | `@radix-ui/react-dialog` |
| Drawer | `drawer.tsx` | `vaul` |
| Dropdown Menu | `dropdown-menu.tsx` | `@radix-ui/react-dropdown-menu` |
| Form | `form.tsx` | `react-hook-form` |
| Hover Card | `hover-card.tsx` | `@radix-ui/react-hover-card` |
| Input OTP | `input-otp.tsx` | `input-otp` |
| Input | `input.tsx` | — |
| Label | `label.tsx` | `@radix-ui/react-label` |
| Menubar | `menubar.tsx` | `@radix-ui/react-menubar` |
| Navigation Menu | `navigation-menu.tsx` | `@radix-ui/react-navigation-menu` |
| Pagination | `pagination.tsx` | — |
| Popover | `popover.tsx` | `@radix-ui/react-popover` |
| Progress | `progress.tsx` | `@radix-ui/react-progress` |
| Radio Group | `radio-group.tsx` | `@radix-ui/react-radio-group` |
| Resizable | `resizable.tsx` | `react-resizable-panels` |
| Scroll Area | `scroll-area.tsx` | `@radix-ui/react-scroll-area` |
| Select | `select.tsx` | `@radix-ui/react-select` |
| Separator | `separator.tsx` | `@radix-ui/react-separator` |
| Sheet | `sheet.tsx` | `@radix-ui/react-dialog` |
| Sidebar | `sidebar.tsx` | — |
| Skeleton | `skeleton.tsx` | — |
| Slider | `slider.tsx` | `@radix-ui/react-slider` |
| Sonner | `sonner.tsx` | `sonner` |
| Switch | `switch.tsx` | `@radix-ui/react-switch` |
| Table | `table.tsx` | — |
| Tabs | `tabs.tsx` | `@radix-ui/react-tabs` |
| Textarea | `textarea.tsx` | — |
| Toast | `toast.tsx` | `@radix-ui/react-toast` |
| Toggle | `toggle.tsx` | `@radix-ui/react-toggle` |
| Toggle Group | `toggle-group.tsx` | `@radix-ui/react-toggle-group` |
| Tooltip | `tooltip.tsx` | `@radix-ui/react-tooltip` |
