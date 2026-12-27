# KRIKBUZZ LIVE - Frontend Architecture

## Frontend architecture overview

The frontend is an independent Vite + React 18 single-page application with a unidirectional architecture:

```text
Browser UI (components / pages)
   -> Redux Toolkit thunks (async HTTP through services/api.js)
   -> Backend REST API (/api/*)
   -> Redux slices (single source of truth)
   -> Memoised selectors -> React components

SocketContext (transport lifecycle only)
   -> Socket.IO events -> Redux slice reducers -> React components
```

Key architectural rules visible in the source:

- **Redux is the single source of truth.** `SocketContext` holds only the socket ref and a `connected` boolean; every received realtime payload is dispatched into a slice (`src/contexts/SocketContext.jsx`).
- **Sequence watermarks prevent double scoring.** `scoreboardSlice` stores `byMatch[matchId].lastSeq` and ignores `seq <= lastSeq`; authoritative score fields from the backend ball/score event are copied verbatim instead of recomputed in the client.
- **Transport isolation.** All HTTP goes through one Axios instance (`src/services/api.js`) with token injection and error normalization; all Socket.IO lifecycle logic lives in one provider.
- **Progressive enhancements.** Service worker, IndexedDB cache, Web Push, SpeechRecognition and speechSynthesis are optional and never block live ball rendering.

## Mermaid architecture diagram

```mermaid
flowchart TB
    subgraph Browser["Browser - React SPA"]
        UI["Pages and Components<br/>src/pages, src/components"]
        Router["BrowserRouter<br/>App.jsx, ProtectedRoute"]
        Store["Redux Toolkit Store<br/>8 slices and selectors"]
        SocketCtx["SocketProvider<br/>src/contexts/SocketContext.jsx"]
        Services["Domain Services<br/>auth, match, prediction,<br/>chat, ai, push, speech"]
        Axios["Axios Instance<br/>src/services/api.js"]
        Offline["Metro Mode<br/>useMetroMode, matchCache,<br/>catchUp, sw.js"]
        IDB["IndexedDB<br/>krikbuzz-offline"]
    end

    subgraph Backend["KRIKBUZZ LIVE Backend - separate repository"]
        REST["Express REST API<br/>/api/*"]
        SIO["Socket.IO<br/>/socket.io"]
        Mongo["MongoDB<br/>source of truth"]
        Redis["Redis<br/>pub/sub and adapter"]
    end

    UI --> Router
    UI --> Store
    UI --> Services
    UI --> Offline
    UI --> SocketCtx
    Services --> Axios
    Store --> Axios
    SocketCtx --> Store
    Offline --> IDB
    Offline --> Services
    Offline --> SocketCtx
    Axios -->|"HTTP + Bearer JWT"| REST
    SocketCtx -->|"subscribe with since"| SIO
    SIO -->|"ball, score, commentary,<br/>chat, leaderboard, presence"| SocketCtx
    REST --> Mongo
    REST --> Redis
    SIO --> Redis
```

## Project folder structure

```text
frontend/
├── index.html                  # Document shell, fonts, PWA manifest/icon links
├── public/
│   ├── manifest.webmanifest    # PWA metadata
│   ├── sw.js                   # Network-first app shell/API cache + push handlers
│   └── icons/icon.svg
├── vite.config.js              # React plugin, dev server, manualChunks, Vitest config
├── tailwind.config.js          # Design tokens
├── postcss.config.js
├── .env.example                # Public VITE_* variables only
├── src/
│   ├── main.jsx                # Root render and service worker registration
│   ├── App.jsx                 # Provider, BrowserRouter, SocketProvider, lazy routes
│   ├── styles/index.css        # Tailwind layers and visual effects
│   ├── assets/                 # Hero artwork
│   ├── services/               # HTTP adapters and browser capability services
│   ├── store/                  # store.js, hooks.js, selectors.js, slices/*
│   ├── contexts/               # SocketContext.jsx
│   ├── hooks/                  # useMetroMode.js
│   ├── offline/                # matchCache.js (IndexedDB), catchUp.js (pure summary)
│   ├── utils/                  # constants.js, format.js
│   ├── components/             # common, layout, match, scoreboard, commentary,
│   │                           # predictions, leaderboard, chat, ai, offline
│   └── pages/                  # 10 route-level lazy pages
└── tests/                      # Vitest + Testing Library suites
```

