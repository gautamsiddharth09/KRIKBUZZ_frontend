import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BarChart3, LogOut, Mail, ShieldCheck, Trophy, UserRound } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks.js';
import { logout } from '../store/slices/authSlice.js';
import { fetchMyPredictions } from '../store/slices/predictionSlice.js';
import { fetchLeaderboard } from '../store/slices/leaderboardSlice.js';
import { selectAuth, selectMyRank } from '../store/selectors.js';
import Avatar from '../components/common/Avatar.jsx';
import Badge from '../components/common/Badge.jsx';
import Button from '../components/common/Button.jsx';
import { Card, CardHeader } from '../components/common/Card.jsx';

export default function ProfilePage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const auth = useAppSelector(selectAuth);
  const predictions = useAppSelector((state) => state.prediction.myPredictions);
  const myRank = useAppSelector(selectMyRank);
  const user = auth.user;

  useEffect(() => {
    dispatch(fetchMyPredictions('demo'));
    dispatch(fetchLeaderboard('demo'));
  }, [dispatch]);

  const signOut = () => {
    dispatch(logout());
    navigate('/');
  };

  if (!user) return null;

  return (
    <div>
      <p className="eyebrow">My account</p>
      <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-body sm:text-4xl">Your profile</h1>

      <div className="mt-7 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(280px,1fr)]">
        <Card>
          <div className="flex items-center gap-4">
            <Avatar name={user.name} seed={user.avatar || user.name} size="xl" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate font-display text-2xl font-bold text-body">{user.name}</h2>
                <Badge tone={user.role === 'admin' ? 'violet' : 'lime'}>{user.role}</Badge>
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{user.email}</span>
              </p>
              <p className="mt-1 text-[11px] text-muted">
                Member since {new Date(user.createdAt || Date.now()).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-2">
            {[
              { icon: BarChart3, label: 'Predictions', value: predictions.length, tone: 'text-lime' },
              { icon: Trophy, label: 'Points', value: myRank?.points ?? 0, tone: 'text-warning' },
              { icon: ShieldCheck, label: 'Rank', value: myRank ? `#${myRank.rank}` : '—', tone: 'text-violetGlow-soft' },
            ].map(({ icon: Icon, label, value, tone }) => (
              <div key={label} className="rounded-xl border border-white/[0.05] bg-white/[0.02] p-2.5 sm:p-3">
                <Icon className={`h-4 w-4 ${tone}`} aria-hidden="true" />
                <p className="mt-2 font-mono text-xl font-bold text-body">{value}</p>
                <p className="text-[9px] uppercase tracking-normal text-muted sm:text-[10px] sm:tracking-wider">{label}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-2 border-t border-white/[0.06] pt-5">
            <Link to="/predictions"><Button size="sm">Make predictions</Button></Link>
            <Link to="/leaderboard"><Button size="sm" variant="secondary">View leaderboard</Button></Link>
            <Button size="sm" variant="danger" onClick={signOut} className="ml-auto">
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Log out
            </Button>
          </div>
        </Card>

        <Card>
          <CardHeader title="Account details" subtitle="Session and role information" icon={UserRound} />
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="shrink-0 text-muted">User ID</dt>
              <dd className="min-w-0 truncate font-mono text-xs text-body">{user.id}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Role</dt>
              <dd className="font-semibold capitalize text-body">{user.role}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Session</dt>
              <dd className="font-semibold text-success">Active</dd>
            </div>
          </dl>
          {user.role === 'admin' && (
            <p className="mt-5 rounded-xl border border-violetGlow/25 bg-violetGlow/[0.07] p-3 text-xs leading-relaxed text-muted">
              Admin controls are available in the match centre. Role checks are enforced on the backend, never from this UI.
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}
