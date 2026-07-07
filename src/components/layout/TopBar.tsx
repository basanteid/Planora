import React, { useState } from 'react';
import { useStore } from '@/store/useStore';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, Plus, ChevronDown, Check, AlertTriangle, Unlock, CheckCircle2, Menu, X, Rocket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem
} from '@/components/ui/dropdown-menu';
import {
  Popover, PopoverContent, PopoverTrigger
} from '@/components/ui/popover';
import { GlobalSearchDialog } from '@/components/layout/GlobalSearchDialog';
import { formatDistanceToNow } from 'date-fns';
import { useSidebarState } from '@/components/layout/SidebarContext';
import { cn } from '@/lib/utils';

export function TopBar() {
  const { currentUser, workspaces, currentWorkspaceId, setCurrentWorkspace, notifications, markNotificationRead, markAllNotificationsRead } = useStore();
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const { isOpen: sidebarOpen, isMobileOrTablet, toggle: toggleSidebar, collapsed } = useSidebarState();
  const currentWs = workspaces.find(w => w.id === currentWorkspaceId);

  const wsNotifications = (notifications || [])
    .filter(n => n.workspaceId === currentWorkspaceId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 30);
  const unreadCount = wsNotifications.filter(n => !n.read).length;

  const typeIcon = (type: string) => {
    switch (type) {
      case 'deadline': return <AlertTriangle className="w-4 h-4 text-orange-500 flex-shrink-0" />;
      case 'completion': return <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />;
      case 'unlock': return <Unlock className="w-4 h-4 text-violet-500 flex-shrink-0" />;
      default: return <Bell className="w-4 h-4 text-blue-500 flex-shrink-0" />;
    }
  };

  const typeBg = (type: string) => {
    switch (type) {
      case 'deadline': return 'bg-orange-100/50';
      case 'completion': return 'bg-emerald-100/50';
      case 'unlock': return 'bg-violet-100/50';
      default: return 'bg-blue-100/50';
    }
  };

  return (
    <>
      <header
        className={cn(
          "fixed top-0 h-16 sm:h-[84px] bg-white/40 backdrop-blur-2xl border-b border-white/60 flex items-center justify-between px-4 sm:px-6 md:px-10 z-30 transition-all duration-300 ease-in-out shadow-[0_4px_30px_rgba(0,0,0,0.03)]",
          isMobileOrTablet
            ? 'left-0 right-0'
            : collapsed ? 'right-0 left-[72px]' : 'right-0 left-[240px]'
        )}
      >
        <div className="flex items-center gap-3 sm:gap-4 md:gap-6">
          {/* Hamburger - only on mobile/tablet */}
          {isMobileOrTablet && (
            <button
              onClick={toggleSidebar}
              className="flex items-center justify-center w-10 h-10 rounded-2xl bg-white/60 border border-white/80 shadow-sm text-violet-600 hover:bg-white/80 transition-all duration-300 active:scale-95"
              aria-label={sidebarOpen ? 'Close menu' : 'Open menu'}
            >
              <div className="relative w-5 h-5">
                <Menu className={cn(
                  "w-5 h-5 absolute inset-0 transition-all duration-300",
                  sidebarOpen ? "opacity-0 rotate-90 scale-50" : "opacity-100 rotate-0 scale-100"
                )} />
                <X className={cn(
                  "w-5 h-5 absolute inset-0 transition-all duration-300",
                  sidebarOpen ? "opacity-100 rotate-0 scale-100" : "opacity-0 -rotate-90 scale-50"
                )} />
              </div>
            </button>
          )}

          {/* Workspace selector - hidden on mobile */}
          <div className="hidden md:block">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="h-11 px-5 rounded-2xl bg-white/60 backdrop-blur-md border border-white/80 text-gray-900 hover:bg-white hover:shadow-md transition-all duration-300 font-bold gap-3">
                  <div className="w-6 h-6 rounded-lg bg-violet-100 flex items-center justify-center">
                    <Rocket className="w-3.5 h-3.5 text-violet-600" />
                  </div>
                  {currentWs?.name || 'Select Workspace'}
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-64 rounded-2xl border-white/80 bg-white/90 backdrop-blur-xl shadow-xl p-2">
                {workspaces.filter(w => w.userId === currentUser?.id).map(ws => (
                  <DropdownMenuItem key={ws.id} onClick={() => setCurrentWorkspace(ws.id)} className="rounded-xl px-3 py-2.5 font-bold focus:bg-violet-50 focus:text-violet-700 cursor-pointer mb-1">
                    {ws.name}
                  </DropdownMenuItem>
                ))}
                <div className="h-px bg-gray-100 my-1 mx-2" />
                <DropdownMenuItem onClick={() => navigate('/workspaces')} className="rounded-xl px-3 py-2.5 font-bold text-violet-600 focus:bg-violet-50 focus:text-violet-700 cursor-pointer">
                  <Plus className="w-4 h-4 mr-2" /> Manage Workspaces
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Search bar */}
          <button
            onClick={() => setSearchOpen(true)}
            className={cn(
              "flex items-center gap-3 rounded-2xl bg-white/50 backdrop-blur-md border border-white/60 text-gray-400 font-bold hover:bg-white hover:text-gray-600 hover:shadow-md transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-violet-400/50 group",
              isMobileOrTablet ? "w-11 h-11 justify-center" : "px-5 h-11 w-72"
            )}
          >
            <Search className="w-4.5 h-4.5 flex-shrink-0 group-hover:text-violet-500 transition-colors" />
            {!isMobileOrTablet && (
              <>
                <span>Quick Search...</span>
                <kbd className="ml-auto text-[11px] font-black text-gray-400 bg-black/5 px-2 py-1 rounded-lg border border-black/5 hidden sm:inline group-hover:bg-violet-50 group-hover:text-violet-600 group-hover:border-violet-100 transition-all">
                  ⌘K
                </kbd>
              </>
            )}
          </button>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          {/* Notifications */}
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="relative w-11 h-11 rounded-2xl bg-white/60 border border-white/80 shadow-sm hover:bg-white hover:shadow-md transition-all duration-300 group">
                <Bell className="w-5 h-5 text-gray-500 group-hover:text-violet-600 transition-colors" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[11px] font-black rounded-full flex items-center justify-center shadow-lg shadow-red-500/40 border-2 border-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[340px] p-0 rounded-[24px] border-white/80 bg-white/95 backdrop-blur-2xl shadow-[0_20px_60px_rgba(0,0,0,0.1)]" align="end">
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100/80 bg-gray-50/50 rounded-t-[24px]">
                <h3 className="font-black text-[15px] text-gray-900 flex items-center gap-2">
                  <Bell className="w-4 h-4 text-violet-600" /> Notifications
                </h3>
                {unreadCount > 0 && (
                  <button onClick={markAllNotificationsRead} className="text-[12px] font-bold text-violet-600 hover:text-violet-700 hover:underline flex items-center gap-1 transition-colors">
                    <Check className="w-3.5 h-3.5" /> Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-[380px] overflow-y-auto p-2">
                {wsNotifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center mb-3">
                      <Bell className="w-8 h-8 text-gray-300" />
                    </div>
                    <p className="text-[14px] font-bold text-gray-900">All caught up!</p>
                    <p className="text-[12px] font-medium text-gray-400 mt-0.5">No new notifications</p>
                  </div>
                ) : (
                  wsNotifications.map(n => (
                    <button
                      key={n.id}
                      onClick={() => markNotificationRead(n.id)}
                      className={cn(
                        "w-full text-left flex gap-3 p-3 rounded-2xl hover:bg-gray-50/80 transition-all duration-200 border border-transparent hover:border-gray-100 mb-1",
                        !n.read ? 'bg-violet-50/40' : ''
                      )}
                    >
                      <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0", typeBg(n.type))}>
                        {typeIcon(n.type)}
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <p className={cn("text-[13px] leading-snug", !n.read ? 'font-bold text-gray-900' : 'font-medium text-gray-500')}>{n.message}</p>
                        <span className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-wider">{formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}</span>
                      </div>
                      {!n.read && <div className="w-2.5 h-2.5 rounded-full bg-violet-500 mt-2 flex-shrink-0 shadow-sm" />}
                    </button>
                  ))
                )}
              </div>
            </PopoverContent>
          </Popover>

          {/* New button - hidden on mobile */}
          <div className="hidden md:block">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button className="h-11 px-5 rounded-2xl bg-gray-900 hover:bg-gray-800 text-white font-bold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 gap-2">
                  <Plus className="w-4 h-4" /> Quick Add
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 rounded-2xl border-white/80 bg-white/90 backdrop-blur-xl shadow-xl p-2">
                <DropdownMenuItem onClick={() => navigate('/tasks?new=true')} className="rounded-xl px-3 py-2.5 font-bold cursor-pointer hover:bg-gray-50 mb-1">
                  New Task
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/projects?new=true')} className="rounded-xl px-3 py-2.5 font-bold cursor-pointer hover:bg-gray-50 mb-1">
                  New Project
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/clients?new=true')} className="rounded-xl px-3 py-2.5 font-bold cursor-pointer hover:bg-gray-50">
                  New Client
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Avatar */}
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-violet-500/20 ml-1 sm:ml-2 border-2 border-white cursor-pointer hover:scale-105 transition-transform duration-300" onClick={() => navigate('/profile')}>
            {currentUser?.avatar ? (
              <img src={currentUser.avatar} alt="Avatar" className="w-full h-full rounded-[14px] object-cover" />
            ) : (
              <span className="text-white text-[14px] sm:text-[16px] font-black">
                {currentUser?.name?.charAt(0)?.toUpperCase() || 'U'}
              </span>
            )}
          </div>
        </div>
      </header>
      <GlobalSearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}