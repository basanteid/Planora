import { lazy, Suspense, useEffect, useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ErrorBoundary } from "@/components/common/ErrorBoundary";
import { PageLoader } from "@/components/common/PageLoader";
import { useStore } from "@/store/useStore";
import DeadlinesPage from "./pages/deadlines/DeadlinesPage";

// Lazy-loaded pages
const LoginPage = lazy(() => import("./pages/auth/LoginPage"));
const RegisterPage = lazy(() => import("./pages/auth/RegisterPage"));
const OnboardingPage = lazy(() => import("./pages/onboarding/OnboardingPage"));
const WorkspacesPage = lazy(() => import("./pages/workspaces/WorkspacesPage"));
const CreateWorkspacePage = lazy(() => import("./pages/workspaces/CreateWorkspacePage"));
const EditWorkspacePage = lazy(() => import("./pages/workspaces/EditWorkspacePage"));
const DashboardPage = lazy(() => import("./pages/dashboard/DashboardPage"));
const ProjectsPage = lazy(() => import("./pages/projects/ProjectsPage"));
const TasksPage = lazy(() => import("./pages/tasks/TasksPage"));
const CalendarPage = lazy(() => import("./pages/calendar/CalendarPage"));

const SettingsPage = lazy(() => import("./pages/settings/SettingsPage"));
const ProfilePage = lazy(() => import("./pages/profile/ProfilePage"));
const NotFound = lazy(() => import("./pages/errors/NotFound"));
const DocsPage = lazy(() => import("./pages/docs/DocsPage"));

// ─── Protected Route ───
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const session = localStorage.getItem("planora_session");
  if (!session) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

// ─── Session Initializer ───
// Runs once on app start to restore session from localStorage into Zustand
function SessionInitializer({ children }: { children: React.ReactNode }) {
  const restoreSession = useStore(s => s.restoreSession);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    restoreSession();
    setInitialized(true);
  }, []);

  if (!initialized) return <PageLoader />;
  return <>{children}</>;
}

// ─── Root redirect based on session ───
function RootRedirect() {
  const session = localStorage.getItem("planora_session");
  return <Navigate to={session ? "/dashboard" : "/login"} replace />;
}

const App = () => (
  <ErrorBoundary>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <SessionInitializer>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<RootRedirect />} />

              {/* Public routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/onboarding" element={<OnboardingPage />} />

              {/* Protected routes outside DashboardLayout */}
              <Route path="/workspaces" element={<ProtectedRoute><WorkspacesPage /></ProtectedRoute>} />
              <Route path="/workspaces/new" element={<ProtectedRoute><CreateWorkspacePage /></ProtectedRoute>} />
              <Route path="/workspaces/:id/edit" element={<ProtectedRoute><EditWorkspacePage /></ProtectedRoute>} />

              {/* Protected routes inside DashboardLayout */}
              <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/projects" element={<ProjectsPage />} />
                <Route path="/tasks" element={<TasksPage />} />
                <Route path="/calendar" element={<CalendarPage />} />
                <Route path="/deadlines" element={<DeadlinesPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/profile" element={<ProfilePage />} />
              </Route>

              <Route path="/docs" element={<DocsPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </SessionInitializer>
      </BrowserRouter>
    </TooltipProvider>
  </ErrorBoundary>
);

export default App;