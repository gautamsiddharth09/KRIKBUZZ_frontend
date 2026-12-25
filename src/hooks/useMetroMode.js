import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks.js';
import { store } from '../store/store.js';
import { useSocket } from '../contexts/SocketContext.jsx';
import { matchService } from '../services/matchService.js';
import { hydrateScoreboard, ballReceived } from '../store/slices/scoreboardSlice.js';
import { matchUpdated as selectedMatchUpdated, setSelectedMatch } from '../store/slices/matchSlice.js';
import { commentaryHydrated, commentaryReceived } from '../store/slices/aiSlice.js';
import { catchUpChanged, metroStatusChanged } from '../store/slices/uiSlice.js';
import { makeSelectCommentary, selectSelectedMatch } from '../store/selectors.js';
import { loadMatchSnapshot, saveMatchSnapshot } from '../offline/matchCache.js';
import { buildCatchUpSummary } from '../offline/catchUp.js';

const EMPTY_BALLS = [];
const EMPTY_COMMENTARY = [];

/**
 * Metro / Tunnel Mode:
 *  1. Cache the latest scorecard, balls, commentary and `lastSeq` in IndexedDB.
 *  2. When the tunnel ends, replay missed deliveries via
 *     `GET /api/matches/:id/balls?since=<seq>` (deduped by seq) and surface a
 *     dismissible Catch-Up Card.
 *
 * Everything here is asynchronous and never awaited by SocketContext, so live
 * ball fan-out stays under 1s even while catch-up HTTP requests are in flight.
 */
