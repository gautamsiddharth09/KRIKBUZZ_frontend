import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, LockKeyhole, Mail } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks.js';
import { clearError, login } from '../store/slices/authSlice.js';
import Input from '../components/common/Input.jsx';
import Button from '../components/common/Button.jsx';
import { Card } from '../components/common/Card.jsx';
import Logo from '../components/common/Logo.jsx';

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { status, error, user } = useAppSelector((state) => state.auth);
  const [form, setForm] = useState({ email: '', password: '' });
  const [touched, setTouched] = useState(false);

  const invalidEmail = touched && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email);
  const invalidPassword = touched && form.password.length < 1;

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  useEffect(() => {
    if (user) navigate(location.state?.from || '/profile', { replace: true });
  }, [user, navigate, location.state]);

  const submit = async (event) => {
    event.preventDefault();
    setTouched(true);
    if (invalidEmail || invalidPassword) return;
    await dispatch(login(form));
  };

  return (
    <div className="mx-auto max-w-md py-6 sm:py-12">
      <div className="mb-7 flex flex-col items-center text-center">
        <Logo />
        <p className="mt-5 font-display text-3xl font-extrabold tracking-tight text-body">Welcome back.</p>
        <p className="mt-2 text-sm text-muted">Sign in to predict, chat and climb the leaderboard.</p>
      </div>

      <Card className="p-6 sm:p-8">
        <form onSubmit={submit} noValidate className="space-y-5">
          <Input
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            icon={Mail}
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            error={invalidEmail ? 'Enter a valid email address' : null}
            required
          />
          <Input
            label="Password"
            type="password"
            autoComplete="current-password"
            placeholder="At least 8 characters"
            icon={LockKeyhole}
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
            error={invalidPassword ? 'Enter your password' : null}
            required
          />

          {error && <p role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">{error}</p>}

          <Button type="submit" className="w-full" size="lg" loading={status === 'loading'}>
            Sign in <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          New here? <Link to="/signup" className="font-semibold text-lime hover:underline">Create an account</Link>
        </p>
      </Card>
    </div>
  );
}
