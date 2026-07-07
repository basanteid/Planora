import React, { useState } from 'react';
import { CalendarWidget } from '@/components/common/CalendarWidget';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Calendar, Plus, CalendarClock, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';

export default function CalendarPage() {
  const navigate = useNavigate();
  const today = new Date();

  return (
    <div className="space-y-6 page-enter">
      {/* ── Header ─────────────────────────────── */}
      <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-violet-600 via-indigo-600 to-purple-700 px-8 py-8 shadow-[0_20px_50px_rgba(124,58,237,0.2)]">
        {/* Background decorations */}
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }} />
        <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full blur-[80px] bg-white/15 animate-pulse" />
        <div className="absolute -bottom-10 -left-10 w-48 h-48 rounded-full blur-[60px] bg-indigo-400/20" />
        {/* Giant watermark */}
        <div className="absolute -right-4 -bottom-4 text-white/5 transform rotate-12">
          <Calendar className="w-56 h-56 fill-current" />
        </div>

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-lg">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Calendar</h1>
                <p className="text-white/60 text-[13px] font-medium">{format(today, 'EEEE, MMMM d, yyyy')}</p>
              </div>
            </div>
            <p className="text-purple-100/80 text-[15px] font-medium max-w-md">
              All your deadlines, milestones and appointments in one place.
            </p>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button className="bg-white/15 backdrop-blur-md hover:bg-white/25 text-white font-bold px-5 py-3 h-auto rounded-2xl border border-white/20 shadow-lg hover:-translate-y-0.5 transition-all duration-300 w-full sm:w-auto">
                <Plus className="w-4 h-4 mr-2" /> Quick Add
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[220px] rounded-2xl border-white/20 shadow-xl backdrop-blur-xl bg-white/95 p-1.5">
              <DropdownMenuItem onClick={() => navigate('/tasks')} className="cursor-pointer rounded-xl px-3 py-2.5 font-bold text-[13px] hover:bg-violet-50 transition-colors">
                <CalendarClock className="w-4 h-4 mr-2 text-red-500" /> New Deadline (Task)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* ── Calendar ──────────────────────────── */}
      <div className="mt-2">
        <CalendarWidget variant="full" />
      </div>
    </div>
  );
}
