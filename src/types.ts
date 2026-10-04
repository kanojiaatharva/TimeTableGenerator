export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

export const DAYS_OF_WEEK: DayOfWeek[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday'
];

export type SlotCategory =
  | 'lecture'
  | 'lab'
  | 'seminar'
  | 'study_deep'
  | 'study_review'
  | 'exam_prep'
  | 'break'
  | 'meal'
  | 'workout'
  | 'commitment'
  | 'free_buffer';

export interface FixedSession {
  id: string;
  day: DayOfWeek;
  startTime: string; // "09:00"
  endTime: string;   // "10:30"
  room?: string;
}

export interface Course {
  id: string;
  name: string;
  code: string;
  color: string;
  credits: number;
  priority: 'high' | 'medium' | 'low';
  weeklyStudyTargetHours: number;
  fixedSessions: FixedSession[];
  examDate?: string;
  examTopics?: string;
  notes?: string;
}

export interface FixedCommitment {
  id: string;
  title: string;
  category: 'work' | 'commute' | 'sports' | 'meals' | 'family' | 'other';
  day: DayOfWeek | 'Weekdays' | 'Everyday' | 'Weekends';
  startTime: string; // "18:00"
  endTime: string;   // "20:00"
}

export interface StudentProfile {
  studentName: string;
  academicLevel: string;
  major: string;
  semesterTerm: string;
  chronotype: 'morning_lark' | 'afternoon_steady' | 'night_owl';
  wakeTime: string;  // "07:00"
  sleepTime: string; // "23:00"
  studySessionStyle: 'pomodoro_50_10' | 'pomodoro_25_5' | 'deep_work_90' | 'flexible';
  maxDailyStudyHours: number;
  includeWeekends: boolean;
  bufferDaysOrEvenings: string;
  primaryGoal: 'gpa_boost' | 'balanced_wellbeing' | 'exam_cram' | 'working_student_efficiency';
  courses: Course[];
  commitments: FixedCommitment[];
}

export interface TimetableSlot {
  id: string;
  day: DayOfWeek;
  startTime: string; // "09:00"
  endTime: string;   // "10:30"
  title: string;
  category: SlotCategory;
  courseCode?: string;
  courseColor?: string;
  roomOrLocation?: string;
  notesOrAdvice?: string;
  completed?: boolean;
}

export interface TimetableStrategy {
  summary: string;
  chronotypeOptimization: string;
  spacedRepetitionPlan: string;
  burnoutPreventionAdvice: string;
  weeklyStudyHoursBreakdown: Record<string, number>;
  totalStudyHours: number;
  totalClassHours: number;
  totalFreeHours: number;
  fatigueRiskScore: 'Low' | 'Moderate' | 'High';
}

export interface TimetableResult {
  id: string;
  generatedAt: string;
  title: string;
  slots: TimetableSlot[];
  strategy: TimetableStrategy;
}