## Component architecture

| Group | Files | Responsibility |
| --- | --- | --- |
| `common` | `Avatar`, `Badge`, `Button`, `Card`, `EmptyState`, `ErrorState`, `Input`, `Logo`, `Skeleton`, `ToastHost` | Reusable accessible primitives; `Button` exposes `loading` / `aria-busy`; `ToastHost` renders `state.ui.toasts` |
| `layout` | `AppLayout`, `Navbar`, `BottomNav`, `Footer`, `ProtectedRoute` | App shell, navigation, scroll restoration on route change, `Suspense` fallback, connection banner, guest redirects |
| `match` | `MatchCard`, `MatchStatus`, `MatchScoreLine`, `LiveIndicator`, `TeamBadge` | Fixture cards and compact/live score lines |
| `scoreboard` | `Scoreboard`, `ScoreStat`, `BattingPanel`, `BowlingPanel`, `LastSixBalls`, `PartnershipBar`, `RunRateChart` | Full scorecard and Recharts run-rate visualization |
| `commentary` | `CommentaryTimeline`, `CommentaryItem`, `AiCommentaryLabel` | Ball timeline, source badges (`gemini` / `deterministic-fallback`), `highlightedBallSeq` scroll target |
| `predictions` | `PredictionCard`, `PredictionBuckets`, `OverCountdown`, `PredictionResult` | Guest gate, open-over countdown, bucket selection (+10 exact / +3 adjacent), scoring display |
| `leaderboard` | `LeaderboardPanel`, `LeaderboardTable`, `MyRankCard`, `Podium` | Top-3 podium, ranked table and personal rank |
| `chat` | `ChatPanel`, `ChatMessage`, `ChatInput` | 280-char moderated chat, online count, error display |
| `ai` | `AiChatPanel`, `AiMessage`, `SuggestedQuestions`, `AiInsightCard`, `AiTypingIndicator` | Ask The Match conversation, `[Ball #seq]` citation chips, mic/TTS toggles, home AI snapshot |
| `offline` | `MetroStatusBar`, `CatchUpCard` | Metro/Tunnel status, Web Push opt-in toggle, dismissible catch-up recap with clickable turning points |

Composition pattern: pages read Redux state with `useAppSelector` and dispatch thunks/actions with `useAppDispatch`; presentational components receive match IDs or data props and avoid owning domain state. Local `useState` is limited to form inputs, tabs, responsive breakpoint flags and voice UI flags.

## Pages and routing

All routes are declared in `src/App.jsx` under `<AppLayout />` and lazy-loaded with `React.lazy`:

| Path | Page | Access | Primary data |
| --- | --- | --- | --- |
| `/` | `HomePage` | Public | `fetchMatches`, `fetchChat('demo')`, `fetchCommentary('demo')`, `matchService.get('demo')`, `matchService.balls('demo', 0)` |
| `/live` | `LiveMatchesPage` | Public | `fetchMatches` with status filters (all/live/upcoming/results) |
| `/match/:id` | `MatchCentrePage` | Public | `fetchMatch(id)`, `fetchCommentary(id)`, `matchService.balls(id, 0)`, `useMetroMode({ matchId })`, `?ball=<seq>` deep link |
| `/predictions` | `PredictionsPage` | Public | `fetchMatches`, predictions + leaderboard for `demo` |
| `/leaderboard` | `LeaderboardPage` | Public | `fetchLeaderboard('demo')` |
| `/assistant` | `AiAssistantPage` | Public | `askMatch` conversation with suggested questions |
| `/login` | `LoginPage` | Guest-oriented form | `login` thunk |
| `/signup` | `SignupPage` | Guest-oriented form | `signup` thunk |
| `/profile` | `ProfilePage` | `ProtectedRoute` | `fetchMyPredictions('demo')`, `fetchLeaderboard('demo')`, logout |
| `*` | `NotFoundPage` | Public | Static 404 view |

`ProtectedRoute` waits while `!auth.hydrated && auth.token`, then redirects unauthenticated users to `/login` with `state: { from: location.pathname }`. It also accepts `adminOnly` (unused in `App.jsx` today).

## State management architecture

`src/store/store.js` builds one store from eight slices; `setTokenProvider(() => authService.getToken())` lets the Axios interceptor read the latest token on every request.

