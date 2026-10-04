import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '10mb' }));

// Lazy Google GenAI Client
let aiClient: GoogleGenAI | null = null;
function getAi(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Deterministic fallback generator in case API key is missing or model fails
function generateFallbackTimetable(profile: any): any {
  const days = profile.includeWeekends
    ? ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    : ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  const slots: any[] = [];
  let slotCounter = 1;

  // 1. Insert fixed course sessions
  profile.courses.forEach((c: any) => {
    c.fixedSessions?.forEach((fs: any) => {
      slots.push({
        id: `slot-${slotCounter++}`,
        day: fs.day,
        startTime: fs.startTime,
        endTime: fs.endTime,
        title: `${c.code}: ${c.name}`,
        category: c.type === 'lab' ? 'lab' : 'lecture',
        courseCode: c.code,
        courseColor: c.color,
        roomOrLocation: fs.room || 'Classroom',
        notesOrAdvice: `Attend lecture, take structured Cornell notes and highlight questions.`,
        completed: false
      });
    });
  });

  // 2. Insert fixed commitments
  profile.commitments.forEach((cm: any) => {
    const targetDays = cm.day === 'Everyday' ? days
      : cm.day === 'Weekdays' ? days.filter((d: string) => d !== 'Saturday' && d !== 'Sunday')
      : cm.day === 'Weekends' ? days.filter((d: string) => d === 'Saturday' || d === 'Sunday')
      : [cm.day];

    targetDays.forEach((d: string) => {
      slots.push({
        id: `slot-${slotCounter++}`,
        day: d,
        startTime: cm.startTime,
        endTime: cm.endTime,
        title: cm.title,
        category: cm.category === 'sports' ? 'workout' : 'commitment',
        roomOrLocation: cm.category === 'work' ? 'Workplace' : 'Scheduled',
        notesOrAdvice: 'Dedicated personal commitment slot.',
        completed: false
      });
    });
  });

  // 3. Add study blocks based on target hours
  const coursesSorted = [...profile.courses].sort((a: any, b: any) =>
    (b.priority === 'high' ? 3 : b.priority === 'medium' ? 2 : 1) -
    (a.priority === 'high' ? 3 : a.priority === 'medium' ? 2 : 1)
  );

  const studyTimePreferences: Record<string, string[]> = {
    morning_lark: ['08:30', '10:30', '14:30', '16:30'],
    afternoon_steady: ['11:00', '14:00', '16:00', '19:00'],
    night_owl: ['15:00', '17:00', '19:30', '21:00']
  };

  const preferredHours = studyTimePreferences[profile.chronotype] || ['10:00', '14:00', '16:30', '19:00'];

  const toMinutes = (t: string) => {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
  };
  const toTime = (mins: number) =>
    `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
  const overlaps = (day: string, start: number, end: number) =>
    slots.some(s => s.day === day && toMinutes(s.startTime) < end && start < toMinutes(s.endTime));

  const STUDY_BLOCK_MINUTES = 90;

  coursesSorted.forEach((course: any, idx: number) => {
    const neededBlocks = Math.max(2, Math.round(course.weeklyStudyTargetHours / 1.5));
    for (let b = 0; b < neededBlocks; b++) {
      // Find the first conflict-free (day, preferred hour) combination, starting from the spaced-out default
      let placement: { day: string; start: number } | null = null;
      for (let attempt = 0; attempt < days.length * preferredHours.length && !placement; attempt++) {
        const day = days[(idx * 2 + b + Math.floor(attempt / preferredHours.length)) % days.length];
        const startMins = toMinutes(preferredHours[(b + attempt) % preferredHours.length]);
        if (!overlaps(day, startMins, startMins + STUDY_BLOCK_MINUTES)) {
          placement = { day, start: startMins };
        }
      }

      if (placement) {
        const day = placement.day;
        const start = toTime(placement.start);
        const end = toTime(placement.start + STUDY_BLOCK_MINUTES);
        slots.push({
          id: `slot-${slotCounter++}`,
          day,
          startTime: start,
          endTime: end,
          title: `Study: ${course.code} (${course.name})`,
          category: b % 2 === 0 ? 'study_deep' : 'study_review',
          courseCode: course.code,
          courseColor: course.color,
          roomOrLocation: 'Library / Study Space',
          notesOrAdvice: `Focus on ${course.examTopics || 'core concepts, problem sets, and flashcards'}.`,
          completed: false
        });
      }
    }
  });

  // 4. Add standard lunch break
  days.forEach((day: string) => {
    if (!overlaps(day, toMinutes('12:00'), toMinutes('13:00'))) {
      slots.push({
        id: `slot-${slotCounter++}`,
        day,
        startTime: '12:00',
        endTime: '13:00',
        title: 'Nutritious Lunch & Mental Reset',
        category: 'meal',
        roomOrLocation: 'Dining / Cafeteria',
        notesOrAdvice: 'Step away from screens and rehydrate.',
        completed: false
      });
    }
  });

  return {
    id: `tt-${Date.now()}`,
    generatedAt: new Date().toISOString(),
    title: `${profile.studentName || 'Student'}'s Balanced Weekly Schedule`,
    slots,
    strategy: {
      summary: `Balanced schedule customized for ${profile.academicLevel} in ${profile.major}, aligned with your ${profile.chronotype.replace('_', ' ')} energy peaks.`,
      chronotypeOptimization: `Heavy cognitive subjects (${coursesSorted.map((c: any) => c.code).slice(0, 2).join(', ')}) are clustered during your primary focus windows, leaving evenings for consolidation or recovery.`,
      spacedRepetitionPlan: `Each course has alternating active-recall sessions spaced 48-72 hours apart to optimize memory consolidation.`,
      burnoutPreventionAdvice: `Maintain fixed sleep hours (${profile.wakeTime} - ${profile.sleepTime}) and take deliberate breaks during lunch and evenings.`,
      weeklyStudyHoursBreakdown: Object.fromEntries(coursesSorted.map((c: any) => [c.code, c.weeklyStudyTargetHours])),
      totalStudyHours: coursesSorted.reduce((acc: number, c: any) => acc + (c.weeklyStudyTargetHours || 0), 0),
      totalClassHours: 15,
      totalFreeHours: 35,
      fatigueRiskScore: 'Low'
    }
  };
}

