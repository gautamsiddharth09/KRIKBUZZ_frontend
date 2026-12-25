import { lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store/store.js';
import { useAppDispatch, useAppSelector } from './store/hooks.js';
import { fetchMe } from './store/slices/authSlice.js';
import { SocketProvider } from './contexts/SocketContext.jsx';
import AppLayout from './components/layout/AppLayout.jsx';
import { ProtectedRoute } from './components/layout/ProtectedRoute.jsx';

// Route-level splitting keeps charts, motion and match-only panels out of the
// initial bundle. The shell and live connection start immediately.
const HomePage = lazy(() => import('./pages/HomePage.jsx'));
const LiveMatchesPage = lazy(() => import('./pages/LiveMatchesPage.jsx'));
const MatchCentrePage = lazy(() => import('./pages/MatchCentrePage.jsx'));
const PredictionsPage = lazy(() => import('./pages/PredictionsPage.jsx'));
const LeaderboardPage = lazy(() => import('./pages/LeaderboardPage.jsx'));
const AiAssistantPage = lazy(() => import('./pages/AiAssistantPage.jsx'));
const ProfilePage = lazy(() => import('./pages/ProfilePage.jsx'));
const LoginPage = lazy(() => import('./pages/LoginPage.jsx'));
const SignupPage = lazy(() => import('./pages/SignupPage.jsx'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'));

function AppRoutes() {
  const dispatch = useAppDispatch();
  const token = useAppSelector((state) => state.auth.token);

  // Restore the session from a persisted token exactly once on boot.
  useEffect(() => {
    if (token) dispatch(fetchMe());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="live" element={<LiveMatchesPage />} />
        <Route path="match/:id" element={<MatchCentrePage />} />
        <Route path="predictions" element={<PredictionsPage />} />
        <Route path="leaderboard" element={<LeaderboardPage />} />
        <Route path="assistant" element={<AiAssistantPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="signup" element={<SignupPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="profile" element={<ProfilePage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <SocketProvider>
          <AppRoutes />
        </SocketProvider>
      </BrowserRouter>
    </Provider>
  );
}
