import React from 'react';
import { useStore } from '@/store/useStore';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, ArrowRight, Edit2, Trash2, Briefcase, Code, BookOpen, Building2, Target, FolderKanban, CheckSquare, Calendar as CalendarIcon, Rocket } from 'lucide-react';
import workspacesOrganize from '@/assets/illustrations/workspaces-organize.png';
import { format } from 'date-fns';

const typeIcons: Record<string, { icon: React.ReactNode, bg: string, text: string }> = {
  'Freelance': { icon: <Briefcase className="w-3.5 h-3.5" />, bg: 'bg-emerald-100', text: 'text-emerald-700' },
  'Development': { icon: <Code className="w-3.5 h-3.5" />, bg: 'bg-blue-100', text: 'text-blue-700' },
  'Study': { icon: <BookOpen className="w-3.5 h-3.5" />, bg: 'bg-amber-100', text: 'text-amber-700' },
  'Business': { icon: <Building2 className="w-3.5 h-3.5" />, bg: 'bg-violet-100', text: 'text-violet-700' },
  'Personal': { icon: <Target className="w-3.5 h-3.5" />, bg: 'bg-rose-100', text: 'text-rose-700' },
};

export default function WorkspacesPage() {
  const { workspaces, currentUser, projects, tasks, deleteWorkspace, setCurrentWorkspace } = useStore();
  const navigate = useNavigate();
  const myWorkspaces = workspaces.filter(w => w.userId === currentUser?.id);

  const enterWorkspace = (id: string) => {
    setCurrentWorkspace(id);
    navigate('/dashboard');
  };

  const getProjectCount = (wsId: string) => projects.filter(p => p.workspaceId === wsId).length;
  const getTaskCount = (wsId: string) => tasks.filter(t => t.workspaceId === wsId).length;

  return (
    <div className="min-h-screen relative bg-slate-50 overflow-hidden page-enter">
      {/* ── Global Ambient Background ───────────────── */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[50vw] h-[50vw] bg-violet-400/20 blur-[120px] rounded-full animate-pulse-slow mix-blend-multiply" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[45vw] h-[45vw] bg-blue-400/20 blur-[120px] rounded-full animate-pulse-slow mix-blend-multiply" style={{ animationDelay: '2s' }} />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto p-4 md:p-8 pt-8">
        {/* ── Hero Banner ─────────────────────────────── */}
        <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-violet-600 to-indigo-600 p-8 md:p-12 mb-10 shadow-[0_20px_50px_rgba(124,58,237,0.2)] text-white">
          <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 blur-[40px] rounded-full -translate-y-1/2 translate-x-1/4 pointer-events-none" />
          <div className="absolute bottom-0 left-1/4 w-64 h-64 bg-white/10 blur-[40px] rounded-full translate-y-1/2 pointer-events-none" />
          
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex-1 text-center md:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[12px] font-bold tracking-wider mb-4">
                <Rocket className="w-4 h-4 text-violet-200" /> PLANORA SPACES
              </div>
              <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-3">Your Workspaces</h1>
              <p className="text-white/80 text-lg font-medium mb-8 max-w-md mx-auto md:mx-0">
                Switch between your different environments to keep your projects, tasks, and goals perfectly isolated and organized.
              </p>
              <Button
                onClick={() => navigate('/workspaces/new')}
                className="bg-white text-violet-700 hover:bg-gray-50 hover:scale-105 font-bold shadow-xl transition-all duration-300 h-14 px-8 rounded-2xl text-lg"
              >
                <Plus className="w-5 h-5 mr-2" />
                Create New Workspace
              </Button>
            </div>
            <div className="hidden md:block relative">
              <div className="absolute inset-0 bg-white/20 blur-2xl rounded-full mix-blend-overlay" />
              <img src={workspacesOrganize} alt="Workspaces" className="relative z-10 drop-shadow-2xl w-64 h-64 object-contain animate-float" />
            </div>
          </div>
        </div>

        {/* ── Content ─────────────────────────────────── */}
        {myWorkspaces.length === 0 ? (
          <div className="relative overflow-hidden flex flex-col items-center justify-center py-20 text-center bg-white/60 backdrop-blur-xl rounded-[32px] border border-white/80 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
            <div className="w-24 h-24 rounded-[32px] bg-violet-50 border border-violet-100 flex items-center justify-center mb-6 shadow-inner rotate-3">
              <Briefcase className="w-12 h-12 text-violet-400" />
            </div>
            <h2 className="text-2xl font-black text-gray-900 mb-2 tracking-tight">No workspaces yet</h2>
            <p className="text-[15px] font-medium text-gray-500 max-w-md mx-auto mb-8">
              Create your first workspace to start organizing your projects, tasks, and goals in a dedicated environment.
            </p>
            <Button onClick={() => navigate('/workspaces/new')} className="bg-gray-900 hover:bg-gray-800 text-white font-bold h-12 px-6 rounded-2xl shadow-lg hover:-translate-y-0.5 transition-all">
              <Plus className="w-5 h-5 mr-2" />
              Create Workspace
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 stagger-enter">
            {myWorkspaces.map((ws, i) => {
              const typeStyling = ws.type && typeIcons[ws.type] ? typeIcons[ws.type] : typeIcons['Personal'];
              const customColor = (ws as any).color || '#7C3AED';
              
              return (
                <div
                  key={ws.id}
                  className="group relative bg-white/60 backdrop-blur-xl rounded-[28px] border border-white/80 shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)] hover:-translate-y-2 transition-all duration-500 overflow-hidden cursor-pointer"
                  onClick={() => enterWorkspace(ws.id)}
                >
                  {/* Glowing Top Line based on workspace color */}
                  <div className="absolute top-0 left-0 w-full h-1.5 opacity-80" style={{ backgroundColor: customColor }} />
                  
                  {/* Subtle Orb for Hover Effect */}
                  <div className="absolute -top-16 -right-16 w-32 h-32 rounded-full blur-[40px] transition-transform duration-700 group-hover:scale-150 pointer-events-none" style={{ backgroundColor: customColor, opacity: 0.15 }} />

                  <div className="p-6 relative z-10">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1 min-w-0 pr-4">
                        <h3 className="text-xl font-black text-gray-900 truncate tracking-tight">{ws.name}</h3>
                        {ws.type && (
                          <Badge className={`mt-2 gap-1.5 border-0 font-bold px-2.5 py-0.5 shadow-sm ${typeStyling.bg} ${typeStyling.text}`}>
                            {typeStyling.icon}
                            {ws.type}
                          </Badge>
                        )}
                      </div>
                      
                      {/* Action Buttons (visible on hover) */}
                      <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300" onClick={e => e.stopPropagation()}>
                        <Button variant="ghost" size="icon" className="w-8 h-8 rounded-xl bg-white/80 hover:bg-white shadow-sm text-gray-500 hover:text-blue-600 border border-gray-100" onClick={() => navigate(`/workspaces/${ws.id}/edit`)}>
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="w-8 h-8 rounded-xl bg-white/80 hover:bg-white shadow-sm text-gray-500 hover:text-red-600 border border-gray-100" onClick={() => deleteWorkspace(ws.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    <p className="text-[13px] font-medium text-gray-500 mb-6 line-clamp-2 min-h-[40px]">
                      {ws.description || 'No description provided for this workspace.'}
                    </p>

                    <div className="flex items-center gap-4 mb-6">
                      <div className="flex-1 bg-gray-50 rounded-2xl p-3 border border-gray-100/50 flex flex-col items-center justify-center gap-1 group-hover:bg-white group-hover:shadow-sm transition-all">
                        <FolderKanban className="w-5 h-5 text-gray-400" />
                        <span className="text-[15px] font-black text-gray-900">{getProjectCount(ws.id)}</span>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Projects</span>
                      </div>
                      <div className="flex-1 bg-gray-50 rounded-2xl p-3 border border-gray-100/50 flex flex-col items-center justify-center gap-1 group-hover:bg-white group-hover:shadow-sm transition-all">
                        <CheckSquare className="w-5 h-5 text-gray-400" />
                        <span className="text-[15px] font-black text-gray-900">{getTaskCount(ws.id)}</span>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Tasks</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-gray-100/80">
                      <span className="text-[11px] font-bold text-gray-400 flex items-center gap-1.5 uppercase tracking-wider">
                        <CalendarIcon className="w-3.5 h-3.5" />
                        {format(new Date(ws.createdAt), 'MMM d, yyyy')}
                      </span>
                      <div className="w-8 h-8 rounded-full bg-gray-900 flex items-center justify-center group-hover:scale-110 group-hover:bg-violet-600 transition-all shadow-md">
                        <ArrowRight className="w-4 h-4 text-white" />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
