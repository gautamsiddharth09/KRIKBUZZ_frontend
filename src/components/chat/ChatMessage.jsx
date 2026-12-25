import { ShieldCheck } from 'lucide-react';
import Avatar from '../common/Avatar.jsx';
import { cn, formatClock } from '../../utils/format.js';

export default function ChatMessage({ message, isMine }) {
  return (
    <div className={cn('flex gap-2.5', isMine && 'flex-row-reverse')}>
      <Avatar name={message.authorName} seed={message.avatar || message.authorName} size="sm" />
      <div className={cn('max-w-[85%]', isMine && 'text-right')}>
        <div className={cn('flex items-center gap-2 text-[10px]', isMine && 'flex-row-reverse')}>
          <span className="font-semibold text-body">{isMine ? 'You' : message.authorName}</span>
          <time className="font-mono text-muted" dateTime={message.timestamp}>{formatClock(message.timestamp)}</time>
          {message.moderationStatus === 'pending' && (
            <ShieldCheck className="h-3 w-3 text-muted" aria-label="Checked by local moderation" />
          )}
        </div>
        <p
          className={cn(
            'mt-1 inline-block break-words rounded-2xl px-3 py-2 text-left text-sm leading-relaxed [overflow-wrap:anywhere]',
            isMine ? 'rounded-tr-sm bg-lime/15 text-body' : 'rounded-tl-sm bg-white/[0.05] text-body',
          )}
        >
          {message.text}
        </p>
      </div>
    </div>
  );
}