| Slice | State | Async thunks | Socket-driven reducers |
| --- | --- | --- | --- |
| `auth` | `user`, `token`, `status`, `error`, `hydrated` | `signup`, `login`, `fetchMe` | - |
| `match` | `matches`, `selectedMatch`, `status`, `error`, `loaded`, `simulation` | `fetchMatches`, `fetchMatch`, `simulateMatch` | `matchUpdated` (dispatched by `SocketContext`) |
| `scoreboard` | `byMatch[matchId]` with `lastSeq`, `runs`, `wickets`, `legalBalls`, `runRate`, `target`, `innings`, `lastOverRuns`, `recentBalls`, `status`, `error` | - | `ballReceived`, `scoreUpdated`, `hydrateScoreboard`, `scoreboardStatus`, `resetScoreboard` |
| `prediction` | `myPredictions`, `current`, `openOver`, `submission`, `status`, `error` | `submitPrediction`, `fetchMyPredictions` | `setOpenOver`, `predictionReceived` |
| `leaderboard` | `entries`, `myRank`, `matchId`, `status`, `error`, `updatedAt` | `fetchLeaderboard` | `leaderboardReceived` |
| `chat` | `messages`, `matchId`, `onlineCount`, `sending`, `status`, `error` | `fetchChat`, `sendChatMessage` | `messageReceived`, `onlineCountChanged` |
| `ai` | `commentary`, `matchId`, `conversation`, `answer`, `loading`, `error`, `lastAsked` | `fetchCommentary`, `askMatch` | `commentaryReceived`, `commentaryHydrated` |
| `ui` | `connection`, `sidebarOpen`, `toasts`, `metro`, `catchUp`, `pushStatus`, `highlightedBallSeq`, `highlightedBallAt` | - | Dispatched by `SocketContext`, `useMetroMode`, pages |

`src/store/selectors.js` exposes memoised `createSelector` helpers including `selectIsAuthenticated`, `selectIsAdmin`, `makeSelectScoreboard`, `makeSelectRecentBalls`, `makeSelectOpenOver`, `selectPodium`, `selectTopEntries` and `makeSelectCommentary` (filters by `matchId` so colliding `seq` values across matches never mix).

Deduplication rules:

- `ballReceived`: drops `seq <= lastSeq`; uses `ball.score` snapshot; keeps `recentBalls` sorted descending, capped at 24.
- `hydrateScoreboard`: sets `lastSeq = Math.max(entry.lastSeq, newestBallSeq, match.seq)` so replay can never lower the watermark.
- `commentaryReceived`: keyed by `(matchId, seq)`, capped at 60 notes.
- `messageReceived`: dedupes by message `id`, caps at 150 messages.
- Catch-up summary (`src/offline/catchUp.js`): dedupes HTTP and socket replay by `seq`, drops `seq <= sinceSeq`, sorts ascending.

## API communication flow

```mermaid
flowchart LR
    Comp["Component"] -->|"dispatch thunk"| Slice["Redux Slice"]
    Slice --> Thunk["createAsyncThunk"]
    Thunk --> Service["Domain Service"]
    Service --> Api["api.js Axios Instance"]
    Api -->|"request interceptor adds Bearer token"| Backend["Backend /api/*"]
    Backend -->|"JSON data or error envelope"| Api
    Api -->|"response interceptor normalises Error"| Thunk
    Thunk -->|"fulfilled / rejected -> reducer"| Slice
    Slice -->|"useAppSelector"| Comp
```

- Request timeout is 12,000 ms; `baseURL` strips a trailing slash from `VITE_API_URL`.
- Error normalisation maps `data.error.message || data.message || 'Network error. Please try again.'` to `Error.message`, plus `status`, `code` (`NETWORK_ERROR` on no response), and `details`.
- Mutations return the backend payload to the thunk; `prediction/submit` returns `{ prediction, leaderboard }` and updates both slices, while `chat/send` returns `{ message }` and relies on `id`-based dedupe with the socket broadcast.

## Authentication flow diagram

