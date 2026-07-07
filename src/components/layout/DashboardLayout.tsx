import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { AppSidebar } from '@/components/layout/AppSidebar';
import { TopBar } from '@/components/layout/TopBar';
import { useNotificationEngine } from '@/hooks/useNotifications';
import { QuickAdd } from '@/components/layout/QuickAdd';
import { SidebarProvider, useSidebarState } from '@/components/layout/SidebarContext';

export function DashboardLayout() {
  const { currentUser } = useStore();
  useNotificationEngine();
  if (!currentUser) return <Navigate to="/login" replace />;

  return (
    <SidebarProvider>
      <DashboardLayoutInner />
    </SidebarProvider>
  );
}

function DashboardLayoutInner() {
  const { isMobileOrTablet, collapsed } = useSidebarState();
  const marginLeft = isMobileOrTablet ? '' : collapsed ? 'ml-[72px]' : 'ml-[240px]';

  return (
    <div className="flex min-h-screen w-full bg-slate-50 relative overflow-hidden">
      {/* ── Global Ambient Background ───────────────── */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-5%] w-[50vw] h-[50vw] bg-violet-400/20 blur-[120px] rounded-full animate-pulse-slow mix-blend-multiply" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[45vw] h-[45vw] bg-blue-400/20 blur-[120px] rounded-full animate-pulse-slow mix-blend-multiply" style={{ animationDelay: '2s' }} />
        <div className="absolute top-[20%] right-[10%] w-[30vw] h-[30vw] bg-emerald-400/10 blur-[100px] rounded-full animate-pulse-slow mix-blend-multiply" style={{ animationDelay: '4s' }} />
      </div>

      <div className="relative z-10 flex w-full">
        <AppSidebar />
        <div className={`flex-1 flex flex-col min-w-0 transition-[margin] duration-300 ${marginLeft}`}>
          <TopBar />
          <main className="flex-1 overflow-auto pt-[88px] sm:pt-[116px] px-4 sm:px-8 pb-8 sm:pb-10">
            <div className="max-w-[1400px] mx-auto">
              <Outlet />
            </div>
          </main>
        </div>
        <QuickAdd />
      </div>
    </div>
  );
}