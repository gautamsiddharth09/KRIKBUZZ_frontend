import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import Button from '../src/components/common/Button.jsx';
import LastSixBalls from '../src/components/scoreboard/LastSixBalls.jsx';
import PredictionCard from '../src/components/predictions/PredictionCard.jsx';
import auth from '../src/store/slices/authSlice.js';
import match from '../src/store/slices/matchSlice.js';
import scoreboard from '../src/store/slices/scoreboardSlice.js';
import prediction from '../src/store/slices/predictionSlice.js';
import leaderboard from '../src/store/slices/leaderboardSlice.js';
import chat from '../src/store/slices/chatSlice.js';
import ai from '../src/store/slices/aiSlice.js';
import ui from '../src/store/slices/uiSlice.js';

function makeStore(preloaded = {}) {
  return configureStore({
    reducer: { auth, match, scoreboard, prediction, leaderboard, chat, ai, ui },
    preloadedState: preloaded,
  });
}

describe('reusable UI components', () => {
  it('renders an accessible loading button', () => {
    render(<Button loading>Saving</Button>);
    const button = screen.getByRole('button', { name: /saving/i });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
  });

  it('renders ball indicators with readable labels', () => {
    const balls = [
      { matchId: 'demo', seq: 1, runs: 0, totalRuns: 0, isLegal: true, isWicket: false, extraType: 'none' },
      { matchId: 'demo', seq: 2, runs: 4, totalRuns: 4, isLegal: true, isWicket: false, extraType: 'none' },
      { matchId: 'demo', seq: 3, runs: 0, totalRuns: 0, isLegal: true, isWicket: true, extraType: 'none' },
    ];
    render(<LastSixBalls balls={balls} />);
    expect(screen.getByRole('list')).toHaveAttribute('aria-label', 'Last six balls');
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });
});

describe('Redux-powered prediction UI', () => {
  it('asks guests to sign in rather than accepting a prediction', () => {
    const store = makeStore();
    render(
      <Provider store={store}>
        <MemoryRouter><PredictionCard matchId="demo" /></MemoryRouter>
      </Provider>,
    );
    expect(screen.getByText(/sign in to make your prediction/i)).toBeInTheDocument();
  });
});
