import React, { useState } from 'react';
import { CheckCircle2, HelpCircle } from 'lucide-react';
import type { QuickCheckQuestion } from '../data/courseContent';

interface QuickMemoryCheckProps {
  question: QuickCheckQuestion;
}

export const QuickMemoryCheck: React.FC<QuickMemoryCheckProps> = ({ question }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedOption = question.options.find((opt) => opt.id === selectedId);

  return (
    <div
      className="rounded-md bg-[#14161B] border border-[#2D323E] p-3"
      data-testid="quick-memory-check"
    >
      <div className="flex items-start gap-2 mb-2">
        <HelpCircle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
        <p className="text-xs font-semibold text-white leading-snug">
          {question.prompt}
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {question.options.map((opt) => {
          const isPicked = selectedId === opt.id;
          let style =
            'border-[#2D323E] bg-[#1C1F26] text-slate-200 hover:border-slate-500';
          if (isPicked) {
            style = opt.isCorrect
              ? 'border-emerald-500 bg-emerald-500/15 text-emerald-200'
              : 'border-rose-500 bg-rose-500/15 text-rose-200';
          }

          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSelectedId(opt.id)}
              aria-pressed={isPicked}
              className={`px-2.5 py-1 rounded border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${style}`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {selectedOption && (
        <p
          className={`mt-2 text-[11px] leading-relaxed flex items-start gap-1.5 ${
            selectedOption.isCorrect ? 'text-emerald-300' : 'text-amber-300'
          }`}
        >
          {selectedOption.isCorrect && (
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          )}
          <span>
            {selectedOption.isCorrect
              ? question.explanation
              : 'Close! Try another option to lock in the memory hook.'}
          </span>
        </p>
      )}
    </div>
  );
};
