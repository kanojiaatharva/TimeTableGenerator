import React, { useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  BookOpen,
  Briefcase,
  Clock,
  Sparkles,
  Sun,
  Sunset,
  Moon,
  AlertCircle,
  CalendarDays
} from 'lucide-react';
import { StudentProfile, Course, FixedCommitment, DayOfWeek, DAYS_OF_WEEK } from '../types';
import { PRESET_PROFILES } from '../data/presets';

interface ProfileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  profile: StudentProfile;
  onSaveProfile: (profile: StudentProfile) => void;
  onGenerateImmediately: (profile: StudentProfile) => void;
}

const PRESET_COLORS = [
  '#3b82f6', // blue
  '#8b5cf6', // purple
  '#ec4899', // pink
  '#10b981', // emerald
  '#f59e0b', // amber
  '#06b6d4', // cyan
  '#ef4444', // red
  '#6366f1', // indigo
];

export const ProfileDrawer: React.FC<ProfileDrawerProps> = ({
  isOpen,
  onClose,
  profile,
  onSaveProfile,
  onGenerateImmediately,
}) => {
  const [activeTab, setActiveTab] = useState<'academics' | 'courses' | 'commitments'>('courses');
  const [draft, setDraft] = useState<StudentProfile>(profile);

  // Sync draft when opened or profile changes
  React.useEffect(() => {
    setDraft(profile);
  }, [profile, isOpen]);

  if (!isOpen) return null;

  const handleAddCourse = () => {
    const newCourse: Course = {
      id: `c-${Date.now()}`,
      name: 'New Course',
      code: 'SUBJ 101',
      color: PRESET_COLORS[draft.courses.length % PRESET_COLORS.length],
      credits: 3,
      priority: 'medium',
      weeklyStudyTargetHours: 5,
      fixedSessions: [
        {
          id: `fs-${Date.now()}`,
          day: 'Monday',
          startTime: '10:00',
          endTime: '11:30',
          room: 'Hall A'
        }
      ]
    };
    setDraft({ ...draft, courses: [...draft.courses, newCourse] });
  };

  const handleUpdateCourse = (index: number, updated: Partial<Course>) => {
    const newCourses = [...draft.courses];
    newCourses[index] = { ...newCourses[index], ...updated };
    setDraft({ ...draft, courses: newCourses });
  };

  const handleRemoveCourse = (index: number) => {
    const newCourses = draft.courses.filter((_, i) => i !== index);
    setDraft({ ...draft, courses: newCourses });
  };

  const handleAddSession = (courseIndex: number) => {
    const course = draft.courses[courseIndex];
    const newSession = {
      id: `fs-${Date.now()}`,
      day: 'Wednesday' as DayOfWeek,
      startTime: '10:00',
      endTime: '11:30',
      room: 'Hall A'
    };
    handleUpdateCourse(courseIndex, {
      fixedSessions: [...course.fixedSessions, newSession]
    });
  };

  const handleRemoveSession = (courseIndex: number, sessionIndex: number) => {
    const course = draft.courses[courseIndex];
    const newSessions = course.fixedSessions.filter((_, i) => i !== sessionIndex);
    handleUpdateCourse(courseIndex, { fixedSessions: newSessions });
  };

  const handleAddCommitment = () => {
    const newCommitment: FixedCommitment = {
      id: `cm-${Date.now()}`,
      title: 'Workout / Gym',
      category: 'sports',
      day: 'Weekdays',
      startTime: '07:30',
      endTime: '08:30'
    };
    setDraft({ ...draft, commitments: [...draft.commitments, newCommitment] });
  };

  const handleRemoveCommitment = (index: number) => {
    setDraft({
      ...draft,
      commitments: draft.commitments.filter((_, i) => i !== index)
    });
  };

  const handleSaveAndClose = () => {
    onSaveProfile(draft);
    onClose();
  };

  const handleSaveAndGenerate = () => {
    onSaveProfile(draft);
    onGenerateImmediately(draft);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/40 backdrop-blur-xs flex justify-end">
      <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h2 className="text-base font-bold text-slate-900">Student Profile & Preferences</h2>
            <p className="text-xs text-slate-500">Customize courses, lectures, energy chronotype, and sleep cycle</p>
          </div>
          <button
            id="close-profile-drawer-btn"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Presets Bar */}
        <div className="px-6 py-2.5 bg-indigo-50/50 border-b border-indigo-100 flex items-center gap-2 overflow-x-auto text-xs">
          <span className="text-indigo-900 font-medium whitespace-nowrap flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" /> Presets:
          </span>
          {Object.entries(PRESET_PROFILES).map(([key, item]) => (
            <button
              key={key}
              onClick={() => setDraft(item.profile)}
              className="px-2.5 py-1 rounded-md bg-white border border-indigo-200 text-indigo-900 hover:bg-indigo-100 font-medium whitespace-nowrap transition-colors"
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 px-6 bg-white">
          <button
            id="tab-courses-btn"
            onClick={() => setActiveTab('courses')}
            className={`py-3 px-4 text-xs font-semibold border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'courses'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Courses & Classes ({draft.courses.length})</span>
          </button>
          <button
            id="tab-academics-btn"
            onClick={() => setActiveTab('academics')}
            className={`py-3 px-4 text-xs font-semibold border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'academics'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Energy & Habits</span>
          </button>
          <button
            id="tab-commitments-btn"
            onClick={() => setActiveTab('commitments')}
            className={`py-3 px-4 text-xs font-semibold border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'commitments'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>Commitments ({draft.commitments.length})</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* TAB 1: COURSES & CLASSES */}
          {activeTab === 'courses' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">Enrolled Courses & Study Targets</h3>
                  <p className="text-xs text-slate-500">Enter lectures, labs, target study hours, and exam deadlines</p>
                </div>
                <button
                  id="add-course-btn"
                  onClick={handleAddCourse}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Course</span>
                </button>
              </div>

              {draft.courses.map((course, cIdx) => (
                <div
                  key={course.id}
                  className="border border-slate-200 rounded-xl p-4 bg-slate-50/50 space-y-4 relative"
                  style={{ borderLeftColor: course.color, borderLeftWidth: '4px' }}
                >
                  <button
                    onClick={() => handleRemoveCourse(cIdx)}
                    className="absolute top-3 right-3 text-slate-400 hover:text-rose-600 transition-colors"
                    title="Delete Course"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pr-8">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">Course Name</label>
                      <input
                        type="text"
                        value={course.name}
                        onChange={(e) => handleUpdateCourse(cIdx, { name: e.target.value })}
                        className="w-full text-xs font-medium px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg focus:outline-indigo-500"
                        placeholder="e.g. Data Structures & Algorithms"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">Code</label>
                      <input
                        type="text"
                        value={course.code}
                        onChange={(e) => handleUpdateCourse(cIdx, { code: e.target.value })}
                        className="w-full text-xs font-semibold px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg focus:outline-indigo-500"
                        placeholder="e.g. CS 201"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">Credits / Units</label>
                      <input
                        type="number"
                        min="1"
                        max="12"
                        value={course.credits}
                        onChange={(e) => handleUpdateCourse(cIdx, { credits: Number(e.target.value) || 3 })}
                        className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">Weekly Study Target (Hrs)</label>
                      <input
                        type="number"
                        min="1"
                        max="30"
                        value={course.weeklyStudyTargetHours}
                        onChange={(e) => handleUpdateCourse(cIdx, { weeklyStudyTargetHours: Number(e.target.value) || 5 })}
                        className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">Priority / Difficulty</label>
                      <select
                        value={course.priority}
                        onChange={(e) => handleUpdateCourse(cIdx, { priority: e.target.value as any })}
                        className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg"
                      >
                        <option value="high">High (Tough / Core)</option>
                        <option value="medium">Medium</option>
                        <option value="low">Low (Elective / Easy)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">Theme Color</label>
                      <div className="flex items-center gap-1 mt-1">
                        {PRESET_COLORS.map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => handleUpdateCourse(cIdx, { color: c })}
                            className={`w-5 h-5 rounded-full transition-transform ${
                              course.color === c ? 'scale-125 ring-2 ring-slate-800' : 'hover:scale-110'
                            }`}
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Exam Date & Topics */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-2.5 rounded-lg border border-slate-200/80">
                    <div>
                      <label className="block text-[10px] font-medium text-slate-500 mb-0.5">Upcoming Exam Date</label>
                      <input
                        type="date"
                        value={course.examDate || ''}
                        onChange={(e) => handleUpdateCourse(cIdx, { examDate: e.target.value })}
                        className="w-full text-xs px-2 py-1 bg-slate-50 border border-slate-200 rounded"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] font-medium text-slate-500 mb-0.5">Key Exam Topics / Focus</label>
                      <input
                        type="text"
                        value={course.examTopics || ''}
                        onChange={(e) => handleUpdateCourse(cIdx, { examTopics: e.target.value })}
                        placeholder="e.g. Midterm Chapters 1-5, Practice problem sets"
                        className="w-full text-xs px-2 py-1 bg-slate-50 border border-slate-200 rounded"
                      />
                    </div>
                  </div>

                  {/* Fixed Sessions (Lectures / Labs) */}
                  <div className="space-y-2 pt-1 border-t border-slate-200/60">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-700">Fixed Class Sessions (Lectures, Labs, Tutorials)</span>
                      <button
                        onClick={() => handleAddSession(cIdx)}
                        className="text-[11px] font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" /> Add Time Slot
                      </button>
                    </div>

                    {course.fixedSessions.map((session, sIdx) => (
                      <div key={session.id} className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-lg border border-slate-200 text-xs">
                        <select
                          value={session.day}
                          onChange={(e) => {
                            const newSessions = [...course.fixedSessions];
                            newSessions[sIdx].day = e.target.value as DayOfWeek;
                            handleUpdateCourse(cIdx, { fixedSessions: newSessions });
                          }}
                          className="px-2 py-1 bg-slate-50 border border-slate-200 rounded font-medium text-slate-700"
                        >
                          {DAYS_OF_WEEK.map((d) => (
                            <option key={d} value={d}>{d}</option>
                          ))}
                        </select>

                        <div className="flex items-center gap-1">
                          <input
                            type="time"
                            value={session.startTime}
                            onChange={(e) => {
                              const newSessions = [...course.fixedSessions];
                              newSessions[sIdx].startTime = e.target.value;
                              handleUpdateCourse(cIdx, { fixedSessions: newSessions });
                            }}
                            className="px-1.5 py-1 bg-slate-50 border border-slate-200 rounded text-xs"
                          />
                          <span className="text-slate-400">to</span>
                          <input
                            type="time"
                            value={session.endTime}
                            onChange={(e) => {
                              const newSessions = [...course.fixedSessions];
                              newSessions[sIdx].endTime = e.target.value;
                              handleUpdateCourse(cIdx, { fixedSessions: newSessions });
                            }}
                            className="px-1.5 py-1 bg-slate-50 border border-slate-200 rounded text-xs"
                          />
                        </div>

                        <input
                          type="text"
                          value={session.room || ''}
                          onChange={(e) => {
                            const newSessions = [...course.fixedSessions];
                            newSessions[sIdx].room = e.target.value;
                            handleUpdateCourse(cIdx, { fixedSessions: newSessions });
                          }}
                          placeholder="Room / Hall / Zoom"
                          className="flex-1 min-w-[100px] px-2 py-1 bg-slate-50 border border-slate-200 rounded text-xs"
                        />

                        <button
                          onClick={() => handleRemoveSession(cIdx, sIdx)}
                          className="text-slate-400 hover:text-rose-500 p-1"
                          title="Remove Session"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                </div>
              ))}
            </div>
          )}

          {/* TAB 2: ENERGY & HABITS */}
          {activeTab === 'academics' && (
            <div className="space-y-6">
              
              {/* Student Details */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                <h3 className="text-sm font-semibold text-slate-900">Academic Background</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">Student Name</label>
                    <input
                      type="text"
                      value={draft.studentName}
                      onChange={(e) => setDraft({ ...draft, studentName: e.target.value })}
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">Major / Degree</label>
                    <input
                      type="text"
                      value={draft.major}
                      onChange={(e) => setDraft({ ...draft, major: e.target.value })}
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">Academic Level</label>
                    <input
                      type="text"
                      value={draft.academicLevel}
                      onChange={(e) => setDraft({ ...draft, academicLevel: e.target.value })}
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg"
                      placeholder="e.g. Undergrad Year 2, AP Senior"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">Primary Academic Goal</label>
                    <select
                      value={draft.primaryGoal}
                      onChange={(e) => setDraft({ ...draft, primaryGoal: e.target.value as any })}
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg"
                    >
                      <option value="gpa_boost">Maximize GPA / Deep Mastery</option>
                      <option value="balanced_wellbeing">Healthy Work-Life Balance</option>
                      <option value="exam_cram">Urgent Exam Sprint & Cramming</option>
                      <option value="working_student_efficiency">Working Student Time-Efficiency</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Energy Chronotype Card Selector */}
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-1">
                  Biological Chronotype & Peak Focus
                </label>
                <p className="text-xs text-slate-500 mb-3">
                  Gemini schedules high-cognitive and difficult subjects during your peak alert windows.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, chronotype: 'morning_lark', wakeTime: '06:30', sleepTime: '22:30' })}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      draft.chronotype === 'morning_lark'
                        ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-600/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center mb-2">
                      <Sun className="w-4 h-4" />
                    </div>
                    <div className="text-xs font-bold text-slate-900">Morning Lark</div>
                    <p className="text-[11px] text-slate-500 mt-1">Peak: 8:00 AM – 12:00 PM</p>
                    <p className="text-[10px] text-slate-400 mt-1">Best for early deep study blocks.</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, chronotype: 'afternoon_steady', wakeTime: '07:30', sleepTime: '23:30' })}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      draft.chronotype === 'afternoon_steady'
                        ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-600/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-sky-100 text-sky-600 flex items-center justify-center mb-2">
                      <Sunset className="w-4 h-4" />
                    </div>
                    <div className="text-xs font-bold text-slate-900">Afternoon Steady</div>
                    <p className="text-[11px] text-slate-500 mt-1">Peak: 1:00 PM – 5:00 PM</p>
                    <p className="text-[10px] text-slate-400 mt-1">Balanced endurance across mid-day.</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, chronotype: 'night_owl', wakeTime: '08:30', sleepTime: '00:30' })}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      draft.chronotype === 'night_owl'
                        ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-600/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center mb-2">
                      <Moon className="w-4 h-4" />
                    </div>
                    <div className="text-xs font-bold text-slate-900">Night Owl</div>
                    <p className="text-[11px] text-slate-500 mt-1">Peak: 5:00 PM – 11:00 PM</p>
                    <p className="text-[10px] text-slate-400 mt-1">Deep evening focus & quiet hours.</p>
                  </button>
                </div>
              </div>

              {/* Sleep Routine & Limits */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">Wake-up Time</label>
                  <input
                    type="time"
                    value={draft.wakeTime}
                    onChange={(e) => setDraft({ ...draft, wakeTime: e.target.value })}
                    className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">Bedtime / Sleep</label>
                  <input
                    type="time"
                    value={draft.sleepTime}
                    onChange={(e) => setDraft({ ...draft, sleepTime: e.target.value })}
                    className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">Max Daily Study Limit</label>
                  <input
                    type="number"
                    min="2"
                    max="14"
                    value={draft.maxDailyStudyHours}
                    onChange={(e) => setDraft({ ...draft, maxDailyStudyHours: Number(e.target.value) || 6 })}
                    className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              {/* Study Style & Buffers */}
              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">Study Session Block Style</label>
                  <select
                    value={draft.studySessionStyle}
                    onChange={(e) => setDraft({ ...draft, studySessionStyle: e.target.value as any })}
                    className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg"
                  >
                    <option value="deep_work_90">Deep Work (90 min focused immersion + 20 min break)</option>
                    <option value="pomodoro_50_10">Classic Extended Pomodoro (50 min study + 10 min break)</option>
                    <option value="pomodoro_25_5">Short Pomodoro (25 min sprint + 5 min break)</option>
                    <option value="flexible">Flexible / Dynamic Blocks</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">Rest & Protected Buffers</label>
                  <input
                    type="text"
                    value={draft.bufferDaysOrEvenings}
                    onChange={(e) => setDraft({ ...draft, bufferDaysOrEvenings: e.target.value })}
                    placeholder="e.g. Keep Friday evening and Sunday morning completely free"
                    className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg"
                  />
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="include-weekends-toggle"
                    checked={draft.includeWeekends}
                    onChange={(e) => setDraft({ ...draft, includeWeekends: e.target.checked })}
                    className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                  />
                  <label htmlFor="include-weekends-toggle" className="text-xs font-medium text-slate-700">
                    Schedule study slots on Weekends (Saturday & Sunday)
                  </label>
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: COMMITMENTS */}
          {activeTab === 'commitments' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">Fixed Commitments & Obligations</h3>
                  <p className="text-xs text-slate-500">Part-time jobs, gym, commute, club meetings, and personal routines</p>
                </div>
                <button
                  id="add-commitment-btn"
                  onClick={handleAddCommitment}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Commitment</span>
                </button>
              </div>

              {draft.commitments.map((cm, idx) => (
                <div key={cm.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2 relative">
                  <button
                    onClick={() => handleRemoveCommitment(idx)}
                    className="absolute top-3 right-3 text-slate-400 hover:text-rose-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pr-8">
                    <div>
                      <label className="block text-[10px] font-medium text-slate-500 mb-0.5">Commitment Title</label>
                      <input
                        type="text"
                        value={cm.title}
                        onChange={(e) => {
                          const updated = [...draft.commitments];
                          updated[idx].title = e.target.value;
                          setDraft({ ...draft, commitments: updated });
                        }}
                        className="w-full text-xs px-2.5 py-1 bg-white border border-slate-200 rounded"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-medium text-slate-500 mb-0.5">Category</label>
                      <select
                        value={cm.category}
                        onChange={(e) => {
                          const updated = [...draft.commitments];
                          updated[idx].category = e.target.value as any;
                          setDraft({ ...draft, commitments: updated });
                        }}
                        className="w-full text-xs px-2.5 py-1 bg-white border border-slate-200 rounded"
                      >
                        <option value="work">Work / Job</option>
                        <option value="sports">Gym / Sports / Fitness</option>
                        <option value="commute">Commute / Transit</option>
                        <option value="meals">Meals / Cooking</option>
                        <option value="family">Family / Social</option>
                        <option value="other">Club / Project / Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <select
                      value={cm.day}
                      onChange={(e) => {
                        const updated = [...draft.commitments];
                        updated[idx].day = e.target.value as any;
                        setDraft({ ...draft, commitments: updated });
                      }}
                      className="px-2 py-1 bg-white border border-slate-200 rounded text-xs"
                    >
                      <option value="Weekdays">Weekdays (Mon-Fri)</option>
                      <option value="Everyday">Everyday</option>
                      <option value="Weekends">Weekends</option>
                      {DAYS_OF_WEEK.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>

                    <input
                      type="time"
                      value={cm.startTime}
                      onChange={(e) => {
                        const updated = [...draft.commitments];
                        updated[idx].startTime = e.target.value;
                        setDraft({ ...draft, commitments: updated });
                      }}
                      className="px-2 py-1 bg-white border border-slate-200 rounded text-xs"
                    />
                    <span className="text-slate-400">to</span>
                    <input
                      type="time"
                      value={cm.endTime}
                      onChange={(e) => {
                        const updated = [...draft.commitments];
                        updated[idx].endTime = e.target.value;
                        setDraft({ ...draft, commitments: updated });
                      }}
                      className="px-2 py-1 bg-white border border-slate-200 rounded text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 transition-colors"
          >
            Cancel
          </button>
          <div className="flex items-center gap-2">
            <button
              id="save-profile-btn"
              onClick={handleSaveAndClose}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors"
            >
              Save Profile
            </button>
            <button
              id="save-and-generate-btn"
              onClick={handleSaveAndGenerate}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs shadow-indigo-200 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Save & Generate Schedule</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
