# KRIKBUZZ LIVE - Frontend

Production-ready React UI for the KRIKBUZZ LIVE cricket experience. This is an independent Vite application: all data comes from the separate [backend](../backend/README.md) over HTTP plus Socket.IO, and Redux Toolkit is the single source of truth for application state.

## Overview and key features

- **Realtime match centre**: ball-by-ball scores, authoritative score snapshots, batting/bowling figures, partnership, run-rate chart and last-six-balls strip.
- **Race-safe replay and deduplication**: `subscribe` sends `{ matchId, since }` using the last processed sequence number; `scoreboardSlice.ballReceived` ignores any `seq <= lastSeq`, so HTTP hydrate, replay and live socket frames cannot double-count a delivery.
- **AI ball commentary**: one line per delivery, deduplicated by `(matchId, seq)`, rendered with a source label (`gemini` or `deterministic-fallback`) in the commentary timeline.
- **Ask The Match**: typed or voice questions with grounded answers, clickable `[Ball #<seq>]` citation chips, optional spoken answers (`speechSynthesis`), and suggested questions.
- **Per-over predictions and leaderboard**: bucket prediction (`0-5`, `6-10`, `11+`), server-enforced over lock, scoring rules (+10 exact, +3 adjacent, 0 otherwise), podium, ranked table and personal rank card.
- **Moderated fan chat**: 280-character input, client-side sanitization plus backend validation/AI moderation, message dedupe by `id`, and live presence count.
- **Metro / Tunnel Mode (PWA)**: service worker (`public/sw.js`), IndexedDB snapshot cache (`src/offline/matchCache.js`), offline/online and socket disconnect catch-up via `GET /api/matches/:id/balls?since=<seq>`, and a dismissible Catch-Up Card highlighting missed sixes and wickets.
- **Wicket Web Push with in-app fallback**: opt-in `PushManager` subscription registered through `/api/push/*`; when denied or unsupported, wicket toasts are shown in-app deduped by `(matchId, seq)`.
- **Admin simulator controls**: `start`, `tick`, `stop` buttons shown only when the signed-in JWT has `role: "admin"`; the backend independently enforces the role.
- **Responsive design**: mobile tab strip in Match Centre, bottom navigation, reduced-motion support, Tailwind design tokens (`ink`, `lime`, `violetGlow`).

## Technology stack

| Layer | Technology |
| --- | --- |
| UI | React 18.3.1, React Router DOM 6.28.1 |
| Build | Vite 6.0.5, `@vitejs/plugin-react` 4.3.4, PostCSS 8.4.49, Autoprefixer 10.4.20 |
| Styling | Tailwind CSS 3.4.17 |
| State | Redux Toolkit 2.5.0, React-Redux 9.2.0 |
| HTTP | Axios 1.7.9 |
| Realtime | socket.io-client 4.8.1 |
| Charts / motion / icons | Recharts 2.15.0, Framer Motion 11.15.0, lucide-react 0.468.0 |
| Testing | Vitest 2.1.8, Testing Library (React 16.1.0, jest-dom 6.6.3), jsdom 25.0.1 |

`package.json` declares `engines.node >= 20` and `"type": "module"`. A Rollup WASM alias (`rollup: npm:@rollup/wasm-node@4.71.1`) is in `devDependencies` because the native Rollup binary is blocked by this environment's application-control policy; it does not affect runtime code.

## Prerequisites

- **Node.js >= 20** and npm
- A running **backend** on `http://localhost:5000` with MongoDB and Redis for live data (see [backend README](../backend/README.md))
- Modern browser supporting WebSocket (optional: Notification, PushManager, Service Worker, SpeechRecognition for PWA/voice features)

## Installation and setup

```bash
cd frontend
npm ci
# Optional: copy .env.example to .env only if you need to override defaults
npm run dev                # http://localhost:5173
```

The backend defaults to `http://localhost:5000`, and no frontend secrets are required.

