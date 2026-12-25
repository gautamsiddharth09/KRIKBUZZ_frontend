import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useAppDispatch, useAppSelector } from '../store/hooks.js';
import { store } from '../store/store.js';
import { authService } from '../services/authService.js';
import { ballReceived, scoreUpdated } from '../store/slices/scoreboardSlice.js';
import { commentaryReceived } from '../store/slices/aiSlice.js';
import { messageReceived, onlineCountChanged } from '../store/slices/chatSlice.js';
import { leaderboardReceived } from '../store/slices/leaderboardSlice.js';
import { setOpenOver } from '../store/slices/predictionSlice.js';
import { matchUpdated } from '../store/slices/matchSlice.js';
import { connectionChanged, toastAdded } from '../store/slices/uiSlice.js';
import { DEMO_MATCH_ID } from '../utils/constants.js';

/**
 * This context provides only the live socket instance.
 * All application state received over the socket is dispatched into Redux —
 * no Context API state is used as a replacement for Redux Toolkit.
 */
const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const dispatch = useAppDispatch();
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);
  // Dedupe in-app wicket alerts by matchId:seq so replay on reconnect never
  // spams toasts when the browser has denied Web Push permission.
  const wicketToastKeys = useRef(new Set());
  // A primitive dependency: match objects change on every ball, but the id does not.
  const selectedMatchId = useAppSelector((state) => state.match.selectedMatch?.matchId || DEMO_MATCH_ID);
  const token = useAppSelector((state) => state.auth.token);

  useEffect(() => {
    const url = (import.meta.env.VITE_WS_URL || 'http://localhost:5000').replace(/\/$/, '');
    const socket = io(url, {
      path: '/socket.io',
      auth: { token: authService.getToken() },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 6000,
    });
    socketRef.current = socket;

    const onConnect = () => {
      setConnected(true);
      dispatch(connectionChanged('connected'));
      // The effect below subscribes with the current match and replay watermark.
    };
    const onDisconnect = () => {
      setConnected(false);
      dispatch(connectionChanged('disconnected'));
    };
    const onReconnectAttempt = () => dispatch(connectionChanged('reconnecting'));
    const onConnectError = () => dispatch(connectionChanged('reconnecting'));

    const onBall = (ball) => {
      if (!ball?.matchId) return;
      dispatch(ballReceived(ball));
      if (ball.score) {
        dispatch(matchUpdated({ matchId: ball.matchId, ...ball.score }));
      }
      // Graceful fallback for denied/unsupported Web Push: an in-app wicket
      // toast, deduped per (matchId, seq). Zero network/LLM work on this path.
      if (ball.isWicket && Number.isFinite(ball.seq)) {
        const key = `${ball.matchId}:${ball.seq}`;
        const pushAllowed =
          typeof Notification !== 'undefined' &&
          Notification.permission === 'granted' &&
          store.getState().ui.pushStatus === 'subscribed';
        if (!pushAllowed && !wicketToastKeys.current.has(key)) {
          wicketToastKeys.current.add(key);
          if (wicketToastKeys.current.size > 60) wicketToastKeys.current.delete(wicketToastKeys.current.values().next().value);
          dispatch(toastAdded({
            type: 'info',
            message: `Wicket! ${ball.batsman || 'Batter'} out · Ball #${ball.seq} (Over ${ball.over}.${ball.ball})`,
          }));
        }
      }
    };
    const onScore = (payload) => {
      if (!payload?.matchId) return;
      dispatch(scoreUpdated({ matchId: payload.matchId, score: payload }));
      dispatch(matchUpdated({ matchId: payload.matchId, ...payload }));
      if (payload.openOver) dispatch(setOpenOver(payload.openOver));
    };
    const onCommentary = (item) => dispatch(commentaryReceived(item));
    const onChat = (message) => dispatch(messageReceived(message));
    const onLeaderboard = (board) => dispatch(leaderboardReceived(board));
    const onPresence = (payload) => dispatch(onlineCountChanged(payload?.online || 0));
    const onLock = (payload) => {
      if (payload?.over) dispatch(setOpenOver(payload.over));
    };
    const onError = (payload) => {
      dispatch(toastAdded({ type: 'error', message: payload?.message || 'Realtime connection error' }));
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('reconnect_attempt', onReconnectAttempt);
    socket.on('connect_error', onConnectError);
    socket.on('ball', onBall);
    socket.on('score', onScore);
    socket.on('commentary', onCommentary);
    socket.on('chat', onChat);
    socket.on('leaderboard', onLeaderboard);
    socket.on('presence', onPresence);
    socket.on('prediction:locked', onLock);
    socket.on('error', onError);

    return () => {
      // Remove every listener before disconnecting so hot reload / route
      // transitions can never register duplicate handlers.
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('reconnect_attempt', onReconnectAttempt);
      socket.off('connect_error', onConnectError);
      socket.off('ball', onBall);
      socket.off('score', onScore);
      socket.off('commentary', onCommentary);
      socket.off('chat', onChat);
      socket.off('leaderboard', onLeaderboard);
      socket.off('presence', onPresence);
      socket.off('prediction:locked', onLock);
      socket.off('error', onError);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [dispatch]);

  // Refresh JWT identity on login/logout so protected socket events use the
  // current session rather than the token from page load.
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket || socket.auth?.token === token) return;
    socket.auth = { token };
    socket.disconnect();
    socket.connect();
  }, [token]);

  // Subscribe on first connect, after every reconnect, and when the selected
  // match changes. `since` is the last processed seq, so replay + Redux dedupe
  // make missed events during a disconnect impossible to apply twice.
  useEffect(() => {
    if (!connected) return;
    const since = store.getState().scoreboard.byMatch[selectedMatchId]?.lastSeq || 0;
    socketRef.current?.emit('subscribe', { matchId: selectedMatchId, since });
  }, [connected, selectedMatchId]);

  const value = useMemo(() => ({ socket: socketRef, connected }), [connected]);
  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export function useSocket() {
  const context = useContext(SocketContext);
  if (!context) throw new Error('useSocket must be used inside SocketProvider');
  return context;
}
