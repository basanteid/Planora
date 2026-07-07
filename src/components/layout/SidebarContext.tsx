import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

interface SidebarContextType {
  isOpen: boolean;
  isMobileOrTablet: boolean;
  collapsed: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
  toggleCollapsed: () => void;
}

const SidebarContext = createContext<SidebarContextType>({
  isOpen: false,
  isMobileOrTablet: false,
  collapsed: false,
  open: () => {},
  close: () => {},
  toggle: () => {},
  toggleCollapsed: () => {},
});

export const useSidebarState = () => useContext(SidebarContext);

const COLLAPSED_KEY = 'planora_sidebar_collapsed';

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem(COLLAPSED_KEY) === 'true'; } catch { return false; }
  });

  useEffect(() => {
    const check = () => setIsMobileOrTablet(window.innerWidth < 1024);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Lock body scroll when sidebar open on mobile
  useEffect(() => {
    if (isMobileOrTablet && isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isMobileOrTablet, isOpen]);

  // Close sidebar when switching to desktop
  useEffect(() => {
    if (!isMobileOrTablet) setIsOpen(false);
  }, [isMobileOrTablet]);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen(p => !p), []);
  const toggleCollapsed = useCallback(() => {
    setCollapsed(p => {
      const next = !p;
      try { localStorage.setItem(COLLAPSED_KEY, String(next)); } catch {}
      return next;
    });
  }, []);

  return (
    <SidebarContext.Provider value={{ isOpen, isMobileOrTablet, collapsed, open, close, toggle, toggleCollapsed }}>
      {children}
    </SidebarContext.Provider>
  );
}