```mermaid
sequenceDiagram
    participant User
    participant Page as LoginPage or SignupPage
    participant AuthSvc as authService
    participant Api as api.js
    participant Backend as Backend /api/auth/*
    participant Store as authSlice
    participant Socket as SocketProvider

    User->>Page: submit name/email/password
    Page->>Store: dispatch(signup or login)
    Store->>AuthSvc: signup(payload) or login(payload)
    AuthSvc->>Api: POST /api/auth/signup or /api/auth/login
    Api->>Backend: JSON body
    Backend-->>Api: 201 or 200 { token, user }
    Api-->>AuthSvc: data
    AuthSvc->>AuthSvc: localStorage.setItem("krikbuzz:token", token)
    AuthSvc-->>Store: { token, user }
    Store->>Store: state.token, state.user, hydrated = true
    Store->>Socket: token selector changes
    Socket->>Socket: socket.auth = { token }, disconnect(), connect()
    Api->>Backend: later requests include Authorization Bearer token
    Note over Page,Backend: On boot with a stored token, AppRoutes dispatches fetchMe -> GET /api/auth/me.<br/>On failure, fetchMe.rejected clears localStorage and resets auth to guest.
```

## Application data flow

Live ball delivery and reconnect catch-up:

```mermaid
sequenceDiagram
    participant Sim as Backend Simulator
    participant Mongo as MongoDB
    participant SIO as Socket.IO
    participant Ctx as SocketContext
    participant RB as Redux Store
    participant UI as React Components

    Sim->>Mongo: allocate seq and insert Ball first
    Sim->>SIO: broadcastBall / broadcastScore
    SIO->>Ctx: ball event with seq + authoritative score
    Ctx->>RB: dispatch(ballReceived), dispatch(matchUpdated)
    RB->>UI: selectors recompute scoreboard and panels
    Note over Ctx,SIO: On connect/reconnect/match change:<br/>socket.emit("subscribe", { matchId, since: lastSeq })
    SIO-->>Ctx: subscribed ack + replay of seq > since
    Ctx->>RB: ballReceived ignores seq <= lastSeq
    Note over Sim,UI: Commentary is emitted separately as { matchId, seq, text, source, generatedAt }<br/>and stored in aiSlice keyed by (matchId, seq).
```

Offline / Metro catch-up (`src/hooks/useMetroMode.js`):

1. On mount, `loadMatchSnapshot(matchId)` restores scorecard, recent balls, commentary and persisted `lastSeq` from IndexedDB database `krikbuzz-offline`, store `scorecards`.
2. On every `lastSeq` change, a 120 ms debounced `saveMatchSnapshot` writes `{ scorecard, lastSeq, balls: first 24, commentary: first 30, savedAt }`.
3. `offline`/`online` events and socket `disconnect`/`connect` capture the oldest persisted/in-memory `lastSeq` watermark and trigger `runCatchUp()`.
4. `runCatchUp` fires `matchService.balls(matchId, since, 200)`, `matchService.commentary(matchId)` and `matchService.get(matchId)` in parallel, and waits (max 600 ms) for the socket `subscribed` ack.
5. `buildCatchUpSummary` dedupes HTTP + socket balls by `seq`, computes runs/wickets/boundaries/sixes and up to 3 turning points, and stores the result in `state.ui.catchUp` for `CatchUpCard`.

## Error handling strategy

| Failure path | Handling |
| --- | --- |
| HTTP error response | `api.js` response interceptor throws normalized `Error` with `status`, `code`, `details` from backend envelope `{ success: false, error: { code, message, details? } }`; thunks use `rejectWithValue(error.message)` |
| Network failure / timeout | `code: 'NETWORK_ERROR'`, `status: 0`, message `Network error. Please try again.` |
| Auth failure | `fetchMe.rejected` clears `krikbuzz:token` and resets user/token; `ProtectedRoute` redirects to `/login` |
| Failed match load | `MatchCentrePage` renders `ErrorState` with retry dispatching `fetchMatch(matchId)` |
| Failed prediction/chat/ask | Inline `role="alert"` or error state plus toast; chat moderation rejection (422) surfaces server message |
| Socket `error` event | `SocketContext` dispatches `toastAdded({ type: 'error', ... })` |
| Connection loss | `ui.connection` drives the app-level banner (`reconnecting` / `disconnected`); `ui.metro` drives `MetroStatusBar` |
| IndexedDB / PWA failures | `matchCache.js` wraps all IDB operations in try/catch and resolves `null`/`false`; `main.jsx` catches service worker registration errors |
| Push denial or unsupported | `pushStatus` becomes `denied`/`unsupported`; wicket alerts fall back to deduped in-app toasts |
| Voice unsupported | `speechService` callbacks report a toast and typed Ask remains available |

