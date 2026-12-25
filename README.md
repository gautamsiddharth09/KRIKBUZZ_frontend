# KRIKBUZZ LIVE — Frontend

Production-ready React UI for the KRIKBUZZ LIVE cricket experience. It is an independent Vite application: all data comes from the backend HTTP API and two realtime transports (Socket.IO and native `/ws`), and Redux Toolkit is the single source of truth.

## Requirements

- **Node.js >= 20** and npm (see `engines` in `package.json`)
- A running [backend](../backend/README.md) with MongoDB and Redis for live data

## Quick start

```bash
cd frontend
npm ci
# Optional: create .env only if you need to override the defaults below
npm run dev                # http://localhost:5173
```

The backend defaults to `http://localhost:5000`. No secrets are required on the frontend.

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:5000` | Axios `baseURL`; no trailing slash |
| `VITE_WS_URL` | `http://localhost:5000` | Socket.IO server URL (native `/ws` uses `ws://` on the same host) |

`VITE_*` variables are inlined into the bundle **at build time** by Vite. Changing them requires a rebuild and redeploy. Only `VITE_*` values are exposed to the browser — never put `GEMINI_API_KEY`, `JWT_SECRET`, or any private credential here. `.env`, `.env.*`, `node_modules/` and `dist/` are ignored by `frontend/.gitignore`.

## Scripts

| Command | Description |
| --- | --- |
| `npm ci` | Clean install from `package-lock.json` (use in CI/production) |
| `npm run dev` | Vite dev server with HMR |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally for smoke testing |
| `npm test` | Vitest + jsdom component/Redux tests |
| `npm run test:watch` | Watch mode |

## Architecture

```
src/
├── App.jsx                     # Provider → BrowserRouter → SocketProvider → routes
├── main.jsx                    # Root render
├── store/
│   ├── store.js                # Single Redux Toolkit store
│   ├── hooks.js                # useAppDispatch / useAppSelector
│   ├── selectors.js            # Memoized cross-slice selectors
│   └── slices/                 # auth, match, scoreboard, prediction,
│                               # leaderboard, chat, ai, ui
├── services/                   # Axios instance + one service per domain
├── contexts/SocketContext.jsx  # Socket lifecycle only; dispatches into Redux
├── components/                 # common, layout, match, scoreboard, commentary,
│                               # predictions, leaderboard, chat, ai
├── pages/                      # Home, Live, Match Centre, Predictions,
│                               # Leaderboard, Assistant, Profile, Login, Signup
└── utils/                      # Constants and pure formatting helpers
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

`SocketContext` holds **only** the socket instance and a `connected` flag used to trigger subscription. Every received event becomes a Redux action; no domain state lives in component state or Context API.

### Realtime and deduplication

On connect, reconnect or match change the client emits:

```js
socket.emit('subscribe', { matchId, since: lastProcessedSeq })
```

The server replays persisted balls from MongoDB. `scoreboardSlice.ballReceived` ignores any event whose `seq` is less than or equal to the stored watermark, so replay overlap, duplicate socket events and out-of-order arrivals cannot score a ball twice. Score fields come from the backend's authoritative snapshot in each ball event. Commentary updates are broadcast separately with their own `seq` and `source` (`'gemini'` or `'deterministic-fallback'`). See [docs/WEBSOCKET_FLOW.md](../docs/WEBSOCKET_FLOW.md).

## Pages

- **Home** — hero, live scoreboard, match listings, prediction/leaderboard previews, trending chat and an AI snapshot.
- **Live Matches** — filterable all/live/upcoming/results grid.
- **Match Centre** — team header, full scoreboard, commentary, predictions, moderated chat, leaderboard and Ask The Match; side panels collapse into tabs on small screens.
- **Predictions** — per-over bucket selection, scoring rules, recent calls and leaderboard.
- **Leaderboard** — podium, ranked table and ranking rules.
- **AI Assistant** — grounded conversation with suggested questions.
- **Profile** — protected account view with prediction and rank summary.
- **Login / Signup** — validated forms dispatching Redux thunks; token stored in `localStorage` and attached by an Axios interceptor.

## Design system

`tailwind.config.js` defines the KRIKBUZZ LIVE palette (`ink`, `lime`, `violetGlow`), display typography, glow shadows and motion. `src/styles/index.css` adds only visual effects (stadium grid, glassy scrollbars, shimmer, reduced-motion support). Reusable primitives live in `components/common/`.

## Production deployment

1. **Install and build** in CI or on the release host:
   ```bash
   npm ci
   VITE_API_URL=https://api.example.com VITE_WS_URL=https://api.example.com npm run build
   ```
   Never commit `.env`; inject `VITE_*` at build time from your CI secret/config store.
2. **Serve `dist/` as static files** with SPA history fallback so deep links such as `/match/demo` return `index.html`:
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
3. **Proxy or allow realtime origins.** If the API is on a separate origin, add the frontend origin to the backend `CLIENT_URL` list and ensure TLS terminates for both `Socket.IO` (`/socket.io`) and native `/ws` (WebSocket `Upgrade`/`Connection` headers must be forwarded). With a reverse proxy on the same origin, route `/api`, `/socket.io` and `/ws` to the backend.
4. **Verify the release** with `npm run preview` locally or against the deployed host:
   - Login/signup and `GET /api/auth/me` succeed.
   - Match list and scoreboard hydrate; `subscribe` replays persisted balls.
   - Connection badge shows `connected`; commentary, chat and Ask The Match updates arrive.
   - Deep-link reload and browser back/forward work (SPA fallback).

## Performance

The production build uses route-level `React.lazy` plus `manualChunks` in `vite.config.js`: page code, Recharts, Framer Motion, Lucide, Socket.IO and Axios are split into separate chunks, and the shell/nav stays visible while a route loads. The largest chunk is the Recharts bundle (~398 kB minified, ~109 kB gzipped); no chunk-size warning is emitted. Immutable long-lived caching on `/assets/` and `no-cache` on `index.html` keep releases consistent.

## Security

- Only public `VITE_*` values are bundled; the Gemini key and JWT secret stay server-side.
- JWTs are stored in `localStorage` and cleared on failed `fetchMe`; protect against XSS (never render unsanitized HTML, keep dependencies patched, serve over HTTPS, consider a strict Content-Security-Policy).
- Chat text is sanitized client-side and validated/moderated server-side; the backend enforces auth and admin roles independently of UI controls.

## Testing

```bash
npm test          # 7 Vitest + Testing Library tests
npm run build     # production bundle into dist/
```

Tests cover scoreboard dedupe/replay ordering, accessible UI primitives and the Redux-powered guest prediction gate.

> A Rollup WASM alias (`@rollup/wasm-node`) is declared in `devDependencies` because the native Rollup binary is blocked by this environment's application-control policy. It does not affect runtime code.

## Troubleshooting

- **No live balls** — check that the backend is running with MongoDB and Redis; native `/ws` live fan-out requires Redis. The UI badge shows `reconnecting`/`offline`.
- **401 on protected pages** — `localStorage` may hold an expired token; `fetchMe` clears it on boot and redirects guests to `/login`.
- **CORS errors** — add the frontend origin to the backend `CLIENT_URL` list and restart the backend.
- **Styled UI but no data** — confirm `VITE_API_URL` / `VITE_WS_URL` were set before `npm run build`, then rebuild and hard-refresh.
- **Blank page after deploy** — confirm the host serves `index.html` for unknown paths (SPA fallback) and that `/assets/` files are reachable.
