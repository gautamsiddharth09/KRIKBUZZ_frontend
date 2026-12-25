import { useEffect, useRef } from 'react';
import { MessageCircle, Users } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks.js';
import { selectAuth, selectChat, selectIsAuthenticated } from '../../store/selectors.js';
import { fetchChat, sendChatMessage } from '../../store/slices/chatSlice.js';
import { toastAdded } from '../../store/slices/uiSlice.js';
import { Card, CardHeader } from '../common/Card.jsx';
import EmptyState from '../common/EmptyState.jsx';
import ChatMessage from './ChatMessage.jsx';
import ChatInput from './ChatInput.jsx';

export default function ChatPanel({ matchId = 'demo', className }) {
  const dispatch = useAppDispatch();
  const chat = useAppSelector(selectChat);
  const auth = useAppSelector(selectAuth);
  const authenticated = useAppSelector(selectIsAuthenticated);
  const scrollRef = useRef(null);
  const pinnedToBottom = useRef(true);

  useEffect(() => {
    dispatch(fetchChat(matchId));
  }, [dispatch, matchId]);

  useEffect(() => {
    if (pinnedToBottom.current && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chat.messages.length]);

  const onScroll = () => {
    const element = scrollRef.current;
    if (!element) return;
    pinnedToBottom.current = element.scrollHeight - element.scrollTop - element.clientHeight < 80;
  };

  const onSend = async (text) => {
    const result = await dispatch(sendChatMessage({ matchId, text }));
    if (sendChatMessage.rejected.match(result)) {
      dispatch(toastAdded({ type: 'error', message: result.payload?.message || 'Message blocked' }));
    }
  };

  return (
    <Card className={className}>
      <CardHeader
        title="Fan chat"
        subtitle="Match-specific, moderated in realtime"
        icon={MessageCircle}
        action={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.07] bg-white/[0.03] px-2.5 py-1 text-[10px] font-semibold text-muted">
            <Users className="h-3.5 w-3.5 text-lime" aria-hidden="true" />
            {chat.onlineCount} online
          </span>
        }
      />

      <div
        ref={scrollRef}
        onScroll={onScroll}
        className="h-[min(20rem,45dvh)] space-y-4 overflow-y-auto pr-1 sm:h-80"
        role="log"
        aria-live="polite"
        aria-label="Fan chat messages"
      >
        {!chat.messages.length ? (
          <EmptyState
            title="No messages yet"
            description="Be the first to cheer, react or predict out loud."
            className="py-16"
          />
        ) : (
          chat.messages.map((message) => (
            <ChatMessage
              key={message.id}
              message={message}
              isMine={String(message.userId) === String(auth.user?.id)}
            />
          ))
        )}
      </div>

      <div className="mt-4 border-t border-white/[0.06] pt-4">
        <ChatInput onSend={onSend} sending={chat.sending} authenticated={authenticated} error={chat.error} />
        <p className="mt-2 text-[10px] text-muted">5 messages per 10 seconds · AI moderated</p>
      </div>
    </Card>
  );
}