## Project folder structure

```text
frontend/
├── .env.example                 # Public VITE_* template (safe to commit)
├── index.html                   # App shell, fonts, manifest and icon links
├── package.json                 # Scripts and dependencies
├── postcss.config.js
├── tailwind.config.js           # Palette, typography, animations, shadows
├── vite.config.js               # Dev server, manualChunks, Vitest config
├── public/
│   ├── manifest.webmanifest     # PWA manifest
│   ├── sw.js                    # Service worker: offline shell, API cache, Web Push
│   └── icons/icon.svg
├── src/
│   ├── main.jsx                 # Root render + /sw.js registration on load
│   ├── App.jsx                  # Provider -> BrowserRouter -> SocketProvider -> routes
│   ├── assets/                  # Hero image and SVG
│   ├── styles/index.css         # Visual effects (stadium grid, shimmer, scrollbars)
│   ├── services/                # Axios instance + per-domain services
│   │   ├── api.js               # baseURL, Bearer interceptor, error normalisation
│   │   ├── authService.js       # Token storage under localStorage key krikbuzz:token
│   │   ├── matchService.js
│   │   ├── predictionService.js
│   │   ├── chatService.js
│   │   ├── aiService.js
│   │   ├── pushService.js
│   │   └── speechService.js
│   ├── store/
│   │   ├── store.js             # configureStore with all 8 slices
│   │   ├── hooks.js             # useAppDispatch / useAppSelector
│   │   ├── selectors.js         # Memoised cross-slice selectors
│   │   └── slices/              # auth, match, scoreboard, prediction,
│   │                            # leaderboard, chat, ai, ui
│   ├── contexts/SocketContext.jsx  # Socket lifecycle only; dispatches into Redux
│   ├── hooks/useMetroMode.js    # IndexedDB snapshots + reconnect catch-up
│   ├── offline/                 # matchCache.js, catchUp.js
│   ├── utils/                   # constants.js, format.js
│   ├── components/
│   │   ├── common/              # Avatar, Badge, Button, Card, EmptyState, ErrorState,
│   │   │                        # Input, Logo, Skeleton, ToastHost
│   │   ├── layout/              # AppLayout, Navbar, BottomNav, Footer, ProtectedRoute
│   │   ├── match/               # MatchCard, MatchStatus, LiveIndicator, TeamBadge
│   │   ├── scoreboard/          # Scoreboard, ScoreStat, BattingPanel, BowlingPanel,
│   │   │                        # LastSixBalls, PartnershipBar, RunRateChart
│   │   ├── commentary/          # CommentaryTimeline, CommentaryItem, AiCommentaryLabel
│   │   ├── predictions/         # PredictionCard, PredictionBuckets, OverCountdown,
│   │   │                        # PredictionResult
│   │   ├── leaderboard/         # LeaderboardPanel, LeaderboardTable, MyRankCard, Podium
│   │   ├── chat/                # ChatPanel, ChatMessage, ChatInput
│   │   ├── ai/                  # AiChatPanel, AiMessage, SuggestedQuestions,
│   │   │                        # AiInsightCard, AiTypingIndicator
│   │   └── offline/             # CatchUpCard, MetroStatusBar
│   └── pages/                   # Home, LiveMatches, MatchCentre, Predictions,
│                                # Leaderboard, AiAssistant, Profile, Login, Signup,
│                                # NotFound
└── tests/                       # Vitest + Testing Library specs
```

## Environment variables

Only `VITE_*` variables are bundled into client code. Defaults in `src/services/api.js` and `src/contexts/SocketContext.jsx` are `http://localhost:5000`.

| Variable | Default | Used in | Purpose |
| --- | --- | --- | --- |
| `VITE_API_URL` | `http://localhost:5000` | `src/services/api.js` | Axios `baseURL`; trailing slash is stripped |
| `VITE_WS_URL` | `http://localhost:5000` | `src/contexts/SocketContext.jsx` | Socket.IO URL (`path: '/socket.io'`); native `/ws` consumers use the same host with `ws://` |