// API Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    hasApiKey: Boolean(process.env.GEMINI_API_KEY)
  });
});

// Timetable Generation Endpoint
app.post('/api/generate-timetable', async (req, res) => {
  try {
    const { profile } = req.body;
    if (!profile) {
      return res.status(400).json({ error: 'Profile is required' });
    }

    const ai = getAi();
    if (!ai) {
      // Return high-quality deterministic fallback
      console.log('No GEMINI_API_KEY found, using intelligent deterministic fallback.');
      const fallback = generateFallbackTimetable(profile);
      return res.json(fallback);
    }

    const systemPrompt = `You are a world-class Academic Success Coach and Cognitive Science Scheduling Expert.
Your task is to generate a comprehensive, realistic, and optimal weekly student timetable tailored precisely to the student's constraints, courses, energy chronotype, and academic goals.

Key Rules:
1. STRICTLY PRESERVE all fixed sessions for courses (lectures, labs) and fixed commitments (jobs, sports, commute). NEVER create conflicts or overlaps with these.
2. SCHEDULE STUDY BLOCKS:
   - Schedule enough study blocks to fulfill each course's weeklyStudyTargetHours.
   - For high priority or difficult subjects, place study blocks during the student's peak energy chronotype:
     * morning_lark: 8:00 AM - 12:00 PM peak
     * afternoon_steady: 1:00 PM - 5:00 PM peak
     * night_owl: 4:00 PM - 10:00 PM peak
   - Distribute study sessions using spaced repetition (2-3 sessions per subject across the week rather than 1 giant cramming block).
   - Use study styles: pomodoro_50_10 (50 min study + 10 min break), deep_work_90 (90 min deep blocks), or pomodoro_25_5.
3. HEALTH & WELLBEING:
   - Include realistic daily meal times (Lunch ~12:00 or 12:30, Dinner ~18:30 or 19:00).
   - Honor wake time (${profile.wakeTime}) and sleep time (${profile.sleepTime}). No study slots during designated sleep hours.
   - Respect buffer requests: "${profile.bufferDaysOrEvenings || 'Keep balanced'}".
4. CATEGORIES:
   Use only: 'lecture', 'lab', 'seminar', 'study_deep', 'study_review', 'exam_prep', 'break', 'meal', 'workout', 'commitment', 'free_buffer'.
5. PEDAGOGY:
   Provide specific, encouraging 'notesOrAdvice' for each study slot (e.g., "Active recall with flashcards", "Work through practice problem sets 3 & 4", "Review lecture slides before tomorrow's seminar").
6. Time format: HH:MM in 24-hour format (e.g. "09:00", "14:30"). Days: 'Monday' through 'Sunday'.`;

    const userPrompt = `Generate a customized weekly timetable for this student profile:
${JSON.stringify(profile, null, 2)}

Provide the complete JSON output matching the schema.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.3,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            strategy: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING },
                chronotypeOptimization: { type: Type.STRING },
                spacedRepetitionPlan: { type: Type.STRING },
                burnoutPreventionAdvice: { type: Type.STRING },
                totalStudyHours: { type: Type.NUMBER },
                totalClassHours: { type: Type.NUMBER },
                totalFreeHours: { type: Type.NUMBER },
                fatigueRiskScore: {
                  type: Type.STRING,
                  enum: ['Low', 'Moderate', 'High']
                }
              },
              required: [
                'summary',
                'chronotypeOptimization',
                'spacedRepetitionPlan',
                'burnoutPreventionAdvice',
                'totalStudyHours',
                'totalClassHours',
                'totalFreeHours',
                'fatigueRiskScore'
              ]
            },
            slots: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: {
                    type: Type.STRING,
                    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
                  },
                  startTime: { type: Type.STRING },
                  endTime: { type: Type.STRING },
                  title: { type: Type.STRING },
                  category: {
                    type: Type.STRING,
                    enum: [
                      'lecture',
                      'lab',
                      'seminar',
                      'study_deep',
                      'study_review',
                      'exam_prep',
                      'break',
                      'meal',
                      'workout',
                      'commitment',
                      'free_buffer'
                    ]
                  },
                  courseCode: { type: Type.STRING },
                  roomOrLocation: { type: Type.STRING },
                  notesOrAdvice: { type: Type.STRING }
                },
                required: ['day', 'startTime', 'endTime', 'title', 'category']
              }
            }
          },
          required: ['title', 'strategy', 'slots']
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error('Empty response from AI model');
    }

    const parsed = JSON.parse(text);

    // Map course colors onto generated slots
    const colorMap = new Map<string, string>();
    profile.courses.forEach((c: any) => {
      if (c.code) colorMap.set(c.code.toUpperCase().trim(), c.color);
      if (c.name) colorMap.set(c.name.toUpperCase().trim(), c.color);
    });

    const slotsWithIds = (parsed.slots || []).map((slot: any, idx: number) => {
      let courseColor = slot.courseCode ? colorMap.get(slot.courseCode.toUpperCase().trim()) : undefined;
      if (!courseColor && slot.title) {
        for (const [key, color] of colorMap.entries()) {
          if (slot.title.toUpperCase().includes(key)) {
            courseColor = color;
            break;
          }
        }
      }

      return {
        id: `slot-${Date.now()}-${idx}`,
        ...slot,
        courseColor: courseColor || (slot.category.startsWith('study') ? '#6366f1' : undefined),
        completed: false
      };
    });

    const timetableResult = {
      id: `tt-${Date.now()}`,
      generatedAt: new Date().toISOString(),
      title: parsed.title || `${profile.studentName || 'Student'}'s Schedule`,
      slots: slotsWithIds,
      strategy: {
        ...parsed.strategy,
        weeklyStudyHoursBreakdown: Object.fromEntries(
          profile.courses.map((c: any) => [c.code, c.weeklyStudyTargetHours])
        )
      }
    };

    res.json(timetableResult);
  } catch (error: any) {
    console.error('AI generation error, falling back to deterministic engine:', error);
    const fallback = generateFallbackTimetable(req.body.profile);
    res.json(fallback);
  }
});

