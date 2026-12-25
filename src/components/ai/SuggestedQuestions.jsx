import { Sparkles } from 'lucide-react';
import { SUGGESTED_QUESTIONS } from '../../utils/constants.js';

export default function SuggestedQuestions({ onSelect, disabled = false }) {
  return (
    <div className="flex flex-wrap gap-2">
      {SUGGESTED_QUESTIONS.map((question) => (
        <button
          key={question}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(question)}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-violetGlow/20 bg-violetGlow/[0.05] px-3.5 py-2 text-xs text-muted transition-colors hover:border-violetGlow/50 hover:text-body disabled:opacity-50 sm:min-h-0 sm:py-1.5 sm:text-[11px]"
        >
          <Sparkles className="h-3 w-3 text-violetGlow" aria-hidden="true" />
          {question}
        </button>
      ))}
    </div>
  );
}
