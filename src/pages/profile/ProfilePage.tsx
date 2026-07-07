import React, { useState, useRef } from 'react';
import { useStore } from '@/store/useStore';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CheckCircle2, FolderKanban, StickyNote, Activity, Camera, Save, User as UserIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function ProfilePage() {
  const { currentUser, updateUser, tasks, projects, currentWorkspaceId } = useStore();
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');

  const wsTasks = tasks.filter(t => t.workspaceId === currentWorkspaceId);
  const wsProjects = projects.filter(p => p.workspaceId === currentWorkspaceId);
  const completedTasks = wsTasks.filter(t => t.status === 'completed').length;
  const activeTasks = wsTasks.filter(t => t.status === 'in-progress').length;
  const initials = currentUser?.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?';

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => updateUser({ avatar: reader.result as string });
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!name.trim() || !email.trim()) return;
    updateUser({ name: name.trim(), email: email.trim(), phone: phone.trim() });
    toast({ title: 'Profile updated', description: 'Your changes have been saved.' });
  };

  const stats = [
    { label: 'Tasks Completed', value: completedTasks, icon: CheckCircle2, color: 'emerald', theme: { orb: 'bg-emerald-500/20', text: 'text-emerald-700', bg: 'bg-emerald-500', shadow: 'shadow-emerald-500/30' } },
    { label: 'Total Projects', value: wsProjects.length, icon: FolderKanban, color: 'blue', theme: { orb: 'bg-blue-500/20', text: 'text-blue-700', bg: 'bg-blue-500', shadow: 'shadow-blue-500/30' } },
    { label: 'Active Tasks', value: activeTasks, icon: Activity, color: 'violet', theme: { orb: 'bg-violet-500/20', text: 'text-violet-700', bg: 'bg-violet-500', shadow: 'shadow-violet-500/30' } },
  ];

  return (
    <div className="space-y-8 max-w-4xl mx-auto page-enter">
      {/* ── Hero Profile Card ──────────────────────── */}
      <div className="relative overflow-hidden rounded-[32px] bg-white/60 backdrop-blur-xl border border-white/80 shadow-[0_20px_50px_rgba(0,0,0,0.05)] pt-0">
        
        {/* Cover Gradient */}
        <div className="relative h-48 sm:h-56 w-full" style={{ background: 'linear-gradient(135deg, #7C3AED, #3B82F6, #2DD4BF)' }}>
          {/* Orbs */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/20 blur-[60px] rounded-full pointer-events-none" />
          <div className="absolute -bottom-20 -left-10 w-48 h-48 bg-white/10 blur-[40px] rounded-full pointer-events-none" />
          
          {/* Watermark */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.05] pointer-events-none">
            <UserIcon className="w-64 h-64 text-white" />
          </div>
        </div>

        <div className="relative z-10 px-6 sm:px-10 pb-8 -mt-20">
          <div className="flex flex-col sm:flex-row sm:items-end gap-6">
            {/* Avatar */}
            <div className="relative group cursor-pointer inline-block" onClick={() => fileRef.current?.click()}>
              <Avatar className="h-[120px] w-[120px] sm:h-[140px] sm:w-[140px] rounded-[32px] border-[6px] border-white shadow-2xl bg-white transition-transform duration-300 group-hover:scale-[1.02]">
                {currentUser?.avatar ? (
                  <AvatarImage src={currentUser.avatar} className="object-cover rounded-[26px]" />
                ) : null}
                <AvatarFallback className="bg-gradient-to-br from-violet-100 to-indigo-100 text-violet-700 text-4xl font-black rounded-[26px]">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="absolute inset-0 rounded-[26px] bg-black/40 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 backdrop-blur-[2px] m-[6px]">
                <Camera className="w-8 h-8 text-white mb-1" />
                <span className="text-white text-[11px] font-bold tracking-wider">CHANGE</span>
              </div>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
            </div>

            {/* Name & Email */}
            <div className="flex-1 pb-2">
              <h1 className="text-3xl sm:text-4xl font-black text-gray-900 tracking-tight">{currentUser?.name}</h1>
              <p className="text-[15px] font-bold text-gray-400 mt-1">{currentUser?.email}</p>
            </div>

            {/* Quick Action */}
            <div className="pb-2">
              <Button onClick={handleSave} className="bg-gray-900 hover:bg-gray-800 text-white font-bold px-6 py-2.5 h-auto rounded-2xl shadow-lg hover:-translate-y-0.5 transition-all w-full sm:w-auto">
                <Save className="w-4 h-4 mr-2" /> Save Profile
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* ── Stats Grid ───────────────────────────── */}
        <div className="md:col-span-5 grid grid-cols-2 gap-4">
          {stats.map(s => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="relative group bg-white/60 backdrop-blur-xl border border-white/80 rounded-[24px] p-5 shadow-[0_8px_25px_rgba(0,0,0,0.03)] hover:shadow-lg hover:-translate-y-1 transition-all duration-300 overflow-hidden cursor-default">
                <div className={`absolute -top-8 -right-8 w-24 h-24 rounded-full blur-[24px] ${s.theme.orb} group-hover:scale-150 transition-transform duration-500`} />
                <div className="relative z-10 flex flex-col items-center text-center gap-3">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${s.theme.bg} text-white shadow-lg ${s.theme.shadow} group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-[28px] font-black text-gray-900 leading-none">{s.value}</div>
                    <div className={`text-[11px] font-bold mt-1.5 uppercase tracking-wider ${s.theme.text}`}>{s.label}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ── Edit Form ────────────────────────────── */}
        <div className="md:col-span-7">
          <div className="bg-white/60 backdrop-blur-xl border border-white/80 rounded-[28px] p-8 shadow-[0_8px_30px_rgba(0,0,0,0.04)] relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/5 blur-[50px] rounded-full pointer-events-none" />
            
            <h2 className="text-[18px] font-black text-gray-900 mb-6 flex items-center gap-2 relative z-10">
              <UserIcon className="w-5 h-5 text-violet-600" /> Personal Details
            </h2>

            <div className="space-y-5 relative z-10">
              <div className="space-y-1.5 group">
                <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-wider ml-1">Full Name</Label>
                <Input 
                  value={name} 
                  onChange={e => setName(e.target.value)} 
                  className="h-12 rounded-2xl border-gray-200 bg-white/80 focus:bg-white focus:border-violet-400 focus:ring-violet-400/20 text-[15px] font-medium shadow-sm transition-all"
                />
              </div>
              <div className="space-y-1.5 group">
                <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-wider ml-1">Email Address</Label>
                <Input 
                  type="email" 
                  value={email} 
                  onChange={e => setEmail(e.target.value)} 
                  className="h-12 rounded-2xl border-gray-200 bg-white/80 focus:bg-white focus:border-violet-400 focus:ring-violet-400/20 text-[15px] font-medium shadow-sm transition-all"
                />
              </div>
              <div className="space-y-1.5 group">
                <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-wider ml-1">
                  Phone Number <span className="text-gray-400 font-medium">(optional)</span>
                </Label>
                <Input 
                  type="tel" 
                  value={phone} 
                  onChange={e => setPhone(e.target.value)} 
                  placeholder="+1 234 567 890" 
                  className="h-12 rounded-2xl border-gray-200 bg-white/80 focus:bg-white focus:border-violet-400 focus:ring-violet-400/20 text-[15px] font-medium shadow-sm transition-all"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