## Environment configuration

| Variable | Default | Scope |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:5000` | Embedded at build/dev time in `src/services/api.js` |
| `VITE_WS_URL` | `http://localhost:5000` | Embedded at build/dev time in `src/contexts/SocketContext.jsx` |

`vite.config.js` shares its React plugin and test settings with Vitest (`environment: 'jsdom'`, `setupFiles: ['./tests/setup.js']`, `css: true`). `import.meta.env.DEV` controls Redux DevTools. No secrets exist in frontend configuration; `GEMINI_API_KEY` and `JWT_SECRET` are strictly backend-side.

## Third-party integrations

- **Backend REST + Socket.IO**: owned by the separate `backend/` repository; CORS allowlist from `CLIENT_URL`.
- **Google Fonts**: `Inter`, `Outfit`, `JetBrains Mono` preconnected in `index.html`.
- **Web Push / VAPID**: browser `Notification` and `PushManager` via `public/sw.js` and `/api/push/vapid-public-key`, `/api/push/subscribe`.
- **Browser Speech APIs**: `SpeechRecognition` / `webkitSpeechRecognition` (`lang: 'en-IN'`, `interimResults: true`) and `speechSynthesis` (`lang: 'en-IN'`, `rate: 1.05`).
- **IndexedDB / Service Worker / Cache Storage**: offline shell, bounded API cache (max 24 entries) and match snapshots.
- No third-party analytics, authentication-as-a-service, or payment SDKs are integrated.

## AI integration architecture

AI is entirely server-side. The frontend consumes three AI-backed data paths:

```mermaid
flowchart LR
    subgraph FE["Frontend"]
        AskPanel["AiChatPanel / AiAssistantPage"]
        Timeline["CommentaryTimeline / AiInsightCard"]
        ChatPanel["ChatPanel"]
        AiSvc["aiService.ask"]
        MatchSvc["matchService.commentary"]
        ChatSvc["chatService.send"]
    end

    subgraph BE["Backend AI - backend/src/ai"]
        Ask["ask.js grounded prompt +<br/>isGrounded numeric check + citations"]
        Commentary["commentary.js ball-scoped prompt +<br/>deterministicCommentary fallback"]
        Moderation["moderation.js local blocklist +<br/>Gemini JSON decision"]
        Gemini["gemini.js REST generateContent,<br/>RPM budget, cache, circuit breaker"]
    end

    AskPanel --> AiSvc -->|"POST /api/matches/:id/ask"| Ask --> Gemini
    Timeline --> MatchSvc -->|"GET /api/matches/:id/commentary<br/>and socket commentary event"| Commentary --> Gemini
    ChatPanel --> ChatSvc -->|"POST /api/matches/:id/chat"| Moderation --> Gemini
```

- **Ask The Match**: `aiService.ask` returns `{ answer, citations }`; `AiMessage.splitCitations` converts `[Ball #<seq>]` into clickable chips carrying `data-ball-seq`, dispatching `ballHighlighted` and switching the mobile Match Centre to the Commentary tab. `speechService.speak` strips citation tokens before TTS.
- **Commentary**: notes carry `source` (`'gemini'` when `status === 'ready'`, `'deterministic-fallback'` when `status === 'failed'`); `aiSlice` dedupes by `(matchId, seq)`.
- **Moderation**: blocked chat returns HTTP 422 with the server's friendly reason; frontend displays it via `chatSlice`.
- Model default is `gemini-3.5-flash-lite` configured by backend `GEMINI_MODEL`. The frontend contains no API key and no direct Gemini calls.

## Performance optimization

- **Route-level code splitting**: all 10 pages use `React.lazy` with a `Suspense` skeleton in `AppLayout`; shell, navbar and socket connection start immediately.
- **Vendor chunking**: `vite.config.js` `manualChunks` separates `react-vendor`, `motion`, `charts`, `icons`, `socket` and `http` so changes to app code do not invalidate vendor caches.
- **Non-blocking offline work**: `useMetroMode` debounces IndexedDB writes by 120 ms and fires catch-up HTTP requests in parallel with socket `subscribe`.
- **Bounded in-memory collections**: `recentBalls` (24), `ai.commentary` (60), `chat.messages` (150), `ui.toasts` (5), `wicketToastKeys` (60), service worker API cache (24 entries).
- **Memoised selectors**: `createSelector` prevents recomputation of scoreboard, podium and commentary lists on unrelated state changes.
- **Debounced snapshot hydration**: `scoreboardSlice` uses the authoritative score snapshot, avoiding client-side score rebuilds and drift.
- **Reduced-motion support** in `src/styles/index.css`; long-lived `Cache-Control` on `/assets/` and `no-cache` on `index.html` in deployment.

