import { StudentProfile } from '../types';

export const PRESET_PROFILES: Record<string, { label: string; description: string; profile: StudentProfile }> = {
  cs_undergrad: {
    label: 'Computer Science Major',
    description: 'STEM focus with heavy programming, math labs, and deep focus coding sessions.',
    profile: {
      studentName: 'Alex Chen',
      academicLevel: 'Undergraduate (Year 2)',
      major: 'Computer Science',
      semesterTerm: 'Fall Semester',
      chronotype: 'morning_lark',
      wakeTime: '07:00',
      sleepTime: '23:00',
      studySessionStyle: 'deep_work_90',
      maxDailyStudyHours: 6,
      includeWeekends: true,
      bufferDaysOrEvenings: 'Friday evening and Sunday morning free',
      primaryGoal: 'gpa_boost',
      courses: [
        {
          id: 'c1',
          name: 'Data Structures & Algorithms',
          code: 'CS 201',
          color: '#3b82f6', // blue
          credits: 4,
          priority: 'high',
          weeklyStudyTargetHours: 8,
          fixedSessions: [
            { id: 'fs1', day: 'Monday', startTime: '10:00', endTime: '11:30', room: 'Turing Hall 102' },
            { id: 'fs2', day: 'Wednesday', startTime: '10:00', endTime: '11:30', room: 'Turing Hall 102' },
            { id: 'fs3', day: 'Friday', startTime: '14:00', endTime: '16:00', room: 'Lab 4B' }
          ],
          examDate: '2026-11-15',
          examTopics: 'Dynamic Programming, Graph Algorithms, Binary Trees'
        },
        {
          id: 'c2',
          name: 'Linear Algebra & Discrete Math',
          code: 'MATH 220',
          color: '#8b5cf6', // purple
          credits: 4,
          priority: 'high',
          weeklyStudyTargetHours: 6,
          fixedSessions: [
            { id: 'fs4', day: 'Tuesday', startTime: '09:00', endTime: '10:30', room: 'Euler 205' },
            { id: 'fs5', day: 'Thursday', startTime: '09:00', endTime: '10:30', room: 'Euler 205' }
          ],
          examDate: '2026-11-20',
          examTopics: 'Eigenvalues, Vector Spaces, Matrix Transformations'
        },
        {
          id: 'c3',
          name: 'Operating Systems & Architecture',
          code: 'CS 230',
          color: '#06b6d4', // cyan
          credits: 3,
          priority: 'medium',
          weeklyStudyTargetHours: 5,
          fixedSessions: [
            { id: 'fs6', day: 'Tuesday', startTime: '13:00', endTime: '14:30', room: 'Tech Bldg 301' },
            { id: 'fs7', day: 'Thursday', startTime: '13:00', endTime: '14:30', room: 'Tech Bldg 301' }
          ]
        },
        {
          id: 'c4',
          name: 'Technical Writing & Ethics',
          code: 'ENG 204',
          color: '#10b981', // emerald
          credits: 3,
          priority: 'low',
          weeklyStudyTargetHours: 3,
          fixedSessions: [
            { id: 'fs8', day: 'Wednesday', startTime: '13:30', endTime: '15:00', room: 'Humanities 110' }
          ]
        }
      ],
      commitments: [
        {
          id: 'cm1',
          title: 'Campus Gym / Workout',
          category: 'sports',
          day: 'Weekdays',
          startTime: '07:30',
          endTime: '08:30'
        },
        {
          id: 'cm2',
          title: 'Robotics Club Project',
          category: 'other',
          day: 'Thursday',
          startTime: '16:00',
          endTime: '18:00'
        }
      ]
    }
  },
  pre_med: {
    label: 'Pre-Med / Bio Student',
    description: 'Rigorous memorization, clinical shadowing, Organic Chemistry & Anatomy labs.',
    profile: {
      studentName: 'Maya Patel',
      academicLevel: 'Undergraduate (Year 3)',
      major: 'Biology / Pre-Med Track',
      semesterTerm: 'Spring Term',
      chronotype: 'afternoon_steady',
      wakeTime: '06:30',
      sleepTime: '22:30',
      studySessionStyle: 'pomodoro_50_10',
      maxDailyStudyHours: 7,
      includeWeekends: true,
      bufferDaysOrEvenings: 'Saturday night completely off for rest',
      primaryGoal: 'gpa_boost',
      courses: [
        {
          id: 'c1',
          name: 'Organic Chemistry II + Lab',
          code: 'CHEM 232',
          color: '#ec4899', // pink
          credits: 5,
          priority: 'high',
          weeklyStudyTargetHours: 10,
          fixedSessions: [
            { id: 'fs1', day: 'Monday', startTime: '09:00', endTime: '10:30', room: 'Science Hall 101' },
            { id: 'fs2', day: 'Wednesday', startTime: '09:00', endTime: '10:30', room: 'Science Hall 101' },
            { id: 'fs3', day: 'Thursday', startTime: '14:00', endTime: '17:00', room: 'Chem Wet Lab 3' }
          ],
          examDate: '2026-11-10',
          examTopics: 'Reaction Mechanisms, Carbonyls, NMR Spectroscopy'
        },
        {
          id: 'c2',
          name: 'Human Anatomy & Physiology',
          code: 'BIO 310',
          color: '#f59e0b', // amber
          credits: 4,
          priority: 'high',
          weeklyStudyTargetHours: 8,
          fixedSessions: [
            { id: 'fs4', day: 'Tuesday', startTime: '10:00', endTime: '11:30', room: 'Bio Auditorium' },
            { id: 'fs5', day: 'Thursday', startTime: '10:00', endTime: '11:30', room: 'Bio Auditorium' },
            { id: 'fs6', day: 'Friday', startTime: '10:00', endTime: '12:00', room: 'Cadaver Lab 1' }
          ]
        },
        {
          id: 'c3',
          name: 'Biostatistics for Life Sciences',
          code: 'STAT 205',
          color: '#6366f1', // indigo
          credits: 3,
          priority: 'medium',
          weeklyStudyTargetHours: 5,
          fixedSessions: [
            { id: 'fs7', day: 'Monday', startTime: '13:00', endTime: '14:30', room: 'Math Wing 204' },
            { id: 'fs8', day: 'Wednesday', startTime: '13:00', endTime: '14:30', room: 'Math Wing 204' }
          ]
        }
      ],
      commitments: [
        {
          id: 'cm1',
          title: 'Hospital Clinical Volunteering',
          category: 'work',
          day: 'Tuesday',
          startTime: '14:00',
          endTime: '17:30'
        },
        {
          id: 'cm2',
          title: 'Yoga & Mindful Recovery',
          category: 'sports',
          day: 'Saturday',
          startTime: '08:00',
          endTime: '09:15'
        }
      ]
    }
  },
  working_student: {
    label: 'Working Student (Part-Time Job)',
    description: 'Balancing 20 hours/week employment with business courses and weekend focus hours.',
    profile: {
      studentName: 'Jordan Taylor',
      academicLevel: 'Undergraduate (Year 3)',
      major: 'Business Administration',
      semesterTerm: 'Quarter 2',
      chronotype: 'night_owl',
      wakeTime: '08:00',
      sleepTime: '00:00',
      studySessionStyle: 'pomodoro_25_5',
      maxDailyStudyHours: 5,
      includeWeekends: true,
      bufferDaysOrEvenings: 'Sunday evening free for meal prep and rest',
      primaryGoal: 'working_student_efficiency',
      courses: [
        {
          id: 'c1',
          name: 'Financial Accounting & Valuation',
          code: 'ACCT 301',
          color: '#059669', // emerald
          credits: 4,
          priority: 'high',
          weeklyStudyTargetHours: 6,
          fixedSessions: [
            { id: 'fs1', day: 'Monday', startTime: '09:00', endTime: '10:30', room: 'Biz School 210' },
            { id: 'fs2', day: 'Wednesday', startTime: '09:00', endTime: '10:30', room: 'Biz School 210' }
          ]
        },
        {
          id: 'c2',
          name: 'Marketing Analytics & Consumer Behavior',
          code: 'MKT 315',
          color: '#d97706', // amber
          credits: 3,
          priority: 'medium',
          weeklyStudyTargetHours: 4,
          fixedSessions: [
            { id: 'fs3', day: 'Tuesday', startTime: '09:30', endTime: '11:00', room: 'Biz Hall 105' },
            { id: 'fs4', day: 'Thursday', startTime: '09:30', endTime: '11:00', room: 'Biz Hall 105' }
          ]
        },
        {
          id: 'c3',
          name: 'Operations & Supply Chain Management',
          code: 'OPS 330',
          color: '#7c3aed', // violet
          credits: 3,
          priority: 'medium',
          weeklyStudyTargetHours: 4,
          fixedSessions: [
            { id: 'fs5', day: 'Friday', startTime: '09:00', endTime: '11:30', room: 'Online Live' }
          ]
        }
      ],
      commitments: [
        {
          id: 'cm1',
          title: 'Part-time Logistics Coordinator Job',
          category: 'work',
          day: 'Weekdays',
          startTime: '13:00',
          endTime: '17:00'
        },
        {
          id: 'cm2',
          title: 'Work Commute',
          category: 'commute',
          day: 'Weekdays',
          startTime: '12:15',
          endTime: '13:00'
        }
      ]
    }
  },
  exam_crammer: {
    label: 'Exam Prep & Finals Sprint',
    description: 'High-intensity spaced repetition, active mock testing, and strategic brain breaks.',
    profile: {
      studentName: 'Samira Khan',
      academicLevel: 'Finals Week',
      major: 'Engineering Sciences',
      semesterTerm: 'Final Exam Week',
      chronotype: 'morning_lark',
      wakeTime: '06:30',
      sleepTime: '23:00',
      studySessionStyle: 'pomodoro_50_10',
      maxDailyStudyHours: 8,
      includeWeekends: true,
      bufferDaysOrEvenings: 'Strict bedtime at 11 PM to prevent cognitive fatigue before exams',
      primaryGoal: 'exam_cram',
      courses: [
        {
          id: 'c1',
          name: 'Thermodynamics & Heat Transfer',
          code: 'ENGR 302',
          color: '#ef4444', // red
          credits: 4,
          priority: 'high',
          weeklyStudyTargetHours: 12,
          fixedSessions: [
            { id: 'fs1', day: 'Tuesday', startTime: '14:00', endTime: '16:00', room: 'Exam Hall A (FINAL EXAM)' }
          ],
          examDate: '2026-10-20',
          examTopics: 'Carnot Cycles, Entropy, Heat Exchangers, Convection'
        },
        {
          id: 'c2',
          name: 'Fluid Mechanics',
          code: 'ENGR 315',
          color: '#2563eb', // blue
          credits: 4,
          priority: 'high',
          weeklyStudyTargetHours: 10,
          fixedSessions: [
            { id: 'fs2', day: 'Thursday', startTime: '09:00', endTime: '11:00', room: 'Exam Hall C (FINAL EXAM)' }
          ],
          examDate: '2026-10-22',
          examTopics: 'Navier-Stokes equations, Bernoulli principle, Boundary layers'
        }
      ],
      commitments: [
        {
          id: 'cm1',
          title: 'Daily Mind Clearing Walk / Oxygen Break',
          category: 'sports',
          day: 'Everyday',
          startTime: '17:30',
          endTime: '18:15'
        }
      ]
    }
  }
};
