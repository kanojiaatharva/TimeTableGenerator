import React, { useState } from 'react';
import { Sparkles, Send, ArrowRight, Loader2 } from 'lucide-react';

interface AiAdjusterBarProps {
  onRefine: (instruction: string) => Promise<void>;
  isRefining: boolean;
}

const QUICK_PROMPTS = [
  'Add 45m workout on Tue & Thu before dinner',
  'Keep Friday after 5 PM completely free',
  'Shift heavy math study to morning focus',
  'Boost revision for upcoming midterm',
  'Add a 30m daily reading session at 9 PM',
];

export const AiAdjusterBar: React.FC<AiAdjusterBarProps> = ({
  onRefine,
  isRefining,
}) => {
  const [instruction, setInstruction] = useState('');

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = instruction.trim();
    if (!query || isRefining) return;
    setInstruction('');
    await onRefine(query);
  };

  const handleChipClick = (chip: string) => {
    setInstruction(chip);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-bold text-slate-900">
            Intelligent AI Timetable Tuning
          </span>
          <span className="text-[11px] text-slate-400 hidden sm:inline">
            Modify any day, time, or habit in plain English
          </span>
        </div>
      </div>

      {/* Quick Prompt Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        <span className="text-[11px] font-medium text-slate-400 whitespace-nowrap">Try:</span>
        {QUICK_PROMPTS.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => handleChipClick(prompt)}
            className="px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 whitespace-nowrap text-[11px] transition-colors"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <form onSubmit={handleSubmit} className="relative flex items-center gap-2">
        <input
          type="text"
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
          placeholder="e.g. Move my Tuesday study block to Wednesday 4 PM, or add gym at 7 AM..."
          disabled={isRefining}
          className="flex-1 text-xs font-medium px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-slate-400"
        />
        <button
          type="submit"
          disabled={!instruction.trim() || isRefining}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-white transition-all shadow-xs shrink-0 ${
            !instruction.trim() || isRefining
              ? 'bg-slate-300 cursor-not-allowed'
              : 'bg-indigo-600 hover:bg-indigo-700 active:scale-98 shadow-indigo-100'
          }`}
        >
          {isRefining ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Optimizing...</span>
            </>
          ) : (
            <>
              <span>Apply</span>
              <Send className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </form>
    </div>
  );
};