export function useMetroMode({ matchId }) {
  const dispatch = useAppDispatch();
  const { socket: socketRef } = useSocket();
  const offlineSinceRef = useRef(null);
  const wasOfflineRef = useRef(false);
  const collectingRef = useRef(false);
  const collectedRef = useRef(new Map());
  const settleTimerRef = useRef(null);
  const writeTimerRef = useRef(null);
  const ackResolverRef = useRef(null);

  const lastSeq = useAppSelector((state) => state.scoreboard.byMatch[matchId]?.lastSeq || 0);
  const recentBalls = useAppSelector((state) => state.scoreboard.byMatch[matchId]?.recentBalls || EMPTY_BALLS);
  const selectCommentary = useMemo(() => makeSelectCommentary(matchId), [matchId]);
  const commentary = useAppSelector(selectCommentary);
  const selectedMatch = useAppSelector(selectSelectedMatch);

  // 1. Restore the last cached scorecard if the page is opened in a tunnel.
  useEffect(() => {
    let cancelled = false;
    offlineSinceRef.current = null;
    wasOfflineRef.current = false;
    loadMatchSnapshot(matchId).then((snapshot) => {
      if (cancelled || !snapshot) return;
      offlineSinceRef.current = snapshot.lastSeq || 0;
      const state = store.getState();
      if (!state.scoreboard.byMatch[matchId]?.lastSeq) {
        if (snapshot.scorecard) dispatch(setSelectedMatch(snapshot.scorecard));
        dispatch(hydrateScoreboard({ matchId, match: snapshot.scorecard, balls: snapshot.balls }));
      }
      if (!state.ai.commentary.length && snapshot.commentary?.length) {
        dispatch(commentaryHydrated({ matchId, items: snapshot.commentary }));
      }
    });
    return () => { cancelled = true; };
  }, [dispatch, matchId]);

  // 2. Persist snapshots on a short debounce so IDB writes never sit on the
  //    critical path of a live ball render.
  useEffect(() => {
    if (!lastSeq) return undefined;
    clearTimeout(writeTimerRef.current);
    writeTimerRef.current = setTimeout(() => {
      saveMatchSnapshot(matchId, {
        scorecard: selectedMatch?.matchId === matchId ? selectedMatch : null,
        lastSeq,
        balls: recentBalls.slice(0, 24),
        commentary: commentary.slice(0, 30),
      });
    }, 120);
    return () => clearTimeout(writeTimerRef.current);
  }, [matchId, lastSeq, recentBalls, commentary, selectedMatch]);

  const captureWatermark = useCallback(() => {
    const current = store.getState().scoreboard.byMatch[matchId]?.lastSeq || 0;
    // The oldest of the persisted and in-memory watermarks guarantees no gap.
    offlineSinceRef.current = offlineSinceRef.current === null ? current : Math.min(offlineSinceRef.current, current);
    wasOfflineRef.current = true;
  }, [matchId]);

  const finalizeCatchUp = useCallback(() => {
    if (!collectingRef.current) return;
    const since = offlineSinceRef.current ?? 0;
    const summary = buildCatchUpSummary([...collectedRef.current.values()], since);
    if (summary) dispatch(catchUpChanged(summary));
    dispatch(metroStatusChanged('online'));
    collectingRef.current = false;
    collectedRef.current.clear();
    wasOfflineRef.current = false;
    offlineSinceRef.current = Math.max(since, store.getState().scoreboard.byMatch[matchId]?.lastSeq || 0);
  }, [dispatch, matchId]);

  const runCatchUp = useCallback(async () => {
    if (collectingRef.current || !wasOfflineRef.current) return;
    const since = offlineSinceRef.current ?? store.getState().scoreboard.byMatch[matchId]?.lastSeq ?? 0;
    offlineSinceRef.current = since;
    collectingRef.current = true;
    dispatch(metroStatusChanged('reconnecting'));

    const recordBalls = (balls) => {
      for (const ball of balls) {
        if (Number(ball.seq) > since) collectedRef.current.set(Number(ball.seq), ball);
      }
    };

    // Fire these in parallel, never awaiting them before the socket subscribes.
    const ballsRequest = matchService
      .balls(matchId, since, 200)
      .then((balls) => {
        recordBalls(balls);
        for (const ball of balls) dispatch(ballReceived(ball));
      })
      .catch(() => {});

    const commentaryRequest = matchService
      .commentary(matchId)
      .then((notes) => {
        for (const note of notes) {
          dispatch(commentaryReceived({
            matchId,
            seq: note.seq,
            text: note.text,
            source: note.source || (note.status === 'failed' ? 'deterministic-fallback' : 'gemini'),
            generatedAt: note.generatedAt,
          }));
        }
      })
      .catch(() => {});

    const scorecardRequest = matchService
      .get(matchId)
      .then((match) => dispatch(selectedMatchUpdated({ matchId, ...match })))
      .catch(() => {});

    // Wait for the socket's `subscribed` ack as well as the HTTP catch-up so
    // both replay sources are in collectedRef before we build the summary.
    // A 600ms cap guarantees the card still appears if the socket is flaky.
    const socketAck = new Promise((resolve) => {
      const settle = () => {
        if (ackResolverRef.current === resolve) ackResolverRef.current = null;
        resolve();
      };
      ackResolverRef.current = settle;
      setTimeout(settle, 600);
    });

    await Promise.allSettled([ballsRequest, commentaryRequest, scorecardRequest, socketAck]);
    // Short grace window for any in-flight socket ball frames to be deduped.
    clearTimeout(settleTimerRef.current);
    settleTimerRef.current = setTimeout(finalizeCatchUp, 150);
  }, [dispatch, finalizeCatchUp, matchId]);

  // 3. Capture replayed socket balls during the reconnect window for the card.
  useEffect(() => {
    const socket = socketRef?.current;
    if (!socket) return undefined;
    const onBall = (ball) => {
      if (!collectingRef.current || ball?.matchId !== matchId || offlineSinceRef.current === null) return;
      if (Number(ball.seq) > offlineSinceRef.current) collectedRef.current.set(Number(ball.seq), ball);
    };
    const onSubscribed = (ack) => {
      if (ack?.matchId === matchId) ackResolverRef.current?.();
    };
    socket.on('ball', onBall);
    socket.on('subscribed', onSubscribed);
    return () => {
      socket.off('ball', onBall);
      socket.off('subscribed', onSubscribed);
    };
  }, [socketRef, matchId]);

  // 4. Browser offline/online events (covers Wi-Fi/tunnel switches where the
  //    socket may still report connected for a moment).
  useEffect(() => {
    const onOffline = () => {
      captureWatermark();
      dispatch(metroStatusChanged('offline'));
    };
    const onOnline = () => runCatchUp();
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, [captureWatermark, dispatch, runCatchUp]);

  // 5. Socket disconnect/reconnect events (covers server restarts and drops).
  useEffect(() => {
    const socket = socketRef?.current;
    if (!socket) return undefined;
    const onDisconnect = () => {
      captureWatermark();
      dispatch(metroStatusChanged(navigator.onLine === false ? 'offline' : 'reconnecting'));
    };
    const onConnect = () => runCatchUp();
    socket.on('disconnect', onDisconnect);
    socket.on('connect', onConnect);
    return () => {
      socket.off('disconnect', onDisconnect);
      socket.off('connect', onConnect);
      ackResolverRef.current?.();
      clearTimeout(settleTimerRef.current);
      clearTimeout(writeTimerRef.current);
    };
  }, [captureWatermark, dispatch, runCatchUp, socketRef]);
}
