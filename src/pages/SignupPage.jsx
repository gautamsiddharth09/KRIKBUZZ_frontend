import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, LockKeyhole, Mail, UserRound } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks.js';
import { clearError, signup } from '../store/slices/authSlice.js';
import Input from '../components/common/Input.jsx';
import Button from '../components/common/Button.jsx';
import { Card } from '../components/common/Card.jsx';
import Logo from '../components/common/Logo.jsx';

export default function SignupPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { status, error, user } = useAppSelector((state) => state.auth);
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [touched, setTouched] = useState(false);

  // Role is always assigned by the backend (fan); it is never taken from this form.
  const errors = {
    name: form.name.trim().length < 2 ? 'Enter at least 2 characters' : null,
    email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) ? 'Enter a valid email address' : null,
    password: form.password.length < 8 ? 'Use at least 8 characters' : null,
    confirm: form.confirm !== form.password ? 'Passwords do not match' : null,
  };

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  useEffect(() => {
    if (user) navigate('/profile', { replace: true });
  }, [user, navigate]);

  const submit = async (event) => {
    event.preventDefault();
    setTouched(true);
    if (Object.values(errors).some(Boolean)) return;
    await dispatch(signup({ name: form.name.trim(), email: form.email.trim(), password: form.password }));
  };

  return (
    <div className="mx-auto max-w-md py-6 sm:py-12">
      <div className="mb-7 flex flex-col items-center text-center">
        <Logo />
        <p className="mt-5 font-display text-3xl font-extrabold tracking-tight text-body">Join the buzz.</p>
        <p className="mt-2 text-sm text-muted">Every ball is better when you are in the game.</p>
      </div>

      <Card className="p-6 sm:p-8">
        <form onSubmit={submit} noValidate className="space-y-4">
          <Input
            label="Full name"
            autoComplete="name"
            placeholder="Your name"
            icon={UserRound}
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            error={touched ? errors.name : null}
            required
          />
          <Input
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            icon={Mail}
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            error={touched ? errors.email : null}
            required
          />
          <Input
            label="Password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            icon={LockKeyhole}
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
            error={touched ? errors.password : null}
            hint="Use a mix of letters, numbers and symbols."
            required
          />
          <Input
            label="Confirm password"
            type="password"
            autoComplete="new-password"
            placeholder="Repeat your password"
            icon={LockKeyhole}
            value={form.confirm}
            onChange={(event) => setForm({ ...form, confirm: event.target.value })}
            error={touched ? errors.confirm : null}
            required
          />

          {error && <p role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">{error}</p>}

          <Button type="submit" className="w-full !mt-5" size="lg" loading={status === 'loading'}>
            Create my account <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          Already a fan? <Link to="/login" className="font-semibold text-lime hover:underline">Sign in</Link>
        </p>
      </Card>
    </div>
  );
}
