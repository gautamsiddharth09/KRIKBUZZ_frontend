import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SendHorizonal } from 'lucide-react';
import Button from '../common/Button.jsx';

export default function ChatInput({ onSend, sending = false, authenticated = false, error }) {
  const [text, setText] = useState('');

  if (!authenticated) {
    return (
      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 text-center text-xs text-muted">
        <Link to="/login" className="font-semibold text-lime hover:underline">Sign in</Link> to join the conversation.
      </div>
    );
  }

  const submit = (event) => {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    onSend(trimmed);
    setText('');
  };

  return (
    <form onSubmit={submit} className="flex items-end gap-2" aria-label="Send chat message">
      <div className="relative flex-1">
        <input
          value={text}
          onChange={(event) => setText(event.target.value.slice(0, 280))}
          maxLength={280}
          aria-label="Chat message"
          placeholder="Say something about the match…"
          className="h-11 w-full rounded-xl border border-white/[0.08] bg-ink-900 px-3.5 pr-16 text-base text-body placeholder:text-muted/60 focus:border-lime/40 focus:outline-none focus:ring-2 focus:ring-lime/10 sm:pr-14 sm:text-sm"
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] text-muted">{text.length}/280</span>
      </div>
      <Button type="submit" size="icon" loading={sending} disabled={!text.trim()} aria-label="Send message">
        <SendHorizonal className="h-4 w-4" aria-hidden="true" />
      </Button>
      {error && <p role="alert" className="w-full text-xs text-danger">{error}</p>}
    </form>
  );
}
