import React, { useState } from 'react';
import { useStore } from '@/store/useStore';
import { Plus, CheckSquare, FolderKanban, StickyNote, Calendar } from 'lucide-react';
import { TaskModal } from '@/components/modals/TaskModal';
import { ProjectModal } from '@/components/modals/ProjectModal';

type QuickAddType = 'task' | 'project'| null;

const menuItems = [
  { type: 'project' as const, icon: FolderKanban, label: 'New Project', bg: 'bg-violet-500' },
  { type: 'task' as const, icon: CheckSquare, label: 'New Task', bg: 'bg-amber-500' },
];

export function QuickAdd() {
  const [open, setOpen] = useState(false);
  const [modal, setModal] = useState<QuickAddType>(null);
  const { currentWorkspaceId } = useStore();

  const openModal = (type: QuickAddType) => {
    setOpen(false);
    setTimeout(() => setModal(type), 150);
  };

  if (!currentWorkspaceId) return null;

  return (
    <>
      {/* Speed Dial Menu */}
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col-reverse items-center gap-2 sm:gap-3">
        {open && menuItems.map((item, i) => (
          <button
            key={item.type}
            onClick={() => openModal(item.type)}
            className={`flex items-center gap-2 px-3 py-2 rounded-full shadow-lg text-white text-sm font-medium ${item.bg} hover:scale-105 transition-all`}
            style={{ animation: `cardFadeUp 0.25s ease-out ${i * 50}ms both` }}
          >
            <item.icon className="w-4 h-4" />
            <span className="pr-1">{item.label}</span>
          </button>
        ))}

        {/* FAB */}
        <button
          onClick={() => setOpen(!open)}
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-full shadow-xl flex items-center justify-center text-white transition-all duration-200 hover:scale-110"
          style={{
            background: 'linear-gradient(135deg, #7C3AED, #8B5CF6)',
            boxShadow: open ? '0 8px 30px rgba(124,58,237,0.4)' : '0 4px 20px rgba(124,58,237,0.3)',
            animation: 'fabPulse 2s ease-in-out infinite',
          }}
        >
          <Plus className={`w-7 h-7 transition-transform duration-200 ${open ? 'rotate-45' : ''}`} />
        </button>
      </div>

      {/* Backdrop */}
      {open && <div className="fixed inset-0 z-40 bg-black/20" onClick={() => setOpen(false)} />}

      {/* Modals */}
      <TaskModal open={modal === 'task'} onClose={() => setModal(null)} mode="quick" />
      <ProjectModal open={modal === 'project'} onClose={() => setModal(null)} />
    </>
  );
}
