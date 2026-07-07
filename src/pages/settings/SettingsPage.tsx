import React, { useState } from 'react';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useNavigate } from 'react-router-dom';
import { Bell, Palette, AlertTriangle, Shield, Trash2, Eye, EyeOff, Settings as SettingsIcon } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import type { UserPreferences } from '@/types';

const defaultPrefs: UserPreferences = {
  theme: 'light',
  deadlineReminders: true,
  sameDayAlerts: true,
  taskCompletionNotifs: true,
  appointmentReminders: true,
  defaultTaskView: 'kanban',
  defaultCalendarView: 'monthly',
  hiddenModules: [],
};

export default function SettingsPage() {
  const { currentUser, updateUser, changePassword, deleteAccount } = useStore();
  const navigate = useNavigate();
  const { toast } = useToast();
  const prefs = currentUser?.preferences || defaultPrefs;

  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [confirmText, setConfirmText] = useState('');

  const updatePrefs = (partial: Partial<UserPreferences>) => {
    updateUser({ preferences: { ...prefs, ...partial } });
  };

  const handleChangePassword = () => {
    if (newPw !== confirmPw) {
      toast({ title: 'Error', description: 'Passwords do not match', variant: 'destructive' });
      return;
    }
    if (newPw.length < 4) {
      toast({ title: 'Error', description: 'Password must be at least 4 characters.', variant: 'destructive' });
      return;
    }
    if (changePassword(currentPw, newPw)) {
      toast({ title: 'Password changed', description: 'Your password has been updated.' });
      setCurrentPw(''); setNewPw(''); setConfirmPw('');
    } else {
      toast({ title: 'Error', description: 'Current password is incorrect.', variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto page-enter pb-10">
      {/* ── Header ─────────────────────────────── */}
      <div className="relative overflow-hidden rounded-[32px] bg-white/60 backdrop-blur-xl border border-white/80 shadow-[0_20px_50px_rgba(0,0,0,0.03)] p-8 sm:p-10">
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-violet-500/10 blur-[60px] rounded-full pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-blue-500/10 blur-[40px] rounded-full pointer-events-none" />
        
        <div className="absolute right-4 bottom-4 opacity-5 pointer-events-none transform rotate-12">
          <SettingsIcon className="w-48 h-48" />
        </div>

        <div className="relative z-10 flex items-center gap-5">
          <div className="w-16 h-16 rounded-[20px] bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-600/30">
            <SettingsIcon className="w-8 h-8 text-white animate-spin-slow" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tight">Settings</h1>
            <p className="text-[14px] font-medium text-gray-500 mt-1">Manage your account preferences and security.</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6">
        {/* ── Appearance ─────────────────────────── */}
        <div className="relative group bg-white/60 backdrop-blur-xl border border-white/80 rounded-[28px] p-6 sm:p-8 shadow-[0_8px_30px_rgba(0,0,0,0.04)] overflow-hidden">
          <div className="absolute -top-16 -right-16 w-48 h-48 bg-blue-500/10 blur-[40px] rounded-full group-hover:scale-150 transition-transform duration-700 pointer-events-none" />
          <div className="absolute -bottom-4 -right-4 text-blue-500/5 group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-700 pointer-events-none">
            <Palette className="w-40 h-40 fill-current" />
          </div>
          
          <div className="relative z-10">
            <h2 className="text-[18px] font-black text-gray-900 mb-6 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500 flex items-center justify-center shadow-lg shadow-blue-500/30">
                <Palette className="w-5 h-5 text-white" />
              </div>
              Appearance
            </h2>
            
            <div>
              <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-wider block mb-3">Theme Preference</Label>
              <div className="flex flex-wrap gap-3">
                {[
                  { value: 'light' as const, label: '☀️ Light Theme', bg: 'bg-white', activeBg: 'bg-blue-50', activeBorder: 'border-blue-500', activeText: 'text-blue-700' },
                  { value: 'dark' as const, label: '🌙 Dark Theme', bg: 'bg-gray-900 text-white', activeBg: 'bg-gray-800', activeBorder: 'border-gray-600', activeText: 'text-white' },
                ].map(thm => (
                  <button
                    key={thm.value}
                    onClick={() => updatePrefs({ theme: thm.value })}
                    className={`px-6 py-3.5 rounded-2xl border-2 text-[14px] font-bold transition-all duration-300 ${
                      prefs.theme === thm.value
                        ? `${thm.activeBorder} ${thm.activeBg} ${thm.activeText} shadow-md`
                        : `border-gray-200 ${thm.bg} text-gray-600 hover:border-blue-300 hover:shadow-sm`
                    }`}
                  >
                    {thm.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── Notifications ──────────────────────── */}
        <div className="relative group bg-white/60 backdrop-blur-xl border border-white/80 rounded-[28px] p-6 sm:p-8 shadow-[0_8px_30px_rgba(0,0,0,0.04)] overflow-hidden">
          <div className="absolute -top-16 -right-16 w-48 h-48 bg-violet-500/10 blur-[40px] rounded-full group-hover:scale-150 transition-transform duration-700 pointer-events-none" />
          <div className="absolute -bottom-4 -right-4 text-violet-500/5 group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-700 pointer-events-none">
            <Bell className="w-40 h-40 fill-current" />
          </div>
          
          <div className="relative z-10">
            <h2 className="text-[18px] font-black text-gray-900 mb-6 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-violet-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
                <Bell className="w-5 h-5 text-white" />
              </div>
              Notifications
            </h2>
            
            <div className="space-y-2">
              {[
                { key: 'deadlineReminders' as const, label: 'Deadline reminders', desc: 'Get notified before tasks and milestones are due' },
                { key: 'appointmentReminders' as const, label: 'Appointment reminders', desc: 'Alerts before your scheduled meetings or classes' },
              ].map(item => (
                <div key={item.key} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl bg-white/50 border border-white/60 hover:bg-white/80 transition-colors gap-4">
                  <div>
                    <div className="text-[14px] font-bold text-gray-900">{item.label}</div>
                    <div className="text-[12px] font-medium text-gray-500 mt-0.5">{item.desc}</div>
                  </div>
                  <Switch 
                    checked={prefs[item.key]} 
                    onCheckedChange={v => updatePrefs({ [item.key]: v })} 
                    className="data-[state=checked]:bg-violet-500"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Security ───────────────────────────── */}
        <div className="relative group bg-white/60 backdrop-blur-xl border border-white/80 rounded-[28px] p-6 sm:p-8 shadow-[0_8px_30px_rgba(0,0,0,0.04)] overflow-hidden">
          <div className="absolute -top-16 -right-16 w-48 h-48 bg-emerald-500/10 blur-[40px] rounded-full group-hover:scale-150 transition-transform duration-700 pointer-events-none" />
          <div className="absolute -bottom-4 -right-4 text-emerald-500/5 group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-700 pointer-events-none">
            <Shield className="w-40 h-40 fill-current" />
          </div>
          
          <div className="relative z-10">
            <h2 className="text-[18px] font-black text-gray-900 mb-6 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/30">
                <Shield className="w-5 h-5 text-white" />
              </div>
              Security
            </h2>
            
            <div className="space-y-4 max-w-md">
              <div className="space-y-1.5">
                <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-wider ml-1">Current Password</Label>
                <div className="relative">
                  <Input 
                    type={showCurrentPw ? 'text' : 'password'} 
                    value={currentPw} 
                    onChange={e => setCurrentPw(e.target.value)} 
                    className="h-12 rounded-2xl border-gray-200 bg-white/80 focus:border-emerald-400 focus:ring-emerald-400/20 text-[15px] shadow-sm pr-12"
                  />
                  <button type="button" className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600 transition-colors" onClick={() => setShowCurrentPw(!showCurrentPw)}>
                    {showCurrentPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-wider ml-1">New Password</Label>
                <div className="relative">
                  <Input 
                    type={showNewPw ? 'text' : 'password'} 
                    value={newPw} 
                    onChange={e => setNewPw(e.target.value)} 
                    className="h-12 rounded-2xl border-gray-200 bg-white/80 focus:border-emerald-400 focus:ring-emerald-400/20 text-[15px] shadow-sm pr-12"
                  />
                  <button type="button" className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600 transition-colors" onClick={() => setShowNewPw(!showNewPw)}>
                    {showNewPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              <div className="space-y-1.5 pb-2">
                <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-wider ml-1">Confirm New Password</Label>
                <Input 
                  type="password" 
                  value={confirmPw} 
                  onChange={e => setConfirmPw(e.target.value)} 
                  className="h-12 rounded-2xl border-gray-200 bg-white/80 focus:border-emerald-400 focus:ring-emerald-400/20 text-[15px] shadow-sm"
                />
              </div>
              <Button onClick={handleChangePassword} className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-6 py-2.5 h-auto rounded-2xl shadow-lg shadow-emerald-500/20 hover:-translate-y-0.5 transition-all">
                Update Password
              </Button>
            </div>
          </div>
        </div>

        {/* ── Danger Zone ────────────────────────── */}
        <div className="relative group bg-white/60 backdrop-blur-xl border border-red-200/60 rounded-[28px] p-6 sm:p-8 shadow-[0_8px_30px_rgba(239,68,68,0.05)] overflow-hidden">
          <div className="absolute -top-16 -right-16 w-48 h-48 bg-red-500/10 blur-[40px] rounded-full group-hover:scale-150 transition-transform duration-700 pointer-events-none" />
          <div className="absolute -bottom-4 -right-4 text-red-500/5 group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-700 pointer-events-none">
            <AlertTriangle className="w-40 h-40 fill-current" />
          </div>
          
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <h2 className="text-[18px] font-black text-red-600 mb-1 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" /> Danger Zone
              </h2>
              <p className="text-[13px] font-medium text-gray-500 max-w-md">
                Permanently delete your account and all associated data. This action is irreversible, so please proceed with caution.
              </p>
            </div>
            <Button variant="destructive" className="font-bold px-6 py-2.5 h-auto rounded-2xl shadow-lg shadow-red-500/20 hover:-translate-y-0.5 transition-all" onClick={() => { setDeleteDialog(true); setConfirmText(''); }}>
              <Trash2 className="w-4 h-4 mr-2" /> Delete Account
            </Button>
          </div>
        </div>
      </div>

      {/* ── Delete Account Dialog ──────────────── */}
      <Dialog open={deleteDialog} onOpenChange={setDeleteDialog}>
        <DialogContent className="rounded-[28px] border-none shadow-[0_30px_60px_rgba(0,0,0,0.15)] bg-white/95 backdrop-blur-xl p-0 overflow-hidden">
          <div className="bg-red-50/80 p-6 border-b border-red-100">
            <DialogHeader>
              <DialogTitle className="text-xl font-black text-red-600 flex items-center gap-2">
                <AlertTriangle className="w-6 h-6" /> Delete Account
              </DialogTitle>
              <DialogDescription className="text-gray-600 font-medium mt-2">
                You are about to permanently delete your account and all associated data. This cannot be undone.
              </DialogDescription>
            </DialogHeader>
          </div>
          <div className="p-6 space-y-4">
            <div className="space-y-2">
              <Label className="text-[12px] font-bold text-gray-500 uppercase tracking-wider ml-1">Type CONFIRM to proceed</Label>
              <Input 
                value={confirmText} 
                onChange={e => setConfirmText(e.target.value)} 
                placeholder="CONFIRM" 
                className="h-12 rounded-2xl border-gray-200 focus:border-red-400 focus:ring-red-400/20 font-bold"
              />
            </div>
          </div>
          <div className="p-6 pt-2 flex items-center justify-end gap-3 bg-gray-50/50">
            <Button variant="ghost" onClick={() => setDeleteDialog(false)} className="rounded-xl font-bold hover:bg-gray-200/50">Cancel</Button>
            <Button variant="destructive" disabled={confirmText !== 'CONFIRM'} onClick={() => { deleteAccount(); navigate('/register'); }} className="rounded-xl font-bold shadow-lg shadow-red-500/20">
              Delete My Account
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
