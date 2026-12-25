import { Link } from 'react-router-dom';
import { ArrowRight, Award, Calculator, ShieldCheck } from 'lucide-react';
import LeaderboardPanel from '../components/leaderboard/LeaderboardPanel.jsx';
import { Card, CardHeader } from '../components/common/Card.jsx';
import Button from '../components/common/Button.jsx';

export default function LeaderboardPage() {
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Prediction league</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-body sm:text-4xl">
            The <span className="text-gradient-lime">leaderboard.</span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Ranked by points, then correct calls, then total predictions. Updated whenever an over is scored.
          </p>
        </div>
        <Link to="/predictions"><Button size="sm">Predict an over <ArrowRight className="h-4 w-4" /></Button></Link>
      </div>

      <div className="mt-7 grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(280px,1fr)]">
        <LeaderboardPanel matchId="demo" />

        <div className="space-y-5">
          <Card>
            <CardHeader title="Ranking rules" subtitle="No hidden scoring" icon={Calculator} />
            <ul className="space-y-3 text-sm text-muted">
              <li className="flex gap-3"><Award className="mt-0.5 h-4 w-4 shrink-0 text-lime" />Exact bucket: <span className="font-semibold text-body">10 points</span></li>
              <li className="flex gap-3"><Award className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />Adjacent bucket: <span className="font-semibold text-body">3 points</span></li>
              <li className="flex gap-3"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-violetGlow" />One prediction per user, per over — enforced by the database.</li>
            </ul>
          </Card>

          <Card>
            <CardHeader title="Fair play" subtitle="Built into the backend" icon={ShieldCheck} />
            <p className="text-sm leading-relaxed text-muted">
              Predictions close when the first ball of an over is bowled. The over total is read from stored deliveries, so scores cannot be edited from the browser.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
