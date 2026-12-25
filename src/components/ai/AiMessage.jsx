import { Bot, UserRound } from 'lucide-react';
import { useAppDispatch } from '../../store/hooks.js';
import { ballHighlighted } from '../../store/slices/uiSlice.js';
import { cn } from '../../utils/format.js';

const CITATION_RE = /\[Ball #(\d+)\]/g;

/** Split answer text into prose and clickable [Ball #<seq>] citation chips. */
export function splitCitations(text = '') {
  const parts = [];
  let cursor = 0;
  for (const match of text.matchAll(CITATION_RE)) {
    if (match.index > cursor) parts.push({ type: 'text', value: text.slice(cursor, match.index) });
    parts.push({ type: 'citation', seq: Number(match[1]), value: match[0] });
    cursor = match.index + match[0].length;
  }
  if (cursor < text.length) parts.push({ type: 'text', value: text.slice(cursor) });
  return parts;
}

export default function AiMessage({ message, onCitationClick }) {
  const dispatch = useAppDispatch();
  const isUser = message.role === 'user';

  const handleCitation = (seq) => {
    // Dispatch is the fallback so citations also work on the standalone
    // /assistant page; MatchCentrePage passes a handler that switches tabs.
    dispatch(ballHighlighted({ seq }));
    onCitationClick?.(seq);
  };

  return (
    <div className={cn('flex gap-3', isUser && 'flex-row-reverse')}>
      <span
        className={cn(
          'grid h-8 w-8 shrink-0 place-items-center rounded-xl border',
          isUser
            ? 'border-white/10 bg-white/[0.05] text-muted'
            : 'border-violetGlow/30 bg-violetGlow/10 text-violetGlow-soft',
        )}
      >
        {isUser ? (
          <UserRound className="h-4 w-4" />
        ) : (
          <Bot className="h-4 w-4" />
        )}
      </span>
      <div
        className={cn(
          'max-w-[85%] [overflow-wrap:anywhere] rounded-2xl px-4 py-3 text-sm leading-relaxed',
          isUser
            ? 'rounded-tr-sm bg-white/[0.06] text-body'
            : 'rounded-tl-sm border border-violetGlow/20 bg-violetGlow/[0.07] text-body',
        )}
      >
        {isUser ? (
          message.text
        ) : (
          <>
            {splitCitations(message.text).map((part, index) =>
              part.type === 'citation' ? (
                <button
                  key={`cite-${part.seq}-${index}`}
                  type="button"
                  data-ball-seq={part.seq}
                  onClick={() => handleCitation(part.seq)}
                  title={`Jump to delivery ${part.seq} in the commentary feed`}
                  className="mx-0.5 inline-flex items-center rounded-md border border-lime/35 bg-lime/10 px-1.5 py-0.5 align-baseline font-mono text-[11px] font-bold text-lime transition-colors hover:bg-lime/20"
                >
                  {part.value}
                </button>
              ) : (
                <span key={`text-${index}`}>{part.value}</span>
              ),
            )}
          </>
        )}
        {!isUser && message.grounded && (
          <p className="mt-2 text-[10px] uppercase tracking-wider text-violetGlow-soft">
            Answer checked against stored match data · tap a ball chip to jump
          </p>
        )}
        {message.error && (
          <p className="mt-2 text-[10px] text-danger">Temporary data error</p>
        )}
      </div>
    </div>
  );
}
