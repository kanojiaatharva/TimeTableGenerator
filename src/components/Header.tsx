import React, { useState } from 'react';
import {
  Calendar,
  Sparkles,
  Download,
  Printer,
  SlidersHorizontal,
  Clock,
  BarChart3,
  ChevronDown,
  BookOpen,
  FileDown,
  Share2
} from 'lucide-react';
import { PRESET_PROFILES } from '../data/presets';
import { StudentProfile, TimetableResult } from '../types';
import { downloadCalendarFile } from '../utils/icsExport';

interface HeaderProps {
  activeView: 'week' | 'agenda' | 'strategy';
  setActiveView: (view: 'week' | 'agenda' | 'strategy') => void;
  profile: StudentProfile;
  timetable: TimetableResult | null;
  isGenerating: boolean;
  onGenerate: () => void;
  onOpenProfile: () => void;
  onLoadPreset: (presetKey: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeView,
  setActiveView,
  profile,
  timetable,
  isGenerating,
  onGenerate,
  onOpenProfile,
  onLoadPreset,
}) => {
  const [showPresetsMenu, setShowPresetsMenu] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);

  const handlePrint = () => {
    setShowExportMenu(false);
    window.print();
  };

  const handleExportJson = () => {
    if (!timetable) return;
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(timetable, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `${timetable.title.toLowerCase().replace(/\s+/g, '_')}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    setShowExportMenu(false);
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2 sm:gap-4">
          
          {/* Logo & Title */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-sm shadow-indigo-200 shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-slate-900 tracking-tight truncate">
                  AI Timetable Generator
                </h1>
                <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
                  Gemini 3.8
                </span>
              </div>
              <p className="text-xs text-slate-500 truncate">
                {profile.studentName} · {profile.major || 'Student'} ({profile.courses.length} courses)
              </p>
            </div>
          </div>

          {/* Navigation View Switcher */}
          <nav className="hidden sm:flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200" aria-label="View switcher">
            <button
              id="view-week-btn"
              onClick={() => setActiveView('week')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                activeView === 'week'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Weekly Grid</span>
            </button>
            <button
              id="view-agenda-btn"
              onClick={() => setActiveView('agenda')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                activeView === 'agenda'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Today&apos;s Focus</span>
            </button>
            <button
              id="view-strategy-btn"
              onClick={() => setActiveView('strategy')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                activeView === 'strategy'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>AI Strategy</span>
            </button>
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            {/* Preset Selector Dropdown */}
            <div className="relative">
              <button
                id="presets-dropdown-btn"
                onClick={() => {
                  setShowPresetsMenu(!showPresetsMenu);
                  setShowExportMenu(false);
                }}
                className="hidden lg:flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5 text-slate-500" />
                <span>Presets</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {showPresetsMenu && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-3 py-1.5 border-b border-slate-100">
                    <p className="text-xs font-semibold text-slate-800">Choose Student Archetype</p>
                    <p className="text-[11px] text-slate-500">Quick load realistic schedules</p>
                  </div>
                  {Object.entries(PRESET_PROFILES).map(([key, item]) => (
                    <button
                      key={key}
                      id={`preset-select-${key}`}
                      onClick={() => {
                        onLoadPreset(key);
                        setShowPresetsMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-slate-50 transition-colors flex flex-col gap-0.5"
                    >
                      <span className="text-xs font-medium text-slate-800">{item.label}</span>
                      <span className="text-[11px] text-slate-500 line-clamp-1">{item.description}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Customize Profile Button */}
            <button
              id="customize-profile-btn"
              onClick={onOpenProfile}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
              title="Edit courses, timings, and energy chronotype"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden sm:inline">Settings</span>
              <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold flex items-center justify-center">
                {profile.courses.length}
              </span>
            </button>

            {/* Export Dropdown */}
            {timetable && (
              <div className="relative">
                <button
                  id="export-dropdown-btn"
                  onClick={() => {
                    setShowExportMenu(!showExportMenu);
                    setShowPresetsMenu(false);
                  }}
                  className="flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-slate-500" />
                  <span className="hidden sm:inline">Export</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {showExportMenu && (
                  <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-50">
                    <button
                      id="export-ics-btn"
                      onClick={() => {
                        downloadCalendarFile(timetable);
                        setShowExportMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                    >
                      <Calendar className="w-4 h-4 text-indigo-600" />
                      <div>
                        <p className="font-medium">iCalendar (.ics)</p>
                        <p className="text-[10px] text-slate-400">Google / Apple / Outlook</p>
                      </div>
                    </button>
                    <button
                      id="export-print-btn"
                      onClick={handlePrint}
                      className="w-full text-left px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                    >
                      <Printer className="w-4 h-4 text-slate-600" />
                      <div>
                        <p className="font-medium">Print / Save as PDF</p>
                        <p className="text-[10px] text-slate-400">Crisp high-contrast print</p>
                      </div>
                    </button>
                    <button
                      id="export-json-btn"
                      onClick={handleExportJson}
                      className="w-full text-left px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                    >
                      <FileDown className="w-4 h-4 text-slate-600" />
                      <div>
                        <p className="font-medium">Download JSON</p>
                        <p className="text-[10px] text-slate-400">Backup timetable data</p>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* AI Generate Button */}
            <button
              id="ai-generate-btn"
              onClick={onGenerate}
              disabled={isGenerating}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold text-white transition-all shadow-xs ${
                isGenerating
                  ? 'bg-indigo-400 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-700 active:scale-98 shadow-indigo-200'
              }`}
            >
              <Sparkles className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
              <span>{isGenerating ? 'AI Generating...' : 'Generate with AI'}</span>
            </button>
          </div>

        </div>

        {/* Mobile Navigation Bar */}
        <div className="sm:hidden flex items-center justify-around py-2 border-t border-slate-100">
          <button
            onClick={() => setActiveView('week')}
            className={`text-xs font-semibold py-1 px-2 rounded-md ${
              activeView === 'week' ? 'text-indigo-600 bg-indigo-50' : 'text-slate-600'
            }`}
          >
            Weekly Grid
          </button>
          <button
            onClick={() => setActiveView('agenda')}
            className={`text-xs font-semibold py-1 px-2 rounded-md ${
              activeView === 'agenda' ? 'text-indigo-600 bg-indigo-50' : 'text-slate-600'
            }`}
          >
            Today&apos;s Focus
          </button>
          <button
            onClick={() => setActiveView('strategy')}
            className={`text-xs font-semibold py-1 px-2 rounded-md ${
              activeView === 'strategy' ? 'text-indigo-600 bg-indigo-50' : 'text-slate-600'
            }`}
          >
            AI Strategy
          </button>
        </div>
      </div>
    </header>
  );
};
