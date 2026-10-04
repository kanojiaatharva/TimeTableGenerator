import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  Calendar,
  AlertCircle,
  Loader2,
  CheckCircle,
  SlidersHorizontal,
  FileText
} from 'lucide-react';
import { StudentProfile, TimetableResult, TimetableSlot, DayOfWeek } from './types';
import { PRESET_PROFILES } from './data/presets';
import { loadSavedProfile, saveProfile, loadSavedTimetable, saveTimetable } from './utils/storage';
import { Header } from './components/Header';
import { WeeklyGrid } from './components/WeeklyGrid';
import { DailyAgenda } from './components/DailyAgenda';
import { StrategyAnalytics } from './components/StrategyAnalytics';
import { ProfileDrawer } from './components/ProfileDrawer';
import { SlotModal } from './components/SlotModal';
import { AddSlotModal } from './components/AddSlotModal';
import { AiAdjusterBar } from './components/AiAdjusterBar';

export default function App() {
  const [profile, setProfile] = useState<StudentProfile>(loadSavedProfile);
  const [timetable, setTimetable] = useState<TimetableResult | null>(loadSavedTimetable);
  const [activeView, setActiveView] = useState<'week' | 'agenda' | 'strategy'>('week');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isRefining, setIsRefining] = useState<boolean>(false);
  const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);
  const [selectedSlot, setSelectedSlot] = useState<TimetableSlot | null>(null);
  const [isAddSlotOpen, setIsAddSlotOpen] = useState<boolean>(false);
  const [addSlotInitialDay, setAddSlotInitialDay] = useState<DayOfWeek | undefined>(undefined);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const showNotification = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification((curr) => (curr?.message === message ? null : curr));
    }, 4000);
  };

  // Generate Timetable from AI backend
  const handleGenerate = async (overrideProfile?: StudentProfile) => {
    const targetProfile = overrideProfile || profile;
    setIsGenerating(true);
    try {
      const res = await fetch('/api/generate-timetable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile: targetProfile }),
      });

      if (!res.ok) {
        throw new Error(`Server returned ${res.status}`);
      }

      const data: TimetableResult = await res.json();
      setTimetable(data);
      saveTimetable(data);
      saveProfile(targetProfile);

      // Trigger pleasant celebratory confetti
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.7 },
        });
      } catch (e) {
        // ignore
      }

      showNotification('AI Timetable successfully generated & balanced!', 'success');
    } catch (err: any) {
      console.error('Generation error:', err);
      showNotification('Failed to generate timetable. Please try again.', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  // Initial load auto-generation if user has no stored timetable
  useEffect(() => {
    if (!timetable) {
      handleGenerate(profile);
    }
  }, []);

  // Natural Language AI Refinement
  const handleRefine = async (instruction: string) => {
    if (!timetable) return;
    setIsRefining(true);
    try {
      const res = await fetch('/api/refine-timetable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentTimetable: timetable,
          profile,
          instruction,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Refinement failed');
      }

      const updated: TimetableResult = await res.json();
      setTimetable(updated);
      saveTimetable(updated);
      showNotification(`AI adjusted timetable: "${instruction}"`, 'success');
    } catch (err: any) {
      console.error('Refine error:', err);
      showNotification(err.message || 'Could not adjust timetable.', 'error');
    } finally {
      setIsRefining(false);
    }
  };

  // Toggle Slot Completed
  const handleToggleComplete = (slotId: string) => {
    if (!timetable) return;
    const updatedSlots = timetable.slots.map((s) =>
      s.id === slotId ? { ...s, completed: !s.completed } : s
    );
    const updated = { ...timetable, slots: updatedSlots };
    setTimetable(updated);
    saveTimetable(updated);

    if (selectedSlot && selectedSlot.id === slotId) {
      setSelectedSlot({ ...selectedSlot, completed: !selectedSlot.completed });
    }
  };

  // Update Slot
  const handleUpdateSlot = (updatedSlot: TimetableSlot) => {
    if (!timetable) return;
    const updatedSlots = timetable.slots.map((s) =>
      s.id === updatedSlot.id ? updatedSlot : s
    );
    const updated = { ...timetable, slots: updatedSlots };
    setTimetable(updated);
    saveTimetable(updated);
    setSelectedSlot(updatedSlot);
    showNotification('Event details updated', 'info');
  };

  // Delete Slot
  const handleDeleteSlot = (slotId: string) => {
    if (!timetable) return;
    const updatedSlots = timetable.slots.filter((s) => s.id !== slotId);
    const updated = { ...timetable, slots: updatedSlots };
    setTimetable(updated);
    saveTimetable(updated);
    showNotification('Event removed from schedule', 'info');
  };

  // Add Custom Slot
  const handleAddSlot = (newSlot: TimetableSlot) => {
    if (!timetable) return;
    const updated = {
      ...timetable,
      slots: [...timetable.slots, newSlot],
    };
    setTimetable(updated);
    saveTimetable(updated);
    showNotification('New event added to calendar', 'success');
  };

  // Load Archetype Preset
  const handleLoadPreset = (key: string) => {
    const selected = PRESET_PROFILES[key];
    if (selected) {
      setProfile(selected.profile);
      saveProfile(selected.profile);
      handleGenerate(selected.profile);
      showNotification(`Loaded preset: ${selected.label}`, 'info');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-2 duration-150">
          <div
            className={`px-3.5 py-2.5 rounded-md shadow-md border flex items-center gap-2 text-xs font-medium ${
              notification.type === 'success'
                ? 'bg-slate-900 text-emerald-400 border-slate-800'
                : notification.type === 'error'
                ? 'bg-slate-900 text-rose-400 border-slate-800'
                : 'bg-slate-900 text-slate-200 border-slate-800'
            }`}
          >
            {notification.type === 'success' ? (
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : notification.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            ) : (
              <Sparkles className="w-4 h-4 text-slate-400 shrink-0" />
            )}
            <span>{notification.message}</span>
          </div>
        </div>
      )}

      {/* Top Application Header */}
      <Header
        activeView={activeView}
        setActiveView={setActiveView}
        profile={profile}
        timetable={timetable}
        isGenerating={isGenerating}
        onGenerate={() => handleGenerate()}
        onOpenProfile={() => setIsProfileOpen(true)}
        onLoadPreset={handleLoadPreset}
      />

      {/* Main App Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-5">
        
        {/* Printable View Title (Only visible during print) */}
        <div className="hidden print:block mb-6 border-b border-slate-300 pb-4">
          <h1 className="text-2xl font-bold text-slate-900">{timetable?.title || 'Weekly Student Timetable'}</h1>
          <p className="text-xs text-slate-600 mt-1">
            Student: {profile.studentName} · {profile.academicLevel} ({profile.major}) · Generated by Gemini
          </p>
        </div>

        {/* Loading Banner when generating */}
        {isGenerating && (
          <div className="bg-slate-900 text-slate-100 p-3.5 rounded-lg border border-slate-800 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Loader2 className="w-4 h-4 animate-spin text-slate-400 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-slate-100">Gemini AI is analyzing your workload & energy curve...</p>
                <p className="text-[11px] text-slate-400">
                  Resolving conflicts, clustering deep work for {profile.chronotype.replace('_', ' ')} hours, and spacing repetition.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Active View Rendering */}
        {timetable ? (
          <>
            {activeView === 'week' && (
              <WeeklyGrid
                timetable={timetable}
                includeWeekends={profile.includeWeekends}
                onSelectSlot={(slot) => setSelectedSlot(slot)}
                onToggleComplete={handleToggleComplete}
                onAddSlot={(day) => {
                  setAddSlotInitialDay(day);
                  setIsAddSlotOpen(true);
                }}
              />
            )}

            {activeView === 'agenda' && (
              <DailyAgenda
                timetable={timetable}
                onSelectSlot={(slot) => setSelectedSlot(slot)}
                onToggleComplete={handleToggleComplete}
              />
            )}

            {activeView === 'strategy' && (
              <StrategyAnalytics
                timetable={timetable}
                profile={profile}
              />
            )}

            {/* Conversational AI Timetable Tuning Bar */}
            <div className="print:hidden pt-1">
              <AiAdjusterBar
                onRefine={handleRefine}
                isRefining={isRefining}
              />
            </div>
          </>
        ) : (
          /* Empty / Initial State */
          <div className="bg-white rounded-lg border border-slate-200 p-10 text-center max-w-md mx-auto space-y-3">
            <div className="w-9 h-9 rounded-md bg-slate-100 text-slate-700 flex items-center justify-center mx-auto">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Generate Your Smart Student Timetable</h2>
              <p className="text-xs text-slate-500 mt-1">
                Customize your courses, exam targets, and biological chronotype to create an optimized weekly timetable.
              </p>
            </div>
            <button
              onClick={() => handleGenerate()}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-md transition-colors"
            >
              Generate Weekly Timetable
            </button>
          </div>
        )}

      </main>

      {/* Modals & Drawers */}
      <ProfileDrawer
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        profile={profile}
        onSaveProfile={(p) => {
          setProfile(p);
          saveProfile(p);
          showNotification('Profile and course settings saved', 'info');
        }}
        onGenerateImmediately={(p) => {
          setProfile(p);
          saveProfile(p);
          handleGenerate(p);
        }}
      />

      <SlotModal
        slot={selectedSlot}
        onClose={() => setSelectedSlot(null)}
        onUpdateSlot={handleUpdateSlot}
        onDeleteSlot={handleDeleteSlot}
        onToggleComplete={handleToggleComplete}
      />

      <AddSlotModal
        isOpen={isAddSlotOpen}
        initialDay={addSlotInitialDay}
        courses={profile.courses}
        onClose={() => {
          setIsAddSlotOpen(false);
          setAddSlotInitialDay(undefined);
        }}
        onAddSlot={handleAddSlot}
      />

      {/* Subtle Footer */}
      <footer className="border-t border-slate-200/80 bg-white py-4 mt-auto print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-800">AI Student Timetable Generator</span>
            <span>·</span>
            <span>Spaced Repetition & Chronotype Optimization</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsProfileOpen(true)}
              className="hover:text-slate-800 transition-colors"
            >
              Configure Schedule
            </button>
            <span>·</span>
            <button
              onClick={() => window.print()}
              className="hover:text-slate-800 transition-colors"
            >
              Print Sheet
            </button>
          </div>
        </div>
      </footer>

    </div>
  );
}
