import { useEffect, useMemo, useRef, useState } from 'react';
import { MessageSquareText } from 'lucide-react';
import { useAppSelector } from '../../store/hooks.js';
import { makeSelectCommentary, makeSelectRecentBalls } from '../../store/selectors.js';
import { matchService } from '../../services/matchService.js';
import EmptyState from '../common/EmptyState.jsx';
import { Card, CardHeader } from '../common/Card.jsx';
import Button from '../common/Button.jsx';
import CommentaryItem from './CommentaryItem.jsx';

export default function CommentaryTimeline({ matchId = 'demo', limit = 12 }) {
  const selectBalls = useMemo(() => makeSelectRecentBalls(matchId, 24), [matchId]);
  const selectComments = useMemo(() => makeSelectCommentary(matchId), [matchId]);
  const balls = useAppSelector(selectBalls);
  const commentary = useAppSelector(selectComments);
  const highlightedBallSeq = useAppSelector((state) => state.ui.highlightedBallSeq);
  const highlightedBallAt = useAppSelector((state) => state.ui.highlightedBallAt);
  const [expanded, setExpanded] = useState(false);
  const [pinnedBall, setPinnedBall] = useState(null);
  const fetchedSeqRef = useRef(null);

  // A citation may point to a delivery older than the 24-ball Redux window.
  // Fetch that exact seq on demand so a [Ball #seq] chip ALWAYS lands somewhere.
  useEffect(() => {
    if (!highlightedBallSeq) return;
    let cancelled = false;
    setExpanded(true);
    if (balls.some((ball) => Number(ball.seq) === Number(highlightedBallSeq))) {
      setPinnedBall(null);
      return undefined;
    }
    if (fetchedSeqRef.current === highlightedBallSeq) return undefined;
    fetchedSeqRef.current = highlightedBallSeq;
    matchService
      .balls(matchId, Number(highlightedBallSeq) - 1, 1)
      .then((found) => {
        if (!cancelled) setPinnedBall(found.find((ball) => Number(ball.seq) === Number(highlightedBallSeq)) || null);
      })
      .catch(() => {
        // Timeout/offline: keep the existing timeline instead of breaking it.
      });
    return () => { cancelled = true; };
  }, [highlightedBallSeq, highlightedBallAt, matchId, balls]);

  const aiBySeq = useMemo(() => {
    const map = new Map();
    commentary.forEach((item) => map.set(item.seq, item));
    return map;
  }, [commentary]);

  const pool = useMemo(() => {
    const bySeq = new Map();
    (pinnedBall ? [pinnedBall, ...balls] : balls).forEach((ball) => bySeq.set(ball.seq, ball));
    return [...bySeq.values()].sort((a, b) => b.seq - a.seq);
  }, [balls, pinnedBall]);

  // Never truncate the cited ball out of the rendered list.
  const shown = expanded
    ? pool.slice(0, 24)
    : pool.some((ball) => Number(ball.seq) === Number(highlightedBallSeq))
      ? pool
      : pool.slice(0, limit);

  return (
    <Card>
      <CardHeader
        title="Ball-by-ball commentary"
        subtitle="Live timeline with verified AI notes"
        icon={MessageSquareText}
        action={
          pool.length > limit ? (
            <Button variant="ghost" size="sm" onClick={() => setExpanded((value) => !value)}>
              {expanded ? 'Show less' : 'Show more'}
            </Button>
          ) : null
        }
      />

      {!shown.length ? (
        <EmptyState
          title="Commentary is warming up"
          description="The first delivery will appear here automatically — no refresh needed."
        />
      ) : (
        <ol className="mt-1">
          {shown.map((ball) => {
            const note = aiBySeq.get(ball.seq);
            return (
              <CommentaryItem
                key={ball.clientKey || `${ball.matchId || matchId}-${ball.seq}`}
                ball={ball}
                aiText={note?.text}
                aiSource={note?.source}
                highlighted={Number(ball.seq) === Number(highlightedBallSeq)}
                highlightKey={highlightedBallAt}
              />
            );
          })}
        </ol>
      )}
    </Card>
  );
}
