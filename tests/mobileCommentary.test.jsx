import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

vi.mock('../src/hooks/useMetroMode.js', () => ({ useMetroMode: vi.fn() }));
vi.mock('../src/services/matchService.js', () => ({
  matchService: {
    list: vi.fn(async () => []),
    get: vi.fn(async () => ({
      matchId: 'demo',
      status: 'live',
      teams: { a: { name: 'Mumbai Mavericks', short: 'MUM', color: '#B7F34A' }, b: { name: 'Delhi Dynamos', short: 'DEL', color: '#A78BFA' } },
      battingTeam: 'a',
      bowlingTeam: 'b',
      score: 12,
      wickets: 1,
      legalBalls: 6,
      runRate: 12,
      seq: 6,
      currentBatsmen: [],
      bowlers: [],
      currentBowler: null,
      partnership: null,
    })),
    balls: vi.fn(async () => [
      { matchId: 'demo', seq: 6, over: 1, ball: 6, runs: 4, extras: 0, extraType: 'none', totalRuns: 4, isLegal: true, isWicket: false, timestamp: '2026-01-01T00:00:00.000Z' },
      { matchId: 'demo', seq: 5, over: 1, ball: 5, runs: 1, extras: 0, extraType: 'none', totalRuns: 1, isLegal: true, isWicket: false, timestamp: '2026-01-01T00:00:00.000Z' },
    ]),
    commentary: vi.fn(async () => [
      { matchId: 'demo', seq: 6, text: 'Glorious cover drive for four!', status: 'ready' },
      { matchId: 'demo', seq: 5, text: 'Pushed into the gap for a single.', status: 'failed' },
    ]),
    simulate: vi.fn(),
  },
}));

// Keep heavy sibling panels out of this layout regression test.
vi.mock('../src/components/scoreboard/Scoreboard.jsx', () => ({ default: () => <div data-testid="scoreboard" /> }));
vi.mock('../src/components/predictions/PredictionCard.jsx', () => ({ default: () => <div data-testid="prediction" /> }));
vi.mock('../src/components/chat/ChatPanel.jsx', () => ({ default: () => <div data-testid="chat" /> }));
vi.mock('../src/components/leaderboard/LeaderboardPanel.jsx', () => ({ default: () => <div data-testid="leaderboard" /> }));
vi.mock('../src/components/ai/AiChatPanel.jsx', () => ({ default: () => <div data-testid="ai" /> }));

import MatchCentrePage from '../src/pages/MatchCentrePage.jsx';
import ai from '../src/store/slices/aiSlice.js';
import { commentaryReceived, commentaryHydrated } from '../src/store/slices/aiSlice.js';
import auth from '../src/store/slices/authSlice.js';
import match from '../src/store/slices/matchSlice.js';
import scoreboard from '../src/store/slices/scoreboardSlice.js';
import prediction from '../src/store/slices/predictionSlice.js';
import leaderboard from '../src/store/slices/leaderboardSlice.js';
import chat from '../src/store/slices/chatSlice.js';
import ui from '../src/store/slices/uiSlice.js';

function makeStore() {
  return configureStore({ reducer: { auth, match, scoreboard, prediction, leaderboard, chat, ai, ui } });
}

function renderPage() {
  const store = makeStore();
  return {
    store,
    ...render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/match/demo']}>
          <Routes><Route path="/match/:id" element={<MatchCentrePage />} /></Routes>
        </MemoryRouter>
      </Provider>,
    ),
  };
}

/** Assert no ancestor between the commentary card and the layout grid hides it on mobile. */
function assertVisibleOnMobile(getByText) {
  let node = getByText('Ball-by-ball commentary').closest('.surface');
  while (node && !node.className?.includes('lg:grid-cols')) {
    expect(node.className).not.toMatch(/(^|\s)hidden(\s|$)/);
    expect(node.className).not.toMatch(/hidden\s+lg:block/);
    node = node.parentElement;
  }
}

describe('mobile commentary parity', () => {
  beforeEach(() => vi.clearAllMocks());

  it('shows AI commentary on the default overview tab and on the commentary tab', async () => {
    renderPage();

    // Initial hydrate must complete and render the AI note, not "generating…".
    expect(await screen.findByText('Glorious cover drive for four!')).toBeInTheDocument();
    assertVisibleOnMobile(screen.getByText);
    expect(screen.queryByText('AI commentary generating…')).not.toBeInTheDocument();

    // Switch to the dedicated mobile Commentary tab: previously the nested
    // `hidden lg:block` wrappers kept the entire column hidden on mobile.
    fireEvent.click(screen.getByRole('tab', { name: 'Commentary' }));
    expect(screen.getByText('Glorious cover drive for four!')).toBeInTheDocument();
    assertVisibleOnMobile(screen.getByText);

    // Switching away to another tab must not leave commentary visible on mobile.
    fireEvent.click(screen.getByRole('tab', { name: 'Predict' }));
    const card = screen.getByText('Ball-by-ball commentary').closest('.surface');
    expect(card.parentElement.className).toMatch(/hidden\s+lg:block/);
  });
});

describe('commentary state hygiene', () => {
  it('dedupes live/replayed commentary by (matchId, seq) and preserves source', () => {
    const store = makeStore();
    store.dispatch(commentaryReceived({ matchId: 'demo', seq: 7, text: 'Live note', source: 'gemini' }));
    store.dispatch(commentaryReceived({ matchId: 'demo', seq: 7, text: 'Duplicate replay', source: 'gemini' }));
    // Different match with the same seq must never overwrite demo's note.
    store.dispatch(commentaryReceived({ matchId: 'other', seq: 7, text: 'Other match', source: 'gemini' }));
    const notes = store.getState().ai.commentary;
    expect(notes).toHaveLength(1);
    expect(notes[0].text).toBe('Live note');
    expect(notes[0].source).toBe('gemini');
  });

  it('maps hydrate source even when backend returns status instead', () => {
    const store = makeStore();
    store.dispatch(commentaryHydrated({
      matchId: 'demo',
      items: [{ seq: 3, text: 'Fallback line', status: 'failed' }],
    }));
    expect(store.getState().ai.commentary[0]).toMatchObject({
      matchId: 'demo',
      source: 'deterministic-fallback',
    });
  });
});
