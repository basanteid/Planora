import React, { useState, useEffect, useCallback } from 'react';
import { useStore } from '@/store/useStore';
import { useNavigate } from 'react-router-dom';
import {
  Command, CommandEmpty, CommandGroup, CommandInput,
  CommandItem, CommandList, CommandSeparator,
} from '@/components/ui/command';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import {
  FolderKanban, CheckSquare,
  ArrowRight, Clock, LayoutDashboard,
} from 'lucide-react';

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}

type ResultItem = {
  type: 'Project' | 'Task';
  label: string;
  sublabel?: string;
  icon: React.ElementType;
  path: string;
  badge?: string;
  badgeColor?: string;
};

const TYPE_COLORS: Record<ResultItem['type'], string> = {
  Project: 'bg-violet-100 text-violet-700',
  Task:    'bg-blue-100 text-blue-700',
};

const QUICK_ACTIONS = [
  { label: 'Dashboard',   icon: LayoutDashboard, path: '/dashboard' },
  { label: 'New Task',    icon: CheckSquare,     path: '/tasks?new=true' },
  { label: 'New Project', icon: FolderKanban,    path: '/projects?new=true' },
];

export function GlobalSearchDialog({ open, onOpenChange }: Props) {
  const [query, setQuery] = useState('');
  const { projects, tasks, currentWorkspaceId } = useStore();
  const navigate = useNavigate();
  const q = query.toLowerCase().trim();

  // ── Ctrl/Cmd + K shortcut ──────────────────────────────────────────
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        onOpenChange(true);
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onOpenChange]);

  // Reset query when closed
  useEffect(() => { if (!open) setQuery(''); }, [open]);

  const go = useCallback((path: string) => {
    navigate(path);
    onOpenChange(false);
    setQuery('');
  }, [navigate, onOpenChange]);

  // ── Build results ──────────────────────────────────────────────────
  const results: ResultItem[] = q.length < 1 ? [] : [
    ...projects
      .filter(p => p.workspaceId === currentWorkspaceId && p.name.toLowerCase().includes(q))
      .map(p => ({ type: 'Project' as const, label: p.name, icon: FolderKanban, path: '/projects', badge: p.status })),
    ...tasks
      .filter(t => t.workspaceId === currentWorkspaceId && t.title.toLowerCase().includes(q))
      .map(t => ({
        type: 'Task' as const,
        label: t.title,
        sublabel: t.deadline ? `Due ${t.deadline}` : undefined,
        icon: CheckSquare,
        path: '/tasks',
        badge: t.priority,
        badgeColor: t.priority === 'high' ? 'bg-red-100 text-red-700'
          : t.priority === 'medium' ? 'bg-orange-100 text-orange-700'
          : 'bg-green-100 text-green-700',
      })),
  ];

  // Group results by type
  const grouped = results.reduce<Record<string, ResultItem[]>>((acc, r) => {
    if (!acc[r.type]) acc[r.type] = [];
    acc[r.type].push(r);
    return acc;
  }, {});

  const totalCount = results.length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        aria-describedby={undefined}
        className="max-w-xl p-0 gap-0 overflow-hidden rounded-2xl"
        style={{ boxShadow: '0 25px 60px rgba(0,0,0,0.18)' }}
      >
        <Command shouldFilter={false} className="rounded-2xl">
          {/* Search Input row — uses cmdk's built-in CommandInput (has icon inside) */}
          <div className="flex items-center pr-3 border-b border-border">
            <CommandInput
              placeholder="Search tasks, projects, clients..."
              value={query}
              onValueChange={setQuery}
              className="flex-1 h-12 text-sm"
              autoFocus
            />
            {totalCount > 0 && (
              <span className="text-xs text-muted-foreground shrink-0 ml-2">
                {totalCount} result{totalCount !== 1 ? 's' : ''}
              </span>
            )}
          </div>

          <CommandList className="max-h-[400px] overflow-y-auto p-2">
            {/* Quick Actions — shown when query is empty */}
            {q.length === 0 && (
              <CommandGroup heading={
                <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1 px-1">
                  <Clock className="w-3 h-3" /> Quick Actions
                </div>
              }>
                {QUICK_ACTIONS.map(a => (
                  <CommandItem
                    key={a.path}
                    value={a.label}
                    onSelect={() => go(a.path)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer"
                  >
                    <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <a.icon className="w-3.5 h-3.5 text-primary" />
                    </div>
                    <span className="text-sm font-medium text-foreground">{a.label}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-muted-foreground ml-auto" />
                  </CommandItem>
                ))}
              </CommandGroup>
            )}

            {/* No results */}
            {q.length >= 1 && results.length === 0 && (
              <CommandEmpty>
                <div className="flex flex-col items-center py-10 text-muted-foreground">
                  <div className="text-4xl mb-3">🔍</div>
                  <p className="text-sm font-medium">No results for "{query}"</p>
                  <p className="text-xs mt-1 opacity-60">Try a different search term</p>
                </div>
              </CommandEmpty>
            )}

            {/* Grouped results */}
            {Object.entries(grouped).map(([type, items], groupIdx) => (
              <React.Fragment key={type}>
                {groupIdx > 0 && <CommandSeparator className="my-1" />}
                <CommandGroup heading={
                  <div className="flex items-center justify-between mb-1 px-1">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{type}s</span>
                    <Badge className={`text-[10px] px-1.5 py-0 ${TYPE_COLORS[type as ResultItem['type']]}`}>{items.length}</Badge>
                  </div>
                }>
                  {items.slice(0, 5).map((r, i) => (
                    <CommandItem
                      key={i}
                      value={`${r.type}-${r.label}-${i}`}
                      onSelect={() => go(r.path)}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer group"
                    >
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${TYPE_COLORS[r.type]}`}>
                        <r.icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{r.label}</p>
                        {r.sublabel && <p className="text-xs text-muted-foreground truncate">{r.sublabel}</p>}
                      </div>
                      {r.badge && (
                        <Badge className={`text-[10px] px-1.5 py-0 shrink-0 ${r.badgeColor || TYPE_COLORS[r.type]}`}>
                          {r.badge}
                        </Badge>
                      )}
                      <ArrowRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-data-[selected=true]:opacity-100 shrink-0" />
                    </CommandItem>
                  ))}
                  {items.length > 5 && (
                    <p className="text-xs text-muted-foreground text-center py-1">+{items.length - 5} more</p>
                  )}
                </CommandGroup>
              </React.Fragment>
            ))}
          </CommandList>

          {/* Footer shortcuts hint */}
          <div className="border-t border-border px-4 py-2.5 flex items-center gap-4 text-[11px] text-muted-foreground bg-muted/30">
            <span className="flex items-center gap-1">
              <kbd className="bg-background border border-border rounded px-1 py-0.5">↑↓</kbd> navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd className="bg-background border border-border rounded px-1 py-0.5">Enter</kbd> open
            </span>
            <span className="flex items-center gap-1">
              <kbd className="bg-background border border-border rounded px-1 py-0.5">Esc</kbd> close
            </span>
            <span className="ml-auto flex items-center gap-1">
              <kbd className="bg-background border border-border rounded px-1 py-0.5">Ctrl</kbd>+
              <kbd className="bg-background border border-border rounded px-1 py-0.5">K</kbd> toggle
            </span>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
