import React, { useState } from 'react';
import {
  X,
  Clock,
  MapPin,
  Sparkles,
  Trash2,
  CheckCircle2,
  Circle,
  Lightbulb,
  Edit2,
  Check
} from 'lucide-react';
import { TimetableSlot, SlotCategory, DayOfWeek, DAYS_OF_WEEK } from '../types';

interface SlotModalProps {
  slot: TimetableSlot | null;
  onClose: () => void;
  onUpdateSlot: (updatedSlot: TimetableSlot) => void;
  onDeleteSlot: (slotId: string) => void;
  onToggleComplete: (slotId: string) => void;
}

export const SlotModal: React.FC<SlotModalProps> = ({
  slot,
  onClose,
  onUpdateSlot,
  onDeleteSlot,
  onToggleComplete,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<TimetableSlot | null>(slot);
  const [aiTipLoading, setAiTipLoading] = useState(false);
  const [smartTip, setSmartTip] = useState<{ techniqueName: string; actionableGuidance: string; recommendedInterval: string } | null>(null);

  React.useEffect(() => {
    setDraft(slot);
    setIsEditing(false);
    setSmartTip(null);
  }, [slot]);

  if (!slot || !draft) return null;

  const handleFetchSmartTip = async () => {
    try {
      setAiTipLoading(true);
      const res = await fetch('/api/study-tip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseName: draft.title,
          courseCode: draft.courseCode || '',
          examTopics: draft.notesOrAdvice || '',
        }),
      });
      const data = await res.json();
      setSmartTip(data);
    } catch (err) {
      console.error('Failed to load study tip:', err);
    } finally {
      setAiTipLoading(false);
    }
  };

  const handleSaveEdit = () => {
    onUpdateSlot(draft);
    setIsEditing(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-150">
        
        {/* Header with Course Color Banner */}
        <div
          className="p-5 text-white flex items-start justify-between relative"
          style={{ backgroundColor: draft.courseColor || '#4f46e5' }}
        >
          <div className="min-w-0 pr-6">
            <div className="flex items-center gap-2 mb-1">
              {draft.courseCode && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/20 text-white uppercase tracking-wider">
                  {draft.courseCode}
                </span>
              )}
              <span className="text-[11px] font-medium capitalize bg-black/20 px-2 py-0.5 rounded-full">
                {draft.category.replace('_', ' ')}
              </span>
            </div>
            <h3 className="text-lg font-bold tracking-tight text-white leading-snug">
              {draft.title}
            </h3>
          </div>

          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4">
          
          {/* View Mode */}
          {!isEditing ? (
            <div className="space-y-4">
              {/* Timing & Location */}
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Scheduled Time</span>
                  <div className="flex items-center gap-1 font-semibold text-slate-800 mt-0.5">
                    <Clock className="w-3.5 h-3.5 text-indigo-500" />
                    <span>{draft.day}, {draft.startTime} – {draft.endTime}</span>
                  </div>
                </div>

                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Location</span>
                  <div className="flex items-center gap-1 font-semibold text-slate-800 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                    <span>{draft.roomOrLocation || 'Not specified'}</span>
                  </div>
                </div>
              </div>

              {/* AI Coaching Note */}
              {draft.notesOrAdvice && (
                <div className="bg-indigo-50/70 border border-indigo-100 p-3.5 rounded-xl text-xs space-y-1">
                  <div className="flex items-center gap-1.5 text-indigo-900 font-bold text-[11px]">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                    <span>AI Scheduling Rationale & Study Goal</span>
                  </div>
                  <p className="text-indigo-950 leading-relaxed">
                    {draft.notesOrAdvice}
                  </p>
                </div>
              )}

              {/* Dynamic AI Study Technique Recommendation */}
              {smartTip ? (
                <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-xl text-xs space-y-1 animate-in fade-in duration-200">
                  <div className="flex items-center gap-1.5 text-amber-900 font-bold text-[11px]">
                    <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
                    <span>{smartTip.techniqueName}</span>
                  </div>
                  <p className="text-amber-950 leading-relaxed">
                    {smartTip.actionableGuidance}
                  </p>
                  {smartTip.recommendedInterval && (
                    <p className="text-[10px] text-amber-800/80 font-medium pt-1">
                      Target Rhythm: {smartTip.recommendedInterval}
                    </p>
                  )}
                </div>
              ) : (
                <button
                  onClick={handleFetchSmartTip}
                  disabled={aiTipLoading}
                  className="w-full flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold text-indigo-700 bg-indigo-50/50 hover:bg-indigo-100 border border-indigo-200 rounded-xl transition-colors"
                >
                  <Sparkles className={`w-3.5 h-3.5 ${aiTipLoading ? 'animate-spin' : ''}`} />
                  <span>{aiTipLoading ? 'Generating cognitive technique...' : 'Ask AI for High-Yield Study Technique'}</span>
                </button>
              )}

              {/* Status Toggle */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <button
                  onClick={() => onToggleComplete(draft.id)}
                  className="flex items-center gap-2 text-xs font-semibold text-slate-700 hover:text-slate-900"
                >
                  {draft.completed ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span className="text-emerald-700">Completed Session</span>
                    </>
                  ) : (
                    <>
                      <Circle className="w-4 h-4 text-slate-400" />
                      <span>Mark as Complete</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50"
                  >
                    <Edit2 className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => {
                      onDeleteSlot(draft.id);
                      onClose();
                    }}
                    className="flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-700 px-2.5 py-1.5 rounded-lg border border-rose-200 hover:bg-rose-50"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Edit Mode Form */
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Session Title</label>
                <input
                  type="text"
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  className="w-full text-xs px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">Day</label>
                  <select
                    value={draft.day}
                    onChange={(e) => setDraft({ ...draft, day: e.target.value as DayOfWeek })}
                    className="w-full text-xs px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    {DAYS_OF_WEEK.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">Category</label>
                  <select
                    value={draft.category}
                    onChange={(e) => setDraft({ ...draft, category: e.target.value as SlotCategory })}
                    className="w-full text-xs px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <option value="lecture">Lecture</option>
                    <option value="lab">Lab / Practicum</option>
                    <option value="seminar">Seminar</option>
                    <option value="study_deep">Deep Study</option>
                    <option value="study_review">Review / Flashcards</option>
                    <option value="exam_prep">Exam Prep</option>
                    <option value="workout">Workout / Sports</option>
                    <option value="meal">Meal</option>
                    <option value="break">Break</option>
                    <option value="commitment">Commitment</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">Start Time</label>
                  <input
                    type="time"
                    value={draft.startTime}
                    onChange={(e) => setDraft({ ...draft, startTime: e.target.value })}
                    className="w-full text-xs px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">End Time</label>
                  <input
                    type="time"
                    value={draft.endTime}
                    onChange={(e) => setDraft({ ...draft, endTime: e.target.value })}
                    className="w-full text-xs px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Location / Room</label>
                <input
                  type="text"
                  value={draft.roomOrLocation || ''}
                  onChange={(e) => setDraft({ ...draft, roomOrLocation: e.target.value })}
                  placeholder="e.g. Science Library Room 204"
                  className="w-full text-xs px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Study Goal / Notes</label>
                <textarea
                  rows={2}
                  value={draft.notesOrAdvice || ''}
                  onChange={(e) => setDraft({ ...draft, notesOrAdvice: e.target.value })}
                  className="w-full text-xs px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  className="flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Save Changes</span>
                </button>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
