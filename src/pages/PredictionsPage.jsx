import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, CircleSlash, MinusCircle, Target } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks.js';
import { fetchMyPredictions } from '../store/slices/predictionSlice.js';
import { selectAuth } from '../store/selectors.js';
import PredictionCard from '../components/predictions/PredictionCard.jsx';
import PredictionResult from '../components/predictions/PredictionResult.jsx';
import LeaderboardPanel from '../components/leaderboard/LeaderboardPanel.jsx';
import { Card, CardHeader } from '../components/common/Card.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Button from '../components/common/Button.jsx';

export default function PredictionsPage() {
  const dispatch = useAppDispatch();
  const auth = useAppSelector(selectAuth);
  const predictions = useAppSelector((state) => state.prediction.myPredictions);

  useEffect(() => {
    if (auth.user) dispatch(fetchMyPredictions('demo'));
  }, [dispatch, auth.user]);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Prediction league</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-body sm:text-4xl">
            Read the over. <span className="text-gradient-lime">Own the moment.</span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Predict how many runs will come off the next over. One entry per over, locked as soon as the over begins.
          </p>
        </div>
        <Link to="/match/demo"><Button variant="secondary" size="sm">Open match centre <ArrowRight className="h-4 w-4" /></Button></Link>
      </div>

      <div className="mt-7 grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(300px,1fr)]">
        <div className="space-y-5">
          <PredictionCard matchId="demo" />

          <Card>
            <CardHeader title="How scoring works" subtitle="Deterministic, transparent, calculated by the backend" icon={Target} />
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { icon: CheckCircle2, title: 'Exact bucket', detail: '10 points', tone: 'text-lime' },
                { icon: MinusCircle, title: 'Adjacent bucket', detail: '3 points', tone: 'text-sky-300' },
                { icon: CircleSlash, title: 'Wrong bucket', detail: '0 points', tone: 'text-muted' },
              ].map(({ icon: Icon, title, detail, tone }) => (
                <div key={title} className="rounded-xl border border-white/[0.05] bg-white/[0.02] p-3">
                  <Icon className={`h-4 w-4 ${tone}`} aria-hidden="true" />
                  <p className="mt-2 text-xs font-semibold text-body">{title}</p>
                  <p className="mt-1 font-mono text-sm text-lime">{detail}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <LeaderboardPanel matchId="demo" compact />
          <Card>
            <CardHeader title="Your recent calls" subtitle="Scored once the over is complete" icon={Target} />
            {predictions.length ? (
              <div className="space-y-2">
                {predictions.slice(0, 6).map((item) => (
                  <PredictionResult key={String(item._id)} prediction={item} compact />
                ))}
              </div>
            ) : (
              <EmptyState title="No predictions yet" description="Submit your first bucket above to get on the board." />
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
