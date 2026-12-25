import {
  BrainCircuit,
  MessageSquareText,
  Activity,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import AiChatPanel from '../components/ai/AiChatPanel.jsx';

export default function AiAssistantPage() {
  const navigate = useNavigate();
  // On the standalone assistant page there is no inline feed, so a ball chip
  // deep-links to the match centre with the cited delivery highlighted.
  const revealBall = (seq) => navigate(`/match/demo?ball=${seq}`);

  return (
    <main className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col gap-2 px-2.5 pt-1.5 pb-3 sm:max-w-2xl sm:gap-3 sm:px-4 sm:pt-2.5 sm:pb-4 lg:max-w-3xl lg:justify-start lg:gap-3.5 lg:pt-4 lg:pb-6">

      {/* Compact Mobile-First Hero Bar */}
      <section className="relative overflow-hidden rounded-xl border border-violet-400/15 bg-gradient-to-r from-[#19152d] via-[#101524] to-[#0b101b] px-3 py-2 sm:rounded-2xl sm:px-4 sm:py-2.5">
        <div className="pointer-events-none absolute -right-8 -top-10 h-20 w-20 rounded-full bg-violet-500/20 blur-2xl" />

        <div className="relative z-10 flex items-center justify-between gap-2.5">
          <div className="min-w-0">
            <h1 className="font-display text-sm font-extrabold leading-none tracking-tight text-white sm:text-lg lg:text-xl">
              <span className="text-gradient-violet">
                Understand The Game.
              </span>
            </h1>
          </div>

          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-violet-400/25 bg-violet-500/10 sm:h-9 sm:w-9 sm:rounded-xl">
            <BrainCircuit
              size={14}
              strokeWidth={1.6}
              className="text-violet-300 sm:h-[18px] sm:w-[18px]"
            />
          </div>
        </div>
      </section>

      {/* Mobile-First Chat Workspace */}
      <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-[#0d131d] shadow-[0_12px_40px_-16px_rgba(0,0,0,0.65)] sm:rounded-2xl lg:h-[520px] lg:max-h-[72dvh] lg:flex-initial">

        <div className="flex items-center justify-between gap-2 border-b border-white/[0.07] bg-[#121926]/90 px-2.5 py-1.5 sm:px-4 sm:py-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-violet-400/20 bg-violet-500/15 sm:h-8 sm:w-8 sm:rounded-lg">
              <MessageSquareText size={13} className="text-violet-300 sm:h-3.5 sm:w-3.5" />
            </div>

            <h2 className="truncate text-[11px] font-bold tracking-tight text-white sm:text-[13px]">
              Cricket AI Chat
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-1 rounded-full border border-[#b7f34a]/25 bg-[#b7f34a]/10 px-2 py-0.5 sm:gap-1.5 sm:px-2.5">
            <Activity size={10} className="text-[#b7f34a] sm:h-[11px] sm:w-[11px]" />
            <span className="text-[9px] font-semibold tracking-wide text-[#b7f34a] sm:text-[10px]">
              Ready to Analyze
            </span>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col p-1.5 sm:p-3">
          <AiChatPanel matchId="demo" compact onCitationClick={revealBall} />
        </div>

      </section>

    </main>
  );
}