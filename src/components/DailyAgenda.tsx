import React, { useState, useEffect, useRef } from 'react';
import {
  Clock,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Circle,
  MapPin,
  Sparkles,
  BookOpen,
  Calendar,
  Coffee,
  Volume2
} from 'lucide-react';
import { TimetableResult, TimetableSlot, DayOfWeek, DAYS_OF_WEEK } from '../types';

interface DailyAgendaProps {
  timetable: TimetableResult;
  onSelectSlot: (slot: TimetableSlot) => void;
  onToggleComplete: (slotId: string) => void;
}

export const DailyAgenda: React.FC<DailyAgendaProps> = ({
  timetable,
  onSelectSlot,
  onToggleComplete,
}) => {
  // Determine current day of week
  const todayName: DayOfWeek = DAYS_OF_WEEK[((new Date().getDay() + 6) % 7)];
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(todayName);

  // Pomodoro Focus Timer State
  const [activeSlotForTimer, setActiveSlotForTimer] = useState<TimetableSlot | null>(null);
  const [timerDuration, setTimerDuration] = useState<number>(25 * 60); // 25 min default
  const [timeLeft, setTimeLeft] = useState<number>(25 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  // Play synthetic pleasant bell chime using Web Audio API
  const playChime = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.4); // A5

      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 1.2);
    } catch (e) {
      console.log('Audio chime not permitted or supported yet');
    }
  };

  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isTimerRunning) {
      setIsTimerRunning(false);
      playChime();
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timeLeft]);

  const handleStartTimer = (slot: TimetableSlot, minutes: number = 25) => {
    setActiveSlotForTimer(slot);
    setTimerDuration(minutes * 60);
    setTimeLeft(minutes * 60);
    setIsTimerRunning(true);
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const daySlots = timetable.slots
    .filter((s) => s.day === selectedDay)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const completedCount = daySlots.filter((s) => s.completed).length;
  const progressPercent = daySlots.length > 0 ? Math.round((completedCount / daySlots.length) * 100) : 0;

  return (
    <div className="space-y-6">
      
      {/* Day Selector Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {DAYS_OF_WEEK.map((day) => {
          const isToday = day === todayName;
          const isSelected = day === selectedDay;
          const count = timetable.slots.filter((s) => s.day === day).length;

          return (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 border ${
                isSelected
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span>{day}</span>
              {isToday && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded font-medium ${
                  isSelected ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-700'
                }`}>
                  Today
                </span>
              )}
              <span className={`text-[10px] ${isSelected ? 'text-slate-400' : 'text-slate-400'}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left 2 Cols: Daily Agenda Timeline */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Day Summary Card */}
          <div className="bg-white p-3.5 rounded-lg border border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-slate-900">{selectedDay}&apos;s Agenda</h2>
                <span className="text-xs text-slate-400 font-normal">
                  {daySlots.length} scheduled events
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {completedCount} of {daySlots.length} completed ({progressPercent}%)
              </p>
            </div>

            {/* Progress Bar */}
            <div className="w-40 bg-slate-100 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-slate-900 h-full rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Slots Timeline List */}
          {daySlots.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center space-y-2">
              <Coffee className="w-8 h-8 text-slate-400 mx-auto" />
              <h3 className="text-sm font-semibold text-slate-700">No scheduled events for {selectedDay}</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Enjoy your designated rest, recovery, or free buffer day!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {daySlots.map((slot) => {
                const isStudy = slot.category.startsWith('study') || slot.category === 'exam_prep';

                return (
                  <div
                    key={slot.id}
                    onClick={() => onSelectSlot(slot)}
                    style={{ borderLeftColor: slot.courseColor || '#52525b', borderLeftWidth: '3px' }}
                    className={`bg-white p-3.5 rounded-lg border border-slate-200 hover:border-slate-300 transition-colors cursor-pointer flex items-start justify-between gap-4 ${
                      slot.completed ? 'bg-slate-50/80 opacity-70' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleComplete(slot.id);
                        }}
                        className="mt-0.5 text-slate-400 hover:text-slate-700 transition-colors shrink-0"
                      >
                        {slot.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-300 hover:text-slate-600" />
                        )}
                      </button>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {slot.courseCode && (
                            <span className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                              {slot.courseCode}
                            </span>
                          )}
                          <h3
                            className={`text-xs font-semibold truncate ${
                              slot.completed ? 'text-slate-400 line-through' : 'text-slate-900'
                            }`}
                          >
                            {slot.title}
                          </h3>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1">
                          <span className="flex items-center gap-1 font-medium text-slate-700 text-[11px]">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {slot.startTime} – {slot.endTime}
                          </span>
                          {slot.roomOrLocation && (
                            <span className="flex items-center gap-1 text-[11px]">
                              <MapPin className="w-3 h-3 text-slate-400" />
                              {slot.roomOrLocation}
                            </span>
                          )}
                          <span className="capitalize px-1.5 py-0.2 rounded bg-slate-100 text-[10px] font-medium text-slate-600">
                            {slot.category.replace('_', ' ')}
                          </span>
                        </div>

                        {slot.notesOrAdvice && (
                          <div className="mt-2 text-xs text-slate-700 bg-slate-50 p-2 rounded-md border border-slate-200 flex items-start gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                            <span className="text-[11px] leading-relaxed">{slot.notesOrAdvice}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Quick Focus Sprint trigger for study slots */}
                    {isStudy && !slot.completed && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStartTimer(slot, 25);
                        }}
                        className="shrink-0 px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md transition-colors flex items-center gap-1"
                        title="Start Pomodoro Sprint for this block"
                      >
                        <Play className="w-3 h-3" />
                        <span>Focus</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right 1 Col: Integrated Pomodoro Focus Sprint Widget */}
        <div className="space-y-4">
          <div className="bg-slate-900 text-slate-100 p-4 rounded-lg border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" /> Focus Sprint
              </span>
              <button
                onClick={playChime}
                title="Test audio alert chime"
                className="text-slate-400 hover:text-slate-200 p-1 rounded"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="text-center py-2">
              <p className="text-3xl font-semibold tracking-tight font-mono text-white">
                {formatTimer(timeLeft)}
              </p>
              <p className="text-[11px] text-slate-400 mt-1 truncate">
                {activeSlotForTimer ? activeSlotForTimer.title : 'Select a study session to begin'}
              </p>
            </div>

            {/* Timer Controls */}
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => setIsTimerRunning(!isTimerRunning)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white hover:bg-slate-100 text-slate-900 text-xs font-medium transition-colors"
              >
                {isTimerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isTimerRunning ? 'Pause' : 'Start Focus'}</span>
              </button>
              <button
                onClick={() => {
                  setIsTimerRunning(false);
                  setTimeLeft(timerDuration);
                }}
                className="p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
                title="Reset Timer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Duration Presets */}
            <div className="flex items-center justify-center gap-1 pt-2 border-t border-slate-800 text-xs">
              <button
                onClick={() => {
                  setTimerDuration(25 * 60);
                  setTimeLeft(25 * 60);
                  setIsTimerRunning(false);
                }}
                className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                  timerDuration === 25 * 60 ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                25 min
              </button>
              <button
                onClick={() => {
                  setTimerDuration(50 * 60);
                  setTimeLeft(50 * 60);
                  setIsTimerRunning(false);
                }}
                className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                  timerDuration === 50 * 60 ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                50 min
              </button>
              <button
                onClick={() => {
                  setTimerDuration(5 * 60);
                  setTimeLeft(5 * 60);
                  setIsTimerRunning(false);
                }}
                className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                  timerDuration === 5 * 60 ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                5m Break
              </button>
            </div>
          </div>

          {/* AI Strategy Quick Tip Card */}
          <div className="bg-white p-3.5 rounded-lg border border-slate-200 space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded bg-slate-100 text-slate-600 flex items-center justify-center">
                <Sparkles className="w-3 h-3" />
              </div>
              <h4 className="text-xs font-semibold text-slate-900">Today&apos;s Cognitive Strategy</h4>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {timetable.strategy?.chronotypeOptimization ||
                'Prioritize highest cognitive difficulty subjects first, followed by spaced flashcard recall in the afternoon.'}
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};
