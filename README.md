<div align="center">

# 🗓️ AI-Based Student Timetable Generator

**Conflict-free, personalized weekly timetables for students, built around their courses, commitments, and energy levels.**

Powered by **Google Gemini**, with a **deterministic constraint-based fallback engine** so the app also works with no API key.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Gemini](https://img.shields.io/badge/Google-Gemini-8E75B2?logo=googlegemini&logoColor=white)

*Project Based Learning (PBL) · 2025 – 2026 · Department of Computer Science*

![Weekly grid view](docs/screenshots/week-view.png)

</div>

---

## 📑 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Screenshots](#-screenshots)
- [System Architecture](#-system-architecture)
- [Scheduling Engine](#-scheduling-engine)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [Available Scripts](#-available-scripts)
- [API Reference](#-api-reference)
- [Data Model](#-data-model)
- [Project Structure](#-project-structure)
- [Troubleshooting](#-troubleshooting)
- [Roadmap](#-roadmap)

---

## 🎯 Overview

Building a student timetable by hand means juggling lectures, labs, part-time jobs, sports, meals, sleep, and enough study time for every subject, all without clashes. This project automates that work.

You describe your **courses**, **fixed sessions**, **commitments**, and **preferences** (chronotype, wake/sleep times, study style, goals). The system then produces a **balanced weekly timetable** that:

- ✅ **Never breaks hard constraints**: fixed lectures, labs, and commitments stay put, with no overlaps.
- 🧠 **Satisfies soft constraints**: hard subjects go into your peak-energy hours, and study sessions are spaced out across the week.
- 🍽️ **Protects your wellbeing**: meals, breaks, buffers, and sleep hours are kept free.
- ✏️ **Stays editable**: tweak it in plain English ("*Keep Friday after 5 PM free*"), edit slots by hand, or regenerate.

---

## ✨ Key Features

| | Feature | Description |
|---|---|---|
| 👤 | **Personalized Timetables** | Built from your subjects, credits, priorities, weekly study targets, preferred time slots, and breaks. |
| ⚙️ | **Constraint Handling** | Avoids overlapping classes, keeps every fixed lecture/lab/commitment, and respects wake/sleep windows and buffer requests. |
| 🧬 | **Chronotype Optimization** | Puts high-priority study blocks into your peak focus window: 🌅 *Morning Lark*, ☀️ *Afternoon Steady*, or 🦉 *Night Owl*. |
| 🔁 | **Spaced Repetition** | Splits each subject into 2–3+ sessions spaced 48–72 h apart instead of one long cramming block. |
| 💬 | **Natural-Language Tuning** | The **AI Adjuster Bar** edits the schedule from plain-English instructions such as *"Shift heavy math study to morning focus"*. |
| 📊 | **AI Strategy Analytics** | Shows study vs. class hours, a fatigue risk index, per-course workload, and the reasoning behind the schedule. |
| ⏱️ | **Today's Focus + Pomodoro** | A daily agenda with a built-in focus timer (25 / 50 min sprints, 5 min breaks) and completion tracking. |
| 🎛️ | **Archetype Presets** | One-click profiles: *CS Major*, *Pre-Med / Bio*, *Working Student*, and *Exam Prep & Finals Sprint*. |
| ✍️ | **Manual Editing** | Add, edit, delete, and tick off any slot. Filter by Classes, Study, or Wellness. |
| 📤 | **Export & Sharing** | Export to **iCalendar (.ics)** for Google/Apple/Outlook Calendar, to **JSON**, or as a **print-ready sheet** (save as PDF). |
| 💾 | **Offline Persistence** | Your profile and timetable are saved in `localStorage`, so nothing is lost on reload. |
| 🛟 | **Works Without AI** | With no Gemini key (or if the model fails), a deterministic constraint solver still builds a valid timetable. |

---

## 🖼️ Screenshots

<table>
  <tr>
    <td align="center"><b>Weekly Grid</b></td>
    <td align="center"><b>Today's Focus</b></td>
    <td align="center"><b>AI Strategy</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/week-view.png" alt="Weekly grid view" /></td>
    <td><img src="docs/screenshots/agenda-view.png" alt="Today's focus / daily agenda view" /></td>
    <td><img src="docs/screenshots/strategy-view.png" alt="AI strategy analytics view" /></td>
  </tr>
</table>

---

## 🏗️ System Architecture

The system is a modular pipeline. It takes student and academic inputs, applies constraints and optimization, and outputs a personalized, conflict-free timetable.

```mermaid
flowchart LR
    subgraph INPUT["📥 Input Layer"]
        A1["Student Preferences<br/>chronotype · wake/sleep · study style · goals"]
        A2["Academic Data<br/>courses · credits · priorities · fixed sessions"]
        A3["Constraints<br/>hard: no clashes · soft: preferred slots"]
    end

    subgraph PROC["⚙️ Processing Layer (Express API)"]
        B1["Data Preprocessing<br/>validate & structure profile"]
        B2["Constraint Modeling<br/>encode hard + soft rules"]
        B3{"Gemini key<br/>available?"}
        B4["🤖 Gemini Engine<br/>schema-constrained JSON"]
        B5["🛟 Deterministic Engine<br/>greedy constraint solver"]
        B6["Post-processing<br/>IDs · course colors · analytics"]
    end

    subgraph OUTPUT["📤 Output Layer"]
        C1["Personalized Timetable<br/>weekly grid · daily agenda"]
        C2["Strategy & Analytics<br/>hours · fatigue risk · workload"]
        C3["Exports<br/>.ics · JSON · Print/PDF"]
    end

    A1 & A2 & A3 --> B1 --> B2 --> B3
    B3 -- yes --> B4
    B3 -- "no / error" --> B5
    B4 -- "on failure" --> B5
    B4 --> B6
    B5 --> B6
    B6 --> C1 & C2 & C3
    C1 -. "natural-language refinement" .-> B4
```

**Support layer**

| Component | Role |
|---|---|
| 🗄️ **Storage** | Browser `localStorage` keeps the student profile and the latest timetable. |
| 🛡️ **Validation & Feedback** | A JSON response schema forces valid categories, days, and time formats. Overlap checks protect fixed sessions. |
| 🖥️ **User Interface** | A responsive React SPA for input, visualization, editing, and export. |

---

## 🧠 Scheduling Engine

### 1. AI Engine (Gemini)

When `GEMINI_API_KEY` is set, the server sends the full student profile to Gemini. The prompt casts the model as an *Academic Success Coach & Cognitive-Science Scheduling Expert* and sets these rules:

1. **Strictly preserve** all fixed course sessions and commitments, with no overlaps.
2. **Schedule study blocks** that meet each course's `weeklyStudyTargetHours`, placing difficult/high-priority subjects in the chronotype's peak window:
   - `morning_lark` → 08:00–12:00 · `afternoon_steady` → 13:00–17:00 · `night_owl` → 16:00–22:00
3. **Spaced repetition**: 2–3 sessions per subject across the week.
4. **Health**: realistic lunch and dinner, no study during sleep hours, and buffer requests honored.
5. **Pedagogy**: specific advice for every study slot (active recall, problem sets, etc.).

The model must return **schema-constrained JSON** (`responseSchema`), so its output always matches the app's types.

### 2. Deterministic Fallback Engine

If there's no key, or the model call fails, a greedy constraint solver takes over:

1. **Place hard constraints**: every fixed lecture/lab and every commitment (expanding `Weekdays` / `Weekends` / `Everyday`).
2. **Sort courses by priority** (high → medium → low).
3. **Allocate 90-minute study blocks** for each course (`max(2, target_hours / 1.5)`), starting at the chronotype's preferred hours and spreading them across days.
4. **Overlap detection**: a candidate block is placed only if it doesn't intersect any existing slot. Otherwise the solver tries the next preferred hour or day.
5. **Insert a daily lunch break** wherever 12:00–13:00 is still free.
6. **Generate a strategy summary** (study/class hours, chronotype notes, burnout advice).

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, TypeScript, Tailwind CSS 4, Lucide Icons, Motion, canvas-confetti |
| **Backend** | Node.js, Express 4 (API + Vite middleware in dev, static hosting in prod) |
| **AI** | Google Gemini via `@google/genai` (structured JSON output) |
| **Tooling** | Vite 6, tsx, esbuild, TypeScript 5.8 |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js 18+** (tested on Node 24) and **npm**
- *(Optional)* A **Gemini API key** from [Google AI Studio](https://aistudio.google.com/apikey)

### 1. Clone & install

```bash
git clone https://github.com/kanojiaatharva/TimeTableGenerator TimeTableGenerator
cd TimeTableGenerator
npm install
```

### 2. Configure environment *(optional)*

Copy the example env file and add your key:

```bash
# macOS / Linux
cp .env.example .env

# Windows (PowerShell)
Copy-Item .env.example .env
```

```env
# .env
GEMINI_API_KEY="your-gemini-api-key"   # enables AI generation + natural-language refinement
PORT=3000                               # optional, defaults to 3000
```

> **💡 No key? No problem.** Without one, the app uses the deterministic engine. Natural-language refinement is the only feature that needs Gemini.

### 3. Run in development

```bash
npm run dev
```

Open **http://localhost:3000**. On first load the app generates a timetable from the default *Computer Science Major* preset.

### 4. Build & run for production

```bash
npm run build   # builds the client into dist/ and bundles the server into dist/server.cjs
npm start       # serves the production build on http://localhost:3000
```

---

## 📜 Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Starts the Express server with Vite middleware (HMR) via `tsx` |
| `npm run build` | Builds the React client and bundles `server.ts` with esbuild |
| `npm start` | Runs the production server (`dist/server.cjs`) |
| `npm run lint` | Type-checks the project (`tsc --noEmit`) |
| `npm run clean` | Removes the `dist/` folder (cross-platform) |

---

## 🔌 API Reference

All endpoints are served from the same origin as the UI.

### `GET /api/health`

Reports server status and whether a Gemini key is configured.

```json
{ "status": "ok", "hasApiKey": false }
```

### `POST /api/generate-timetable`

Generates a complete weekly timetable from a student profile.

```jsonc
// Request
{ "profile": { /* StudentProfile */ } }

// Response: TimetableResult
{
  "id": "tt-1791124528196",
  "generatedAt": "2026-10-04T14:35:28.196Z",
  "title": "Alex's Balanced Weekly Schedule",
  "slots": [
    {
      "id": "slot-1",
      "day": "Monday",
      "startTime": "10:00",
      "endTime": "11:30",
      "title": "CS 201: Data Structures & Algorithms",
      "category": "lecture",
      "courseCode": "CS 201",
      "roomOrLocation": "Turing Hall 102",
      "notesOrAdvice": "Attend lecture, take structured Cornell notes..."
    }
  ],
  "strategy": {
    "summary": "...",
    "totalStudyHours": 22,
    "totalClassHours": 15,
    "fatigueRiskScore": "Low"
  }
}
```

### `POST /api/refine-timetable` *(requires Gemini)*

Changes an existing timetable based on a natural-language instruction.

```json
{
  "currentTimetable": { "...": "TimetableResult" },
  "profile": { "...": "StudentProfile" },
  "instruction": "Keep Friday after 5 PM completely free"
}
```

Returns `503` if no API key is configured.

### `POST /api/study-tip`

Returns study techniques tailored to a course (falls back to a built-in tip when there's no key).

```json
{ "courseName": "Linear Algebra", "courseCode": "MATH 220", "examTopics": "Eigenvalues, SVD" }
```

---

## 🧩 Data Model

```mermaid
classDiagram
    class StudentProfile {
        studentName
        academicLevel
        major
        chronotype : morning_lark | afternoon_steady | night_owl
        wakeTime / sleepTime
        studySessionStyle
        maxDailyStudyHours
        includeWeekends
        primaryGoal
    }
    class Course {
        code / name / color
        credits
        priority : high | medium | low
        weeklyStudyTargetHours
        examDate / examTopics
    }
    class FixedSession {
        day
        startTime / endTime
        room
    }
    class FixedCommitment {
        title
        category : work | commute | sports | ...
        day : DayOfWeek | Weekdays | Weekends | Everyday
        startTime / endTime
    }
    class TimetableResult {
        id / title / generatedAt
    }
    class TimetableSlot {
        day / startTime / endTime
        title / category
        courseCode / courseColor
        notesOrAdvice / completed
    }
    class TimetableStrategy {
        summary
        totalStudyHours / totalClassHours
        fatigueRiskScore
    }
    StudentProfile "1" --> "*" Course
    StudentProfile "1" --> "*" FixedCommitment
    Course "1" --> "*" FixedSession
    TimetableResult "1" --> "*" TimetableSlot
    TimetableResult "1" --> "1" TimetableStrategy
```

**Slot categories:** `lecture` · `lab` · `seminar` · `study_deep` · `study_review` · `exam_prep` · `break` · `meal` · `workout` · `commitment` · `free_buffer`

Full type definitions are in [`src/types.ts`](src/types.ts).

---

## 📁 Project Structure

```
TimeTableGenerator/
├── server.ts                  # Express API: Gemini engine, fallback solver, Vite/static hosting
├── index.html                 # SPA entry (SEO meta + fonts)
├── vite.config.ts             # Vite + React + Tailwind config
├── package.json
├── .env.example               # Environment variable template
├── docs/
│   └── screenshots/           # README images
└── src/
    ├── main.tsx               # React bootstrap
    ├── App.tsx                # App state, generation/refinement flows, layout
    ├── index.css              # Tailwind + global styles
    ├── types.ts               # Shared domain types
    ├── data/
    │   └── presets.ts         # Student archetype presets
    ├── utils/
    │   ├── icsExport.ts       # iCalendar (.ics) export
    │   └── storage.ts         # localStorage persistence
    └── components/
        ├── Header.tsx         # Nav, view switcher, presets, export menu
        ├── WeeklyGrid.tsx     # Time-grid weekly calendar with filters
        ├── DailyAgenda.tsx    # Today's Focus agenda + Pomodoro timer
        ├── StrategyAnalytics.tsx  # Hours, fatigue risk, workload charts
        ├── ProfileDrawer.tsx  # Profile, courses & commitments editor
        ├── SlotModal.tsx      # View/edit a single slot (+ AI study tips)
        ├── AddSlotModal.tsx   # Add a custom event
        └── AiAdjusterBar.tsx  # Natural-language timetable tuning
```

---

## 🛠️ Troubleshooting

| Problem | Fix |
|---|---|
| `EADDRINUSE: port 3000` | Another process is using the port. Set `PORT=3001` in `.env` or stop the other process. |
| "Gemini API key is required…" when refining | Add a valid `GEMINI_API_KEY` to `.env` and restart the server. |
| Old timetable keeps showing | Click **Generate with AI**, or clear site data (`localStorage`) in your browser. |
| AI generation returns a basic schedule | The model call failed and the fallback engine ran. Check the server console for the error and verify your key and quota. |

---

## 🗺️ Roadmap

- [ ] Multi-student / batch timetabling for administrators (faculty and room allocation)
- [ ] Alternative optimizers: Genetic Algorithm (GA), Particle Swarm (PSO), full CSP solver
- [ ] CSV and native PDF export
- [ ] Database-backed accounts and cross-device sync
- [ ] Constraint-violation report with suggested fixes

---

<div align="center">

*"A well-structured system turns complex requirements into simple solutions."*

**Plan · Learn · Organize · Grow**

</div>
