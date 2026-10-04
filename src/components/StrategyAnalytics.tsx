import React from 'react';
import {
  Brain,
  Zap,
  ShieldCheck,
  Clock,
  BookOpen,
  HeartPulse,
  TrendingUp,
  Sparkles,
  BarChart2
} from 'lucide-react';
import { TimetableResult, StudentProfile } from '../types';

interface StrategyAnalyticsProps {
  timetable: TimetableResult;
  profile: StudentProfile;
}

export const StrategyAnalytics: React.FC<StrategyAnalyticsProps> = ({
  timetable,
  profile,
}) => {
  const strategy = timetable.strategy;

  const totalCourseTargetHours = profile.courses.reduce(
    (acc, c) => acc + (c.weeklyStudyTargetHours || 0),
    0
  );

  // Compute actual scheduled study hours from slots
  const actualScheduledStudyHours = timetable.slots
    .filter((s) => s.category.includes('study') || s.category === 'exam_prep')
    .reduce((acc, s) => {
      const [sh, sm] = s.startTime.split(':').map(Number);
      const [eh, em] = s.endTime.split(':').map(Number);
      return acc + (eh * 60 + em - (sh * 60 + sm)) / 60;
    }, 0);

  // Compute actual class hours
  const actualClassHours = timetable.slots
    .filter((s) => s.category === 'lecture' || s.category === 'lab' || s.category === 'seminar')
    .reduce((acc, s) => {
      const [sh, sm] = s.startTime.split(':').map(Number);
      const [eh, em] = s.endTime.split(':').map(Number);
      return acc + (eh * 60 + em - (sh * 60 + sm)) / 60;
    }, 0);

  const fatigueScore = strategy?.fatigueRiskScore || 'Low';
  const fatigueColors: Record<string, { bg: string; text: string; bar: string }> = {
    Low: { bg: 'bg-emerald-50', text: 'text-emerald-700', bar: 'bg-emerald-500' },
    Moderate: { bg: 'bg-amber-50', text: 'text-amber-700', bar: 'bg-amber-500' },
    High: { bg: 'bg-rose-50', text: 'text-rose-700', bar: 'bg-rose-500' },
  };
  const activeFatigue = fatigueColors[fatigueScore] || fatigueColors.Low;

  return (
    <div className="space-y-6">
      
      {/* Top Overview Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold">Weekly Study Hours</span>
            <BookOpen className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {actualScheduledStudyHours.toFixed(1)}h
            </span>
            <span className="text-xs text-slate-400">
              / {totalCourseTargetHours}h target
            </span>
          </div>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">
            {actualScheduledStudyHours >= totalCourseTargetHours
              ? '100% Target Met'
              : `${Math.round((actualScheduledStudyHours / Math.max(1, totalCourseTargetHours)) * 100)}% Scheduled`}
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold">In-Class & Lab Time</span>
            <Clock className="w-4 h-4 text-blue-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {actualClassHours.toFixed(1)}h
            </span>
            <span className="text-xs text-slate-400">per week</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Across {profile.courses.length} enrolled courses
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold">Cognitive Chronotype</span>
            <Zap className="w-4 h-4 text-amber-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold text-slate-900 capitalize">
              {profile.chronotype.replace('_', ' ')}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Wake: {profile.wakeTime} · Sleep: {profile.sleepTime}
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-xs font-semibold">Fatigue Risk Index</span>
            <HeartPulse className="w-4 h-4 text-rose-500" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className={`text-2xl font-bold ${activeFatigue.text}`}>
              {fatigueScore}
            </span>
            <span className="text-xs text-slate-400">burnout risk</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2 overflow-hidden">
            <div
              className={`h-full ${activeFatigue.bar}`}
              style={{
                width: fatigueScore === 'Low' ? '25%' : fatigueScore === 'Moderate' ? '60%' : '90%',
              }}
            />
          </div>
        </div>

      </div>

      {/* AI Pedagogical Strategy Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Chronotype & Deep Work Plan */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Brain className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Chronotype & Focus Optimization</h3>
              <p className="text-xs text-slate-500">Biological alignment for high-load learning</p>
            </div>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-100">
            {strategy?.chronotypeOptimization ||
              'Your high-difficulty coursework is clustered during your alert focus periods, reserving lower-energy windows for routine tasks and reviews.'}
          </p>
        </div>

        {/* Spaced Repetition Architecture */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Spaced Repetition & Retention Plan</h3>
              <p className="text-xs text-slate-500">Evidence-based intervals to prevent forgetting curve</p>
            </div>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-100">
            {strategy?.spacedRepetitionPlan ||
              'Sessions alternate between conceptual acquisition and active retrieval practice 48-72 hours later to reinforce synaptic plasticity.'}
          </p>
        </div>

        {/* Burnout Prevention & Buffer Rules */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Burnout Shield & Well-Being</h3>
              <p className="text-xs text-slate-500">Cognitive sustainability and recovery habits</p>
            </div>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-100">
            {strategy?.burnoutPreventionAdvice ||
              'Protected sleep hours and designated meal resets provide mental recharge intervals to sustain high academic performance.'}
          </p>
        </div>

        {/* Subject Hour Allocation Breakdown */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <BarChart2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Course Workload Distribution</h3>
              <p className="text-xs text-slate-500">Weekly study targets per subject</p>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            {profile.courses.map((course) => {
              const target = course.weeklyStudyTargetHours || 4;
              const maxTarget = Math.max(...profile.courses.map((c) => c.weeklyStudyTargetHours || 4), 10);
              const percentage = Math.min(100, Math.round((target / maxTarget) * 100));

              return (
                <div key={course.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: course.color }}
                      />
                      {course.code} – {course.name}
                    </span>
                    <span className="font-mono text-slate-500">{target}h / wk</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${percentage}%`, backgroundColor: course.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
};
