import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  Circle,
  Plus,
  Filter,
  Sparkles,
  Info
} from 'lucide-react';
import { TimetableResult, TimetableSlot, DayOfWeek, DAYS_OF_WEEK } from '../types';

interface WeeklyGridProps {
  timetable: TimetableResult;
  includeWeekends: boolean;
  onSelectSlot: (slot: TimetableSlot) => void;
  onToggleComplete: (slotId: string) => void;
  onAddSlot: (day?: DayOfWeek) => void;
}

const CATEGORY_STYLES: Record<string, { bg: string; text: string; border: string; label: string }> = {
  lecture: { bg: 'bg-white', text: 'text-slate-900', border: 'border-slate-200', label: 'Lecture' },
  lab: { bg: 'bg-white', text: 'text-slate-900', border: 'border-slate-200', label: 'Lab / Practicum' },
  seminar: { bg: 'bg-white', text: 'text-slate-900', border: 'border-slate-200', label: 'Seminar' },
  study_deep: { bg: 'bg-slate-50/80', text: 'text-slate-900', border: 'border-slate-200', label: 'Deep Study' },
  study_review: { bg: 'bg-slate-50/80', text: 'text-slate-900', border: 'border-slate-200', label: 'Review / Anki' },
  exam_prep: { bg: 'bg-slate-50/80', text: 'text-slate-900', border: 'border-slate-200', label: 'Exam Prep' },
  break: { bg: 'bg-slate-50/40', text: 'text-slate-600', border: 'border-dashed border-slate-200', label: 'Break' },
  meal: { bg: 'bg-slate-50/50', text: 'text-slate-700', border: 'border-slate-200', label: 'Meal' },
  workout: { bg: 'bg-white', text: 'text-slate-900', border: 'border-slate-200', label: 'Workout / Health' },
  commitment: { bg: 'bg-slate-50/60', text: 'text-slate-800', border: 'border-slate-200', label: 'Commitment' },
  free_buffer: { bg: 'bg-slate-50/40', text: 'text-slate-600', border: 'border-dashed border-slate-200', label: 'Buffer / Flex' },
};

// Standard hours range: 7 AM to 10 PM
const HOURS = Array.from({ length: 16 }, (_, i) => i + 7);