### `.env.example`

```dotenv
# Base URL of the KRIKBUZZ LIVE backend HTTP API. No trailing slash.
# Default when unset: http://localhost:5000
VITE_API_URL=http://localhost:5000

# Socket.IO server URL used by src/contexts/SocketContext.jsx.
# Native /ws consumers derive the ws:// URL from this same host.
# Default when unset: http://localhost:5000
VITE_WS_URL=http://localhost:5000
```

`.env` and `.env.*` (except `!.env.example`) are listed in `frontend/.gitignore`. Never commit `.env` or put secrets in `VITE_*` values: Vite embeds them verbatim into the production bundle.

## Local development instructions

1. Start MongoDB and Redis, then run the backend (`cd backend && npm run dev`). It seeds the always-live `demo` match and auto-starts the simulator.
2. In a second terminal:
   ```bash
   cd frontend
   npm ci
   npm run dev
   ```
3. Open `http://localhost:5173`. Vite HMR is enabled and `server.host` is `true`.
4. If the browser origin changes, add it to the backend `CLIENT_URL` comma-separated list and restart the backend.

## Available scripts

| Command | Description |
| --- | --- |
| `npm ci` | Clean install from `package-lock.json` |
| `npm run dev` | Vite dev server with HMR on port 5173 |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | `vitest run` (jsdom + Testing Library) |
| `npm run test:watch` | Vitest watch mode |

## API integration overview

`src/services/api.js` creates one Axios instance with `timeout: 12000`, `Content-Type: application/json`, a request interceptor reading the current token from `authService.getToken()`, and a response interceptor that normalizes backend failures into `Error` objects carrying `status`, `code`, and `details` from `{ success: false, error: { code, message, details? } }`.

All frontend HTTP calls and their exact backend routes:

| Frontend service method | Method and path | Auth |
| --- | --- | --- |
| `authService.signup(payload)` | `POST /api/auth/signup` | Public |
| `authService.login(payload)` | `POST /api/auth/login` | Public |
| `authService.me()` | `GET /api/auth/me` | Bearer JWT |
| `matchService.list()` | `GET /api/matches` | Public |
| `matchService.get(id)` | `GET /api/matches/:id` | Public |
| `matchService.balls(id, since, limit)` | `GET /api/matches/:id/balls?since=<seq>&limit=<n>` | Public |
| `matchService.commentary(id)` | `GET /api/matches/:id/commentary` | Public |
| `matchService.simulate(id, action)` | `POST /api/matches/:id/simulate` | Admin JWT |
| `predictionService.submit(matchId, payload)` | `POST /api/matches/:id/predictions` | Bearer JWT |
| `predictionService.mine(matchId)` | `GET /api/matches/:id/predictions/me` | Bearer JWT |
| `predictionService.leaderboard(matchId)` | `GET /api/matches/:id/leaderboard` | Optional JWT |
| `chatService.recent(matchId)` | `GET /api/matches/:id/chat` | Public |
| `chatService.send(matchId, text)` | `POST /api/matches/:id/chat` | Bearer JWT |
| `aiService.ask(matchId, question)` | `POST /api/matches/:id/ask` | Public |
| `pushService.enable()` | `GET /api/push/vapid-public-key`, `POST /api/push/subscribe` | Public |
| `pushService.disable()` | `DELETE /api/push/subscribe` (body `{ endpoint }`) | Public |

Socket.IO (`VITE_WS_URL`, `path: '/socket.io'`): the client emits only `subscribe` with `{ matchId: selectedMatchId, since: lastProcessedSeq }` on connect, reconnect and match change. It listens for `subscribed`, `ball`, `score`, `commentary`, `chat`, `leaderboard`, `presence`, `prediction:locked`, `error`, plus connection lifecycle events, and dispatches every payload into Redux. Chat sending and prediction submission go over HTTP, not socket events.

