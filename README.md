# KRIKBUZZ LIVE — Frontend

Premium React UI for the live cricket experience. It is an independent Vite application: all data comes from the backend HTTP API and the two realtime transports.

## Stack

React 18 · Vite 6 · Tailwind CSS 3 · React Router 6 · Axios · Socket.IO Client · Redux Toolkit + React Redux · Framer Motion · Recharts · Lucide · Vitest + Testing Library.

## Run it

```bash
cd frontend
cp .env.example .env       # Windows: copy .env.example .env
npm install
npm run dev                # http://localhost:5173
```

The backend should be running on `http://localhost:5000` for live data, or use `VITE_API_URL` / `VITE_WS_URL` to point at another host.

### Environment

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:5000` | Axios `baseURL`; no trailing slash |
| `VITE_WS_URL` | `http://localhost:5000` | Socket.IO server URL (native `/ws` uses `ws://` on the same host) |

Only `VITE_*` values are exposed to the browser. Never put the Gemini key or JWT secret here.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Vite dev server with HMR |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Vitest + jsdom component/Redux tests |
| `npm run test:watch` | Watch mode |

## Architecture

```
src/
├── App.jsx                 # Provider → BrowserRouter → SocketProvider → routes
├── main.jsx                # Root render
├── store/
│   ├── store.js            # Single Redux Toolkit store
│   ├── hooks.js            # useAppDispatch / useAppSelector
│   ├── selectors.js        # Memoized cross-slice selectors
│   └── slices/             # auth, match, scoreboard, prediction,
│                           # leaderboard, chat, ai, ui
├── services/               # Axios instance + one service per domain
├── contexts/SocketContext.jsx  # Socket lifecycle only; dispatches into Redux
├── components/             # common, layout, match, scoreboard, commentary,
│                           # predictions, leaderboard, chat, ai
├── pages/                  # Home, Live, Match Centre, Predictions,
│                           # Leaderboard, Assistant, Profile, Login, Signup
└── utils/                  # constants and pure formatting helpers
```

### Redux is the single source of truth

| Slice | Owns |
| --- | --- |
| `auth` | User, JWT, hydrated session, login/signup/me status |
| `match` | Match list, selected match, manual simulation state |
| `scoreboard` | Per-match score snapshot, last processed `seq`, recent balls, connection status |
| `prediction` | Open over, my predictions, submission state |
| `leaderboard` | Ranked entries, my rank, last update |
| `chat` | Moderated messages, online count, send state |
| `ai` | Commentary, grounded conversation, loading/error state |
| `ui` | Connection badge, mobile menu, toasts |

`SocketContext` deliberately holds **only** the socket instance and a `connected` flag used to trigger subscription. Every received event becomes a Redux action. No domain state lives in component state or Context API.

### Realtime and deduplication

On connect, reconnect or match change the client emits:

```js
socket.emit('subscribe', { matchId, since: lastProcessedSeq })
```

The server replays persisted balls from MongoDB. `scoreboardSlice.ballReceived` ignores any event whose `seq` is less than or equal to the stored watermark, so replay overlap, duplicate socket events and out-of-order arrivals can never score a ball twice. The score fields come from the backend's authoritative snapshot in each ball event. See [docs/WEBSOCKET_FLOW.md](../docs/WEBSOCKET_FLOW.md).

## Pages

- **Home** — hero, live scoreboard, match listings, prediction/leaderboard previews, trending chat and an AI snapshot.
- **Live Matches** — filterable all/live/upcoming/results grid.
- **Match Centre** — team header, full scoreboard, commentary, predictions, moderated chat, leaderboard and Ask The Match. Adapters collapse the side panels into tabs on small screens.
- **Predictions** — per-over bucket selection, scoring rules, recent calls and leaderboard.
- **Leaderboard** — podium, ranked table and transparent ranking rules.
- **AI Assistant** — grounded conversation with suggested questions.
- **Profile** — protected account view with prediction and rank summary.
- **Login / Signup** — validated forms dispatching Redux thunks; token stored in `localStorage` and attached by an Axios interceptor.

## Design system

`tailwind.config.js` defines the KRIKBUZZ LIVE palette (`ink`, `lime`, `violetGlow`), display typography, glow shadows and motion. `src/styles/index.css` adds only visual effects (stadium grid, glassy scrollbars, shimmer, reduced-motion support). Reusable primitives live in `components/common/`.

## Testing and build notes

`npm test` currently runs 7 tests covering scoreboard dedupe/replay ordering, accessible UI primitives and the Redux-powered guest prediction gate. `npm run build` produces a production bundle.

> A Rollup WASM alias (`@rollup/wasm-node`) is declared in `devDependencies` because the native Rollup binary is blocked by this environment's application-control policy. It does not affect runtime code.

The production build uses route-level `React.lazy` plus `manualChunks` in `vite.config.js`: page code, Recharts, Framer Motion, Lucide, Socket.IO and Axios are separate chunks, and the shell/nav remains visible while a route loads. The largest chunk is the Recharts bundle (~398 kB minified, ~109 kB gzipped); no chunk-size warning is emitted.

## Troubleshooting

- **No live balls** — check that the backend is running with MongoDB and Redis; native `/ws` live fan-out requires Redis. The UI badge shows `reconnecting`/`offline`.
- **401 on protected pages** — localStorage may hold an expired token; `fetchMe` clears it on boot and redirects guests to `/login`.
- **CORS errors** — add the frontend origin to the backend `CLIENT_URL` list and restart the backend.
- **Styled UI but no data** — confirm `VITE_API_URL`, then restart Vite so the new env values are picked up.
