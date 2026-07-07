import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import {
  LayoutDashboard, FolderKanban, CheckSquare,
  Settings, LogOut, Calendar, UserCircle,
  ChevronsLeft, ChevronsRight, Clock
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { PlanoraLogo } from '@/components/common/PlanoraLogo';
import { useSidebarState } from '@/components/layout/SidebarContext';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { label: 'My Tasks', icon: CheckSquare, path: '/tasks' },
  { label: 'Projects', icon: FolderKanban, path: '/projects' },
  { label: 'Calendar', icon: Calendar, path: '/calendar' },
  { label: 'Deadlines', icon: Clock, path: '/deadlines' },
];

const bottomItems = [
  { label: 'Profile', icon: UserCircle, path: '/profile' },
  { label: 'Settings', icon: Settings, path: '/settings' },
];

function NavItem({ item, active, collapsed, onClick, large }: {
  item: { label: string; icon: React.ElementType; path: string };
  active: boolean;
  collapsed: boolean;
  onClick?: () => void;
  large?: boolean;
}) {
  const link = (
    <Link
      to={item.path}
      onClick={onClick}
      className={cn(
        "group relative flex items-center rounded-2xl font-bold transition-all duration-300 ease-out border",
        collapsed
          ? "justify-center w-11 h-11 mx-auto"
          : large
            ? "gap-3.5 px-4 py-3.5 text-[15px]"
            : "gap-3 px-4 py-3 text-sm",
        active
          ? "bg-white/80 text-violet-700 border-white/80 shadow-[0_8px_20px_rgba(124,58,237,0.15)] -translate-y-0.5"
          : "border-transparent text-gray-500 hover:bg-white/60 hover:text-gray-900 hover:border-white/60 hover:shadow-sm hover:-translate-y-0.5 active:translate-y-[1px]"
      )}
    >
      {/* Active glow pill */}
      {active && !collapsed && (
        <span className="absolute left-1.5 top-1/2 -translate-y-1/2 w-1.5 h-6 rounded-full bg-gradient-to-b from-violet-500 to-indigo-500 shadow-[0_0_10px_rgba(124,58,237,0.5)]" />
      )}
      {active && collapsed && (
        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-5 rounded-r-full bg-gradient-to-b from-violet-500 to-indigo-500 shadow-[0_0_10px_rgba(124,58,237,0.5)]" />
      )}
      
      <div className={cn(
        "flex items-center justify-center rounded-xl transition-all duration-300",
        large ? "w-9 h-9" : "w-8 h-8",
        active
          ? "bg-violet-500/10 shadow-inner scale-110"
          : "bg-transparent group-hover:bg-white/50 group-hover:shadow-sm group-hover:scale-105"
      )}>
        <item.icon
          className={cn(
            "flex-shrink-0 transition-all duration-300",
            large ? "w-[20px] h-[20px]" : "w-[18px] h-[18px]",
            active
              ? "text-violet-600 drop-shadow-sm"
              : "text-gray-400 group-hover:text-gray-700"
          )}
          strokeWidth={active ? 2.5 : 2}
        />
      </div>
      {!collapsed && (
        <span className={cn("truncate tracking-tight", active && "font-black text-violet-900")}>
          {item.label}
        </span>
      )}
    </Link>
  );

  if (collapsed) {
    return (
      <Tooltip delayDuration={0}>
        <TooltipTrigger asChild>{link}</TooltipTrigger>
        <TooltipContent side="right" sideOffset={10} className="text-xs font-bold px-3 py-1.5 rounded-lg shadow-xl border-white/60 bg-white/90 backdrop-blur-md">
          {item.label}
        </TooltipContent>
      </Tooltip>
    );
  }

  return link;
}

