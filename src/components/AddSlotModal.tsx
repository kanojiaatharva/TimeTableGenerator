import React, { useState } from 'react';
import { X, Plus } from 'lucide-react';
import { TimetableSlot, SlotCategory, DayOfWeek, DAYS_OF_WEEK, Course } from '../types';

interface AddSlotModalProps {
  isOpen: boolean;
  initialDay?: DayOfWeek;
  courses: Course[];
  onClose: () => void;
  onAddSlot: (slot: TimetableSlot) => void;
}

export const AddSlotModal: React.FC<AddSlotModalProps> = ({
  isOpen,
  initialDay = 'Monday',
  courses,
  onClose,
  onAddSlot,
}) => {
  const [title, setTitle] = useState('');
  const [day, setDay] = useState<DayOfWeek>(initialDay);
  const [category, setCategory] = useState<SlotCategory>('study_deep');
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('11:30');
  const [courseCode, setCourseCode] = useState<string>(courses[0]?.code || '');
  const [roomOrLocation, setRoomOrLocation] = useState('');
  const [notesOrAdvice, setNotesOrAdvice] = useState('');

  React.useEffect(() => {
    if (initialDay) setDay(initialDay);
  }, [initialDay]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const matchedCourse = courses.find((c) => c.code === courseCode);
    const newSlot: TimetableSlot = {
      id: `slot-${Date.now()}`,
      day,
      startTime,
      endTime,
      title: title.trim() || (matchedCourse ? `Study: ${matchedCourse.name}` : 'Study Session'),
      category,
      courseCode: courseCode || undefined,
      courseColor: matchedCourse?.color || '#6366f1',
      roomOrLocation: roomOrLocation.trim() || undefined,
      notesOrAdvice: notesOrAdvice.trim() || undefined,
      completed: false,
    };

    onAddSlot(newSlot);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-md w-full shadow-lg border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-100">
        
        <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-xs font-semibold text-slate-900">Add New Calendar Slot</h3>
            <p className="text-[11px] text-slate-500">Insert custom lecture, study block, or commitment</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1 rounded-md transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-3 text-xs">
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">Session Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Deep Work: Dynamic Programming, or CS 101 Lecture"
              className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-400 focus:border-slate-400 transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">Related Course</label>
              <select
                value={courseCode}
                onChange={(e) => setCourseCode(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-400 focus:border-slate-400 transition-colors"
              >
                <option value="">None / General</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.code}>
                    {c.code} – {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as SlotCategory)}
                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-400 focus:border-slate-400 transition-colors"
              >
                <option value="study_deep">Deep Study</option>
                <option value="study_review">Review / Flashcards</option>
                <option value="exam_prep">Exam Prep</option>
                <option value="lecture">Lecture</option>
                <option value="lab">Lab</option>
                <option value="seminar">Seminar</option>
                <option value="workout">Workout</option>
                <option value="meal">Meal</option>
                <option value="commitment">Commitment</option>
                <option value="free_buffer">Free Buffer</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">Day</label>
              <select
                value={day}
                onChange={(e) => setDay(e.target.value as DayOfWeek)}
                className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-400 focus:border-slate-400 transition-colors"
              >
                {DAYS_OF_WEEK.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">Start Time</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-400 focus:border-slate-400 transition-colors"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">End Time</label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-400 focus:border-slate-400 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">Room or Location (Optional)</label>
            <input
              type="text"
              value={roomOrLocation}
              onChange={(e) => setRoomOrLocation(e.target.value)}
              placeholder="e.g. Science Library 3rd Floor"
              className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-400 focus:border-slate-400 transition-colors"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">Study Advice or Focus Notes</label>
            <input
              type="text"
              value={notesOrAdvice}
              onChange={(e) => setNotesOrAdvice(e.target.value)}
              placeholder="e.g. Practice 5 Leetcode dynamic programming questions"
              className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-400 focus:border-slate-400 transition-colors"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-slate-600 hover:text-slate-800 font-medium rounded-md"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1 px-3 py-1.5 text-white bg-slate-900 hover:bg-slate-800 rounded-md font-medium transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add to Timetable</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