The backend also exposes a documented native WebSocket contract at `/ws?matchId=demo&since=<seq>` for external consumers; this frontend uses Socket.IO instead.

## Authentication and authorization

- `POST /api/auth/signup` and `POST /api/auth/login` return `{ token, user }`; `authService` stores `token` in `localStorage` under `krikbuzz:token`.
- On boot, `AppRoutes` dispatches `fetchMe()` once when a token exists. A rejected `fetchMe` clears the token and treats the visitor as a guest.
- `ProtectedRoute` (used for `/profile`) waits for session hydration before redirecting guests to `/login`. `PredictionCard` hides prediction controls for guests and shows a sign-in link. `MatchCentrePage` shows `start`/`tick`/`stop` simulator buttons only for `selectIsAdmin`.
- UI role checks are cosmetic only: backend `protect` and `authorize('admin')` enforce protected and admin routes independently.

## Test login credentials

**No fixed test account or password is seeded in either repository.** Do not assume a default login exists.

The only verifiable credentials are generated dynamically by the backend integration tests (`backend/tests/integration/api.test.js`, `backend/tests/integration/socketio.test.js`):

- Signup via `POST /api/auth/signup` with a unique generated email ending in `@example.test`, name such as `Integration Fan` / `Integration Admin`, and password `password123`.
- `adminToken` is obtained by updating that generated user's `role` to `admin` directly in MongoDB, then calling `POST /api/auth/login` again with the same generated email and `password123` so the new role is embedded in the JWT.

For local manual testing, create your own account through `/signup` (name 2-60 chars, valid email, password 8-128 chars), then promote it in MongoDB only if you need `POST /api/matches/:id/simulate` or `GET /api/push/stats`.

## Feature status

### Completed

- Realtime live scoreboard with sequence-based dedupe, HTTP hydration and `since` replay
- Home, Live Matches, Match Centre, Predictions, Leaderboard, AI Assistant, Profile, Login, Signup and Not Found pages
- Per-over predictions, scoring display and leaderboard podium/table
- Fan chat with client sanitization and server moderation feedback
- Ask The Match with deterministic + Gemini grounded answers, `[Ball #<seq>]` citation chips and voice input/output
- Ball-scoped AI commentary display (`gemini` / `deterministic-fallback`)
- PWA service worker, IndexedDB snapshots, Metro/Tunnel catch-up card, wicket Web Push and in-app fallback
- Admin simulator controls gated by JWT role
- Responsive mobile/desktop layouts and Tailwind design system
- 14 automated frontend tests across 4 files (verified with `npm test`)

### In Progress

- None declared in the codebase.

### Planned

- None with implementation artifacts in the codebase. Improvements listed under **Future improvements** are proposals, not committed work.

## AI usage log

Only runtime AI integration implemented in the codebase is documented here. No AI coding-assistant usage is recorded in repository files.

| Aspect | Actual implementation |
| --- | --- |
| Provider / tool | Google Gemini REST `generateContent` endpoint, called **only by the backend** (`backend/src/ai/gemini.js`); the frontend never calls Gemini directly |
| Model | Configured by backend `GEMINI_MODEL`, default `gemini-3.5-flash-lite` |
| Frontend use cases | `POST /api/matches/:id/ask` (`aiService.ask`) renders grounded answers and `[Ball #<seq>]` citations; `GET /api/matches/:id/commentary` (`matchService.commentary`) and the `commentary` socket event render one-line AI/fallback notes; `POST /api/matches/:id/chat` surfaces server moderation rejections |
| Prompts | Defined server-side in `backend/src/ai/commentary.js`, `backend/src/ai/ask.js`, `backend/src/ai/moderation.js` - ball-scoped commentary prompt, facts-and-ball-evidence Ask prompt, strict JSON moderation prompt |
| Safeguards | Backend rate limiting, circuit breaker, cache and deterministic fallback; frontend strips `[Ball #<seq>]` tokens before TTS and renders only verified citation chips |