## Security considerations

- Only `VITE_*` values are bundled; the Gemini key and JWT secret never enter client code.
- JWT is persisted in `localStorage` under `krikbuzz:token` and attached through one Axios interceptor. Storing tokens in `localStorage` requires XSS defense: never render unsanitized HTML, keep dependencies patched, serve over HTTPS and consider a strict Content-Security-Policy.
- Chat text is sanitized client-side (`<`, `>`, control characters, whitespace collapse, 280-char cap) and validated/moderated again server-side; UI role gates are never treated as authorization.
- `sw.js` only opens relative app paths on `notificationclick` (`raw.startsWith('/') && !raw.startsWith('//')`), preventing a notification from navigating to an external origin.
- Socket.IO connections send the token via `auth: { token }`; on login/logout the socket reconnects so protected identity stays current.
- CORS is enforced by the backend `CLIENT_URL` allowlist; WebSocket origins must be configured there too.

## Technical decisions and trade-offs

| Decision | Rationale | Trade-off |
| --- | --- | --- |
| Redux Toolkit as sole domain store | Makes replay, HTTP hydrate and socket events converge through testable pure reducers; avoids duplicate state in Context/components | More boilerplate than local component state for small UI flags (mitigated by `uiSlice`) |
| `SocketContext` holds only transport | Prevents stale domain copies in Context; hot reload removes listeners to avoid duplicate handlers | Requires careful `since` watermark reads via `store.getState()` |
| Sequence watermark (`lastSeq`) dedupe | Handles overlapping HTTP hydrate, `since` replay and out-of-order socket frames without server round-trips | Requires monotonic `seq` from the backend, guaranteed by atomic `$inc` and unique `(matchId, seq)` index |
| HTTP for mutations, Socket.IO for delivery | Simpler error/status handling for signup, predictions, chat, Ask and push; Socket.IO reserved for fan-out | Backend also supports socket `chat:send` / `predict:submit` for external clients, unused by this UI |
| IndexedDB for offline snapshots | Structured objects written asynchronously on each delivery without blocking render | Extra complexity; entire layer degrades to live-only when unavailable |
| Session restore on boot via `fetchMe` | Validates persisted JWT and refreshes role claims immediately | One extra HTTP round-trip on cold start with a stored token |
| `React.lazy` + `manualChunks` | Keeps initial shell small; Recharts stays out of the initial bundle | Slight lazy-load delay on first route visit, covered by `Skeleton` fallbacks |

## Dependencies and responsibilities

| Package | Version range | Responsibility |
| --- | --- | --- |
| `react`, `react-dom` | `^18.3.1` | Component model and rendering |
| `react-router-dom` | `^6.28.1` | Browser routing, lazy routes, `ProtectedRoute`, deep links |
| `@reduxjs/toolkit`, `react-redux` | `^2.5.0`, `^9.2.0` | Store, slices, async thunks, memoised selectors |
| `axios` | `^1.7.9` | Single HTTP client with interceptors |
| `socket.io-client` | `^4.8.1` | Realtime subscription to `/socket.io` |
| `recharts` | `^2.15.0` | Run-rate chart in `RunRateChart` |
| `framer-motion` | `^11.15.0` | Motion/animation primitives |
| `lucide-react` | `^0.468.0` | Icon set |
| `vite`, `@vitejs/plugin-react` | `^6.0.5`, `^4.3.4` | Dev server, HMR, production bundling |
| `tailwindcss`, `postcss`, `autoprefixer` | `^3.4.17`, `^8.4.49`, `^10.4.20` | Utility styling and CSS processing |
| `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom` | `^2.1.8`, `^16.1.0`, `^6.6.3`, `^25.0.1` | Unit/component testing in jsdom |
| `rollup` (alias `npm:@rollup/wasm-node@4.71.1`) | devDependency | Workaround for native Rollup binary blocked by environment policy |