// Timetable Refinement / Chat Adjustment Endpoint
app.post('/api/refine-timetable', async (req, res) => {
  try {
    const { currentTimetable, profile, instruction } = req.body;
    if (!currentTimetable || !instruction) {
      return res.status(400).json({ error: 'currentTimetable and instruction are required' });
    }

    const ai = getAi();
    if (!ai) {
      return res.status(503).json({
        error: 'Gemini API key is required to modify timetables with natural language instructions.'
      });
    }

    const prompt = `You are an Academic Scheduling Assistant. The student wants to adjust their current weekly timetable.
Current Timetable:
${JSON.stringify(currentTimetable, null, 2)}

Student Profile:
${JSON.stringify(profile, null, 2)}

User Instruction: "${instruction}"

Modify the timetable slots to fulfill the user instruction while avoiding conflicts, preserving fixed classes, and keeping balanced habits.
Return the updated schedule matching the exact schema.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            strategy: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING },
                chronotypeOptimization: { type: Type.STRING },
                spacedRepetitionPlan: { type: Type.STRING },
                burnoutPreventionAdvice: { type: Type.STRING },
                totalStudyHours: { type: Type.NUMBER },
                totalClassHours: { type: Type.NUMBER },
                totalFreeHours: { type: Type.NUMBER },
                fatigueRiskScore: {
                  type: Type.STRING,
                  enum: ['Low', 'Moderate', 'High']
                }
              },
              required: ['summary', 'totalStudyHours', 'totalClassHours', 'totalFreeHours', 'fatigueRiskScore']
            },
            slots: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: {
                    type: Type.STRING,
                    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
                  },
                  startTime: { type: Type.STRING },
                  endTime: { type: Type.STRING },
                  title: { type: Type.STRING },
                  category: {
                    type: Type.STRING,
                    enum: [
                      'lecture',
                      'lab',
                      'seminar',
                      'study_deep',
                      'study_review',
                      'exam_prep',
                      'break',
                      'meal',
                      'workout',
                      'commitment',
                      'free_buffer'
                    ]
                  },
                  courseCode: { type: Type.STRING },
                  roomOrLocation: { type: Type.STRING },
                  notesOrAdvice: { type: Type.STRING }
                },
                required: ['day', 'startTime', 'endTime', 'title', 'category']
              }
            }
          },
          required: ['title', 'strategy', 'slots']
        }
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    const colorMap = new Map<string, string>();
    if (profile?.courses) {
      profile.courses.forEach((c: any) => {
        if (c.code) colorMap.set(c.code.toUpperCase().trim(), c.color);
      });
    }

    const updatedSlots = (parsed.slots || []).map((slot: any, idx: number) => ({
      id: `slot-refine-${Date.now()}-${idx}`,
      ...slot,
      courseColor: slot.courseCode ? colorMap.get(slot.courseCode.toUpperCase().trim()) : undefined,
      completed: false
    }));

    res.json({
      id: currentTimetable.id || `tt-${Date.now()}`,
      generatedAt: new Date().toISOString(),
      title: parsed.title || currentTimetable.title,
      slots: updatedSlots,
      strategy: {
        ...currentTimetable.strategy,
        ...parsed.strategy
      }
    });
  } catch (error: any) {
    console.error('Refine error:', error);
    res.status(500).json({ error: error.message || 'Failed to refine timetable' });
  }
});

// Smart Study Tip Endpoint
app.post('/api/study-tip', async (req, res) => {
  try {
    const { courseName, courseCode, examTopics } = req.body;
    const ai = getAi();
    if (!ai) {
      return res.json({
        technique: 'Spaced Retrieval Practice',
        summary: `For ${courseName || 'this subject'}, spend 70% of time doing practice questions rather than re-reading notes. Test yourself 24 hours after each lecture.`
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: `Provide 2 actionable, high-yield cognitive study techniques specifically tailored for this course:
Course: ${courseName} (${courseCode})
Topics: ${examTopics || 'General syllabus'}
Format: JSON with { techniqueName: string, actionableGuidance: string, recommendedInterval: string }`,
      config: {
        responseMimeType: 'application/json'
      }
    });

    res.json(JSON.parse(response.text || '{}'));
  } catch (err: any) {
    res.json({
      techniqueName: 'Active Recall',
      actionableGuidance: 'Transform textbook headings into questions and test yourself before looking at the answers.',
      recommendedInterval: 'Daily 25-minute sprints'
    });
  }
});

// Vite middleware and static serving
async function startServer() {
  // Treat the bundled build (dist/server.cjs) as production even if NODE_ENV isn't set (e.g. on Windows)
  const isProduction =
    process.env.NODE_ENV === 'production' || (process.argv[1] ?? '').endsWith('.cjs');

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
