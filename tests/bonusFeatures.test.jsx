import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { buildCatchUpSummary } from '../src/offline/catchUp.js';
import CatchUpCard from '../src/components/offline/CatchUpCard.jsx';
import AiMessage, { splitCitations } from '../src/components/ai/AiMessage.jsx';
import ui from '../src/store/slices/uiSlice.js';
import ai from '../src/store/slices/aiSlice.js';
import auth from '../src/store/slices/authSlice.js';
import match from '../src/store/slices/matchSlice.js';
import scoreboard from '../src/store/slices/scoreboardSlice.js';
import prediction from '../src/store/slices/predictionSlice.js';
import leaderboard from '../src/store/slices/leaderboardSlice.js';
import chat from '../src/store/slices/chatSlice.js';

function makeStore(preloaded = {}) {
  return configureStore({
    reducer: { auth, match, scoreboard, prediction, leaderboard, chat, ai, ui },
    preloadedState: preloaded,
  });
}

describe('offline catch-up summary', () => {
  const missed = [
    { matchId: 'demo', seq: 11, over: 2, ball: 1, totalRuns: 6, isWicket: false, batsman: 'A. Sharma' },
    { matchId: 'demo', seq: 12, over: 2, ball: 2, totalRuns: 0, isWicket: true, wicketType: 'bowled', batsman: 'R. Iyer' },
    { matchId: 'demo', seq: 13, over: 2, ball: 3, totalRuns: 4, isWicket: false, batsman: 'H. Pandya' },
  ];

  it('dedupes HTTP + socket replay by seq and summarises runs, wickets and turning points', () => {
    const summary = buildCatchUpSummary([...missed, ...missed, { ...missed[0] }, { seq: 9, totalRuns: 99 }], 10);
    expect(summary).toMatchObject({
      sinceSeq: 10,
      lastSeq: 13,
      ballCount: 3,
      runs: 10,
      wickets: 1,
      boundaries: 2,
      sixes: 1,
    });
    expect(summary.turningPoints.map((point) => point.kind)).toEqual(['six', 'wicket']);
  });

  it('returns null when nothing was missed', () => {
    expect(buildCatchUpSummary([{ seq: 10, totalRuns: 1 }], 10)).toBeNull();
  });

  it('renders a dismissible Catch-Up Card with clickable turning points', () => {
    const onBallClick = vi.fn();
    const store = makeStore({
      ui: { ...ui(undefined, { type: '@@INIT' }), catchUp: buildCatchUpSummary(missed, 10) },
    });
    render(
      <Provider store={store}>
        <CatchUpCard onBallClick={onBallClick} />
      </Provider>,
    );
    expect(screen.getByText('Catch-up recap')).toBeInTheDocument();
    expect(screen.getByText('seq 10 → 13')).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Ball #12/ }));
    expect(store.getState().ui.highlightedBallSeq).toBe(12);
    expect(onBallClick).toHaveBeenCalledWith(12);

    fireEvent.click(screen.getByRole('button', { name: 'Dismiss catch-up recap' }));
    expect(store.getState().ui.catchUp).toBeNull();
  });
});

describe('voice/typed answer ball citations', () => {
  it('splits [Ball #seq] tokens into clickable chips that highlight the delivery', () => {
    expect(splitCitations('Two wickets fell. [Ball #12] [Ball #18]')).toEqual([
      { type: 'text', value: 'Two wickets fell. ' },
      { type: 'citation', seq: 12, value: '[Ball #12]' },
      { type: 'text', value: ' ' },
      { type: 'citation', seq: 18, value: '[Ball #18]' },
    ]);

    const onCitationClick = vi.fn();
    const store = makeStore();
    render(
      <Provider store={store}>
        <AiMessage
          message={{ role: 'assistant', text: 'Wicket! [Ball #12]', grounded: true }}
          onCitationClick={onCitationClick}
        />
      </Provider>,
    );
    const chip = screen.getByRole('button', { name: '[Ball #12]' });
    expect(chip).toHaveAttribute('data-ball-seq', '12');
    fireEvent.click(chip);
    expect(store.getState().ui.highlightedBallSeq).toBe(12);
    expect(onCitationClick).toHaveBeenCalledWith(12);
  });
});