export const WeeklyGrid: React.FC<WeeklyGridProps> = ({
  timetable,
  includeWeekends,
  onSelectSlot,
  onToggleComplete,
  onAddSlot,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const visibleDays: DayOfWeek[] = includeWeekends
    ? DAYS_OF_WEEK
    : ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  const filteredSlots = timetable.slots.filter((slot) => {
    if (selectedCategory === 'all') return true;
    if (selectedCategory === 'classes') return slot.category === 'lecture' || slot.category === 'lab' || slot.category === 'seminar';
    if (selectedCategory === 'study') return slot.category === 'study_deep' || slot.category === 'study_review' || slot.category === 'exam_prep';
    if (selectedCategory === 'wellness') return slot.category === 'workout' || slot.category === 'meal' || slot.category === 'break';
    return slot.category === selectedCategory;
  });

  // Helper to convert "HH:MM" to minutes from 07:00
  const timeToMinutes = (timeStr: string): number => {
    const [h, m] = timeStr.split(':').map(Number);
    return (h - 7) * 60 + (m || 0);
  };

  const totalGridHeightMinutes = 16 * 60; // 7am to 11pm = 16 hours
  const pixelsPerMinute = 1.2; // 72px per hour

  return (
    <div className="space-y-3">
      {/* Category Filter & Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-2 rounded-lg border border-slate-200">
        <div className="flex items-center gap-1 overflow-x-auto text-xs">
          <span className="text-slate-400 flex items-center gap-1 pl-1 pr-1.5 font-medium text-[11px]">
            <Filter className="w-3 h-3" /> Filter:
          </span>
          {[
            { id: 'all', label: 'All Slots' },
            { id: 'classes', label: 'Classes & Labs' },
            { id: 'study', label: 'Study & Exam Prep' },
            { id: 'wellness', label: 'Meals & Health' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onAddSlot()}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-md transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Event</span>
          </button>
        </div>
      </div>

      {/* Grid Container */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        {/* Day Column Headers */}
        <div className="grid grid-cols-[60px_repeat(auto-fit,minmax(0,1fr))] border-b border-slate-200 bg-slate-50 sticky top-14 z-20">
          <div className="p-2.5 text-center text-[11px] font-medium text-slate-400 border-r border-slate-200">
            Time
          </div>
          {visibleDays.map((day) => {
            const daySlots = timetable.slots.filter((s) => s.day === day);
            const studyHours = daySlots
              .filter((s) => s.category.includes('study') || s.category === 'exam_prep')
              .reduce((acc, s) => {
                const [sh, sm] = s.startTime.split(':').map(Number);
                const [eh, em] = s.endTime.split(':').map(Number);
                return acc + (eh * 60 + em - (sh * 60 + sm)) / 60;
              }, 0);

            return (
              <div
                key={day}
                className="p-2.5 text-center border-r border-slate-200 last:border-r-0 min-w-0"
              >
                <p className="text-xs font-semibold text-slate-900 truncate">{day}</p>
                <p className="text-[10px] text-slate-500 font-normal truncate">
                  {studyHours > 0 ? `${studyHours.toFixed(1)}h study` : 'Rest day'}
                </p>
              </div>
            );
          })}
        </div>

        {/* Timetable Body */}
        <div className="relative overflow-x-auto">
          <div
            className="grid grid-cols-[60px_repeat(auto-fit,minmax(0,1fr))] relative"
            style={{ minHeight: `${HOURS.length * 72}px`, minWidth: visibleDays.length > 5 ? '800px' : '650px' }}
          >
            {/* Left Time Markers */}
            <div className="border-r border-slate-200 bg-slate-50/50 select-none">
              {HOURS.map((hour) => (
                <div
                  key={hour}
                  className="h-[72px] border-b border-slate-200/60 text-[11px] font-medium text-slate-400 pr-2 pt-1 text-right"
                >
                  {hour > 12 ? `${hour - 12} PM` : hour === 12 ? '12 PM' : `${hour} AM`}
                </div>
              ))}
            </div>

            {/* Day Columns with Slots */}
            {visibleDays.map((day) => {
              const daySlots = filteredSlots.filter((s) => s.day === day);

              return (
                <div
                  key={day}
                  className="relative border-r border-slate-200 last:border-r-0 bg-white hover:bg-slate-50/30 transition-colors"
                >
                  {/* Background Hour Grid Lines */}
                  {HOURS.map((hour) => (
                    <div
                      key={hour}
                      className="h-[72px] border-b border-slate-100 hover:bg-indigo-50/20 cursor-pointer"
                      onClick={() => onAddSlot(day)}
                      title={`Click to add slot on ${day} at ${hour}:00`}
                    />
                  ))}

                  {/* Rendered Event Slots */}
                  {daySlots.map((slot) => {
                    const startMin = Math.max(0, timeToMinutes(slot.startTime));
                    const endMin = Math.min(totalGridHeightMinutes, timeToMinutes(slot.endTime));
                    const durationMin = Math.max(25, endMin - startMin);

                    const topPx = startMin * pixelsPerMinute;
                    const heightPx = Math.max(34, durationMin * pixelsPerMinute - 4);

                    const catStyle = CATEGORY_STYLES[slot.category] || CATEGORY_STYLES.free_buffer;

                    return (
                      <div
                        key={slot.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectSlot(slot);
                        }}
                        style={{
                          top: `${topPx}px`,
                          height: `${heightPx}px`,
                          borderLeftColor: slot.courseColor || '#52525b',
                          borderLeftWidth: '3px',
                        }}
                        className={`absolute left-1 right-1 rounded-md border p-1.5 text-xs transition-all cursor-pointer hover:border-slate-400 hover:z-30 overflow-hidden ${
                          slot.completed
                            ? 'bg-slate-100/90 text-slate-400 border-slate-200 opacity-60 line-through'
                            : `${catStyle.bg} ${catStyle.border}`
                        }`}
                      >
                        <div className="flex items-start justify-between gap-1 leading-tight">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1">
                              {slot.courseCode && (
                                <span className="font-mono font-medium text-[10px] px-1 py-0.2 rounded bg-slate-100 text-slate-700 shrink-0">
                                  {slot.courseCode}
                                </span>
                              )}
                              <span
                                className={`font-medium truncate text-[11px] ${
                                  slot.completed ? 'text-slate-500' : 'text-slate-900'
                                }`}
                              >
                                {slot.title}
                              </span>
                            </div>
                            <div className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                              <Clock className="w-2.5 h-2.5 shrink-0" />
                              <span>{slot.startTime} - {slot.endTime}</span>
                            </div>
                            {slot.roomOrLocation && heightPx > 50 && (
                              <div className="text-[9.5px] text-slate-400 flex items-center gap-0.5 truncate mt-0.5">
                                <MapPin className="w-2.5 h-2.5 shrink-0" />
                                <span className="truncate">{slot.roomOrLocation}</span>
                              </div>
                            )}
                          </div>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleComplete(slot.id);
                            }}
                            className="text-slate-400 hover:text-emerald-600 p-0.5 shrink-0"
                            title={slot.completed ? 'Mark uncompleted' : 'Mark completed'}
                          >
                            {slot.completed ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Circle className="w-3.5 h-3.5 hover:text-indigo-600" />
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
