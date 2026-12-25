import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, LockKeyhole, Sparkles } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks.js';
import { makeSelectScoreboard, selectAuth } from '../../store/selectors.js';
import { fetchMyPredictions, submitPrediction } from '../../store/slices/predictionSlice.js';
import { fetchLeaderboard } from '../../store/slices/leaderboardSlice.js';
import { toastAdded } from '../../store/slices/uiSlice.js';
import { Card, CardHeader } from '../common/Card.jsx';
import Button from '../common/Button.jsx';
import OverCountdown from './OverCountdown.jsx';
import PredictionBuckets from './PredictionBuckets.jsx';
import PredictionResult from './PredictionResult.jsx';
import { cn } from '../../utils/format.js';

export default function PredictionCard({ matchId = 'demo', className }) {
  const dispatch = useAppDispatch();
  const auth = useAppSelector(selectAuth);
  const selectBoard = useMemo(() => makeSelectScoreboard(matchId), [matchId]);
  const board = useAppSelector(selectBoard);
  const predictionState = useAppSelector((state) => state.prediction);

  const legalBalls = board.legalBalls;
  const innings = board.innings || 1;
  const currentOver = Math.floor(legalBalls / 6) + 1;
  const openOver = legalBalls % 6 === 0 ? currentOver : currentOver + 1;
  const submitted = predictionState.myPredictions.find(
    (item) => item.matchId === matchId && item.innings === innings && item.over === openOver,
  );
  const locked = Boolean(submitted) || predictionState.submission.status === 'loading';
  const [bucket, setBucket] = useState('6-10');

  useEffect(() => {
    if (auth.user) dispatch(fetchMyPredictions(matchId));
    dispatch(fetchLeaderboard(matchId));
  }, [auth.user, dispatch, matchId]);

  useEffect(() => {
    if (submitted?.bucket) setBucket(submitted.bucket);
  }, [submitted?.bucket]);

  const handleSubmit = async () => {
    const result = await dispatch(submitPrediction({ matchId, innings, over: openOver, bucket }));
    if (submitPrediction.fulfilled.match(result)) {
      dispatch(toastAdded({ type: 'success', message: `Prediction locked in: ${bucket} runs` }));
      dispatch(fetchLeaderboard(matchId));
    } else {
      dispatch(toastAdded({ type: 'error', message: result.payload || 'Could not save prediction' }));
    }
  };

  const latestScored = predictionState.myPredictions.find((item) => item.status === 'scored');

  return (
    <Card className={cn('relative overflow-hidden', className)}>
      <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violetGlow/60 to-transparent" />
      <CardHeader
        title="Predict the next over"
        subtitle="Bucket the runs. Earn points. Climb the board."
        icon={Award}
        action={
          <span className="hidden rounded-full border border-violetGlow/25 bg-violetGlow/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-violetGlow-soft sm:inline">
            +10 exact · +3 adjacent
          </span>
        }
      />

      <OverCountdown ballsIntoOver={legalBalls % 6} openOver={openOver} locked={locked} />

      <div className="mt-4">
        <PredictionBuckets
          value={bucket}
          onChange={setBucket}
          disabled={locked || !auth.user}
        />
      </div>

      <div className="mt-4">
        {!auth.user ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-5 text-center">
            <LockKeyhole className="h-5 w-5 text-muted" aria-hidden="true" />
            <p className="text-sm text-muted">Sign in to make your prediction and earn points.</p>
            <Link to="/login" className="text-sm font-semibold text-lime hover:underline">Sign in to predict →</Link>
          </div>
        ) : submitted ? (
          <div className="flex items-center justify-between rounded-xl border border-lime/25 bg-lime/[0.07] px-4 py-3">
            <div>
              <p className="eyebrow text-lime">Submitted</p>
              <p className="mt-1 text-sm font-semibold text-body">
                Over {submitted.over}: <span className="font-mono">{submitted.bucket}</span> runs
              </p>
            </div>
            <LockKeyhole className="h-4 w-4 text-lime" aria-hidden="true" />
          </div>
        ) : (
          <Button
            className="w-full"
            loading={predictionState.submission.status === 'loading'}
            onClick={handleSubmit}
            disabled={locked}
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Lock prediction for over {openOver}
          </Button>
        )}
        {predictionState.submission.status === 'failed' && !submitted && (
          <p role="alert" className="mt-2 text-xs text-danger">{predictionState.submission.error}</p>
        )}
      </div>

      {latestScored && (
        <div className="mt-4">
          <PredictionResult prediction={latestScored} />
        </div>
      )}

      <p className="mt-4 text-[10px] leading-relaxed text-muted">
        One prediction per over. Lock closes when the over begins. Points are calculated from the stored over total.
      </p>
    </Card>
  );
}