export function AppSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useStore();
  const { isOpen, isMobileOrTablet, close, collapsed, toggleCollapsed } = useSidebarState();

  const handleNavClick = () => {
    if (isMobileOrTablet) close();
  };

  const isCollapsed = !isMobileOrTablet && collapsed;
  const sidebarWidth = isMobileOrTablet
    ? 'w-[280px] max-w-[80vw]'
    : isCollapsed ? 'w-[72px]' : 'w-[240px]';

  const logoutButton = (
    <button
      onClick={() => { logout(); navigate('/login'); if (isMobileOrTablet) close(); }}
      className={cn(
        "group relative flex items-center rounded-2xl text-sm font-bold transition-all duration-300 ease-out border border-transparent",
        isCollapsed ? "justify-center w-11 h-11 mx-auto" : "gap-3 px-4 py-3",
        "text-gray-500 hover:bg-red-50/80 hover:text-red-600 hover:border-red-100/60 hover:shadow-sm hover:-translate-y-0.5 active:translate-y-[1px]"
      )}
    >
      <div className="flex items-center justify-center w-8 h-8 rounded-xl transition-all duration-300 group-hover:bg-red-100 group-hover:scale-105 group-hover:shadow-sm">
        <LogOut className="w-[18px] h-[18px] flex-shrink-0 transition-transform duration-300 text-gray-400 group-hover:text-red-500" strokeWidth={2} />
      </div>
      {!isCollapsed && <span className="tracking-tight">Logout</span>}
    </button>
  );

  return (
    <>
      {/* Backdrop overlay for mobile/tablet */}
      {isMobileOrTablet && (
        <div
          className={cn(
            "fixed inset-0 z-[49] transition-opacity duration-300 backdrop-blur-md",
            isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
          )}
          style={{ backgroundColor: 'rgba(255,255,255,0.4)' }}
          onClick={close}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed top-0 left-0 h-screen flex flex-col z-50 bg-white/40 backdrop-blur-2xl border-r border-white/60 shadow-[4px_0_30px_rgba(0,0,0,0.03)] transition-all duration-300 ease-in-out",
          sidebarWidth,
          isMobileOrTablet && !isOpen && '-translate-x-full',
          isMobileOrTablet && isOpen && 'translate-x-0',
          !isMobileOrTablet && 'translate-x-0'
        )}
      >
        {/* Subtle Side Glow */}
        <div className="absolute top-0 right-0 w-1 h-full bg-gradient-to-b from-transparent via-white/40 to-transparent pointer-events-none" />

        {/* Logo area */}
        <div className={cn(
          "flex items-center flex-shrink-0 relative z-10",
          isCollapsed ? "justify-center px-2 h-16 sm:h-20" : "justify-between px-6 h-16 sm:h-[84px]"
        )}>
          {isCollapsed ? (
            <PlanoraLogo size={28} />
          ) : (
            <PlanoraLogo size={32} showWordmark />
          )}
          {!isMobileOrTablet && !isCollapsed && (
            <button
              onClick={toggleCollapsed}
              className="p-2 rounded-xl text-gray-400 hover:text-violet-600 hover:bg-white/60 hover:shadow-sm transition-all duration-300"
              aria-label="Collapse sidebar"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Expand button when collapsed */}
        {!isMobileOrTablet && isCollapsed && (
          <div className="flex justify-center py-2 relative z-10">
            <button
              onClick={toggleCollapsed}
              className="p-2 rounded-xl text-gray-400 hover:text-violet-600 hover:bg-white/60 hover:shadow-sm transition-all duration-300"
              aria-label="Expand sidebar"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Navigation — flex-1 to distribute space evenly */}
        <nav className={cn(
          "flex-1 flex flex-col justify-between py-4 sidebar-scroll relative z-10",
          isCollapsed ? "px-2" : "px-4"
        )}>
          {/* Main menu items — spread evenly */}
          <div className="flex flex-col justify-evenly flex-1 min-h-0 space-y-1">
            {navItems.map(item => {
              const active = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
              return (
                <NavItem
                  key={item.path}
                  item={item}
                  active={active}
                  collapsed={isCollapsed}
                  onClick={handleNavClick}
                  large
                />
              );
            })}
          </div>
        </nav>

        {/* Bottom section */}
        <div className={cn("py-4 space-y-1 relative z-10 bg-white/20 border-t border-white/40", isCollapsed ? "px-2" : "px-4")}>
          {bottomItems.map(item => {
            const active = location.pathname === item.path;
            return (
              <NavItem
                key={item.path}
                item={item}
                active={active}
                collapsed={isCollapsed}
                onClick={handleNavClick}
              />
            );
          })}
          {isCollapsed ? (
            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>{logoutButton}</TooltipTrigger>
              <TooltipContent side="right" sideOffset={10} className="text-xs font-bold px-3 py-1.5 rounded-lg shadow-xl border-white/60 bg-white/90 backdrop-blur-md text-red-600">
                Logout
              </TooltipContent>
            </Tooltip>
          ) : logoutButton}
        </div>
      </aside>
    </>
  );
}
