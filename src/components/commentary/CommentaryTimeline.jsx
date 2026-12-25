import { useMemo, useState } from 'react';
import { MessageSquareText } from 'lucide-react';
import { useAppSelector } from '../../store/hooks.js';
import { makeSelectRecentBalls } from '../../store/selectors.js';
import { selectCommentary } from '../../store/selectors.js';
import EmptyState from '../common/EmptyState.jsx';
import { Card, CardHeader } from '../common/Card.jsx';
import Button from '../common/Button.jsx';
import CommentaryItem from './CommentaryItem.jsx';

export default function CommentaryTimeline({ matchId = 'demo', limit = 12 }) {
  const selectBalls = useMemo(() => makeSelectRecentBalls(matchId, 24), [matchId]);
  const balls = useAppSelector(selectBalls);
  const commentary = useAppSelector(selectCommentary);
  const [expanded, setExpanded] = useState(false);

  const aiBySeq = useMemo(() => {
    const map = new Map();
    commentary.forEach((item) => map.set(item.seq, item));
    return map;
  }, [commentary]);

  const shown = expanded ? balls.slice(0, 24) : balls.slice(0, limit);

  return (
    <Card>
      <CardHeader
        title="Ball-by-ball commentary"
        subtitle="Live timeline with verified AI notes"
        icon={MessageSquareText}
        action={
          balls.length > limit ? (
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
                key={ball.clientKey || `${ball.matchId}-${ball.seq}`}
                ball={ball}
                aiText={note?.text}
                aiSource={note?.source}
              />
            );
          })}
        </ol>
      )}
    </Card>
  );
}
