import { useCallback, useEffect, useRef, useState } from 'react';
import { Bot, Mic, RotateCcw, SendHorizonal, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks.js';
import { selectAi } from '../../store/selectors.js';
import { askMatch, conversationCleared, userQuestionAdded } from '../../store/slices/aiSlice.js';
import { toastAdded } from '../../store/slices/uiSlice.js';
import { speechService } from '../../services/speechService.js';
import { Card, CardHeader } from '../common/Card.jsx';
import Button from '../common/Button.jsx';
import EmptyState from '../common/EmptyState.jsx';
import AiMessage from './AiMessage.jsx';
import SuggestedQuestions from './SuggestedQuestions.jsx';
import AiTypingIndicator from './AiTypingIndicator.jsx';
import { cn } from '../../utils/format.js';

export default function AiChatPanel({ matchId = 'demo', className, compact = false, onCitationClick }) {
  const dispatch = useAppDispatch();
  const ai = useAppSelector(selectAi);
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);

  const scrollChatToBottom = useCallback((behavior = 'auto') => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
  }, []);

  useEffect(() => {
    if (!ai.conversation.length && !ai.loading) return;
    const raf = requestAnimationFrame(() => scrollChatToBottom('smooth'));
    return () => cancelAnimationFrame(raf);
  }, [ai.conversation.length, ai.loading, scrollChatToBottom]);

  // Empty/short box par outer page ko accidental scroll hone se rokne ke liye
  const handleWheel = useCallback((e) => {
    const el = scrollRef.current;
    if (!el) return;

    const canScroll = el.scrollHeight > el.clientHeight;
    if (!canScroll) {
      e.preventDefault();
      return;
    }

    const atTop = el.scrollTop <= 0 && e.deltaY < 0;
    const atBottom =
      Math.ceil(el.scrollTop + el.clientHeight) >= el.scrollHeight && e.deltaY > 0;

    if (atTop || atBottom) {
      e.preventDefault();
    }
  }, []);

  // Stop mic/TTS when navigating away so no background audio or permission
  // prompt survives a route change.
  useEffect(
    () => () => {
      recognitionRef.current?.stop?.();
      speechService.stopSpeaking();
    },
    [],
  );

  const ask = useCallback(
    async (question) => {
      const clean = String(question || '').trim();
      if (!clean || ai.loading) return;

      dispatch(userQuestionAdded(clean));
      setInput('');
      const result = await dispatch(askMatch({ matchId, question: clean }));
      // TTS runs only after the answer arrives and is never awaited by the feed.
      if (ttsEnabled && askMatch.fulfilled.match(result) && result.payload?.answer) {
        speechService.speak(result.payload.answer);
      }

      const isMobile =
        typeof window !== 'undefined' &&
        window.matchMedia('(max-width: 639px)').matches;
      if (isMobile) {
        inputRef.current?.blur();
      }

      requestAnimationFrame(() => scrollChatToBottom('smooth'));
    },
    [ai.loading, dispatch, matchId, scrollChatToBottom, ttsEnabled],
  );

  const toggleMic = useCallback(() => {
    if (listening) {
      recognitionRef.current?.stop?.();
      setListening(false);
      setInterim('');
      return;
    }
    if (!speechService.isVoiceSupported()) {
      dispatch(toastAdded({ type: 'info', message: 'Voice input is unsupported here — type your question instead' }));
      return;
    }
    const recognition = speechService.startListening({
      onInterim: (text) => setInterim(text),
      onResult: (transcript) => {
        setInterim('');
        ask(transcript);
      },
      onError: (error) => {
        setListening(false);
        setInterim('');
        if (error !== 'no-speech' && error !== 'aborted') {
          dispatch(toastAdded({ type: 'info', message: 'Microphone unavailable — type your question instead' }));
        }
      },
      onEnd: () => {
        setListening(false);
        setInterim('');
      },
    });
    recognitionRef.current = recognition;
    if (recognition) setListening(true);
  }, [ask, dispatch, listening]);

  const toggleTts = () => {
    const next = !ttsEnabled;
    setTtsEnabled(next);
    if (!next) speechService.stopSpeaking();
    else if (!speechService.isTtsSupported()) {
      dispatch(toastAdded({ type: 'info', message: 'Spoken answers are not supported in this browser' }));
      setTtsEnabled(false);
    }
  };

  return (
    <Card
      className={cn(
        'relative flex min-h-0 flex-1 flex-col overflow-hidden p-3.5 sm:p-5',
        className,
      )}
    >
      <span
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violetGlow/80 to-transparent"
        aria-hidden="true"
      />

      <CardHeader
        className="flex-row items-center justify-between gap-2 pb-2.5 sm:pb-3"
        title={
          <span className="inline-flex items-center gap-2 whitespace-nowrap">
            <Bot className="h-4 w-4 shrink-0 text-violetGlow" aria-hidden="true" />
            <span>Ask The Match</span>
          </span>
        }
        action={
          ai.conversation.length > 0 ? (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 shrink-0 px-2 text-xs text-muted hover:text-body"
              onClick={() => dispatch(conversationCleared())}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </Button>
          ) : null
        }
      />

      <div
        ref={scrollRef}
        onWheel={handleWheel}
        className={cn(
          'flex min-h-0 flex-1 flex-col space-y-3 overflow-y-auto overscroll-none touch-pan-y scroll-pb-3 pr-1 scrollbar-thin',
          compact
            ? 'h-[min(14rem,34dvh)] sm:h-60'
            : 'h-[min(18rem,42dvh)] sm:h-72',
        )}
        role="log"
        aria-live="polite"
        aria-label="AI assistant conversation"
      >
        {!ai.conversation.length ? (
          <EmptyState
            icon={Sparkles}
            title="Ask the Match"
            className="my-auto py-5 sm:py-7"
          />
        ) : (
          ai.conversation.map((message, index) => (
            <AiMessage key={`${message.at}-${index}`} message={message} onCitationClick={onCitationClick} />
          ))
        )}
        {ai.loading && <AiTypingIndicator />}
      </div>

      {listening && (
        <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-violetGlow-soft" role="status">
          <span className="h-2 w-2 animate-live-pulse rounded-full bg-violetGlow" aria-hidden="true" />
          {interim ? `Listening: “${interim}”` : 'Listening… ask about runs, wickets or the last over'}
        </p>
      )}

      {!ai.conversation.length && (
        <div className="mt-2.5 shrink-0">
          <p className="eyebrow mb-1.5 text-[10px] tracking-wider opacity-75">
            Suggested questions
          </p>
          <div className="flex flex-nowrap gap-1 overflow-x-auto pb-0.5 text-[10px] leading-none [&_button]:h-6 [&_button]:shrink-0 [&_button]:px-2 [&_button]:text-[10px] sm:flex-wrap sm:gap-1.5 sm:overflow-visible sm:pb-1 sm:text-xs [&_button]:sm:h-7 [&_button]:sm:px-2.5 [&_button]:sm:text-xs">
  <SuggestedQuestions onSelect={ask} disabled={ai.loading} />
</div>
        </div>
      )}

      <form
        className="mt-3 flex shrink-0 items-center gap-1.5 border-t border-white/[0.06] pt-2.5"
        onSubmit={(event) => {
          event.preventDefault();
          ask(input);
        }}
      >
        <input
          ref={inputRef}
          value={input}
          onChange={(event) => setInput(event.target.value.slice(0, 300))}
          placeholder="Ask about the match…"
          aria-label="Ask The Match question"
          enterKeyHint="send"
          className="h-10 min-w-0 flex-1 rounded-full border border-violetGlow/20 bg-ink-900/90 px-3.5 text-base text-body placeholder:text-muted/60 transition-colors focus:border-violetGlow/60 focus:bg-ink-900 focus:outline-none focus:ring-2 focus:ring-violetGlow/15 sm:h-9 sm:text-xs"
        />
        <button
          type="button"
          onClick={toggleMic}
          aria-label={listening ? 'Stop voice input' : 'Ask by voice'}
          aria-pressed={listening}
          title={listening ? 'Stop listening' : 'Voice Ask The Match'}
          className={cn(
            'grid h-10 w-10 shrink-0 place-items-center rounded-full border transition-colors sm:h-9 sm:w-9',
            listening
              ? 'border-violetGlow bg-violetGlow/20 text-violetGlow-soft'
              : 'border-violetGlow/25 bg-violetGlow/10 text-violetGlow-soft hover:bg-violetGlow/20',
          )}
        >
          <Mic className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={toggleTts}
          aria-label={ttsEnabled ? 'Turn off spoken answers' : 'Turn on spoken answers'}
          aria-pressed={ttsEnabled}
          title={ttsEnabled ? 'Spoken answers on' : 'Read answers aloud'}
          className={cn(
            'grid h-10 w-10 shrink-0 place-items-center rounded-full border transition-colors sm:h-9 sm:w-9',
            ttsEnabled
              ? 'border-lime/40 bg-lime/10 text-lime'
              : 'border-white/[0.08] bg-ink-900/80 text-muted hover:text-body',
          )}
        >
          {ttsEnabled ? <Volume2 className="h-3.5 w-3.5" aria-hidden="true" /> : <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />}
        </button>
        <Button
          type="submit"
          variant="violet"
          size="icon"
          loading={ai.loading}
          disabled={!input.trim()}
          aria-label="Ask question"
          className="h-10 w-10 shrink-0 rounded-full sm:h-9 sm:w-9"
        >
          <SendHorizonal className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
      </form>
    </Card>
  );
}