## Testing instructions

```bash
npm test           # 14 Vitest + Testing Library tests in 4 files (all passing)
npm run test:watch
npm run build      # verifies the production bundle compiles
```

Verified test coverage (`frontend/tests/`):

- `scoreboard.test.js`: duplicate/stale ball rejection, authoritative score snapshot, hydrate/live dedupe, descending `recentBalls`.
- `components.test.jsx`: accessible `Button` loading state, `LastSixBalls` labels, guest prediction gate in `PredictionCard`.
- `bonusFeatures.test.jsx`: `buildCatchUpSummary` HTTP+socket dedupe and turning points, `CatchUpCard` interactions, `[Ball #seq]` citation splitting and click-to-highlight.
- `mobileCommentary.test.jsx`: mobile commentary visibility on Overview and Commentary tabs, `(matchId, seq)` commentary dedupe, hydrate source mapping.

## Build and deployment instructions

1. Build with API/WS origins injected at build time:
   ```bash
   npm ci
   VITE_API_URL=https://api.example.com VITE_WS_URL=https://api.example.com npm run build
   ```
   Never commit `.env`; inject `VITE_*` from CI configuration.
2. Serve `dist/` as static files with SPA history fallback so `/match/demo` returns `index.html`:
   ```nginx
   server {
     listen 443 ssl http2;
     server_name krikbuzz.example.com;
     root /var/www/krikbuzz/dist;
     index index.html;

     location /assets/ {
       add_header Cache-Control "public, max-age=31536000, immutable";
       try_files $uri =404;
     }
     location / {
       try_files $uri $uri/ /index.html;
       add_header Cache-Control "no-cache";
     }
   }
   ```
3. Allow realtime origins: add the frontend origin to backend `CLIENT_URL`, and forward WebSocket `Upgrade`/`Connection` headers for `/socket.io` (and `/ws` for external clients). If reverse-proxying on one origin, route `/api`, `/socket.io` and `/ws` to the backend.
4. Smoke test with `npm run preview` or on the deployed host: login/signup + `GET /api/auth/me`; match list and scoreboard hydrate; `subscribe` replays balls; connection badge shows `connected`; commentary, chat and Ask updates arrive; deep-link reload and browser back/forward work.

`vite.config.js` `manualChunks` splits `react-vendor`, `motion`, `charts`, `icons`, `socket` and `http`; all pages are `React.lazy` loaded in `App.jsx`.

## Known issues and limitations

- **No seeded accounts**: users must sign up before predicting, chatting or viewing `/profile`; admin role requires manual MongoDB promotion.
- **Native `/ws` live fan-out requires Redis**: if Redis is unavailable, the backend logs `redis: degraded`, Socket.IO works locally, but native `/ws` domain events are unavailable. The frontend badge shows `reconnecting`/`offline`.
- **localStorage JWT**: an expired or invalid token is cleared on boot by `fetchMe`, but `localStorage` tokens are readable by any script on the origin; protect against XSS and serve over HTTPS.
- **Push permission fallback**: if Notification permission is denied or the browser lacks PushManager, wicket alerts degrade to in-app toasts; they are not delivered when the tab is closed.
- **Voice features are browser-dependent**: `SpeechRecognition` and `speechSynthesis` are progressive enhancements; typed Ask always works.
- **Only the `demo` match is simulated**: `POST /api/matches/:id/simulate` rejects any `id` other than `demo` with HTTP 400.
- **React Router v7 future-flag warnings** appear in test stderr; they are informational warnings, not failures.

## Future improvements

- Add automated end-to-end browser tests covering login, predictions and reconnect catch-up.
- Add a service-worker update prompt on `SKIP_WAITING` message.
- Surface HTTP error `details` inline on individual form fields rather than only via toasts/role alerts.
- Cache Ask/citation views offline in IndexedDB for tunnel reading of recent answers.
