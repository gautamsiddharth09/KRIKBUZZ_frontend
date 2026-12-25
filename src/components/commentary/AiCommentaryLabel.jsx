import { Sparkles } from 'lucide-react';

export default function AiCommentaryLabel({ source, compact = false }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-violetGlow/30 bg-violetGlow/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-violetGlow-soft">
      <Sparkles className="h-3 w-3" aria-hidden="true" />
      {compact ? 'AI' : source === 'deterministic-fallback' ? 'AI · verified data' : 'AI commentary'}
    </span>
  );
}
