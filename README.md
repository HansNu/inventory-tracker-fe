# Inventory Tracker — Frontend

React + TypeScript admin UI for the [Inventory Tracker
API](https://github.com/HansNu/inventory-tracker) — browse, search, create,
edit and delete IT assets, categories and category groups, behind JWT login.

**API:** [Swagger](https://inventory-tracker-production-a38f.up.railway.app/swagger/index.html)

## Stack

React 19 · TypeScript · Vite · Ant Design · React Router · axios

## Running locally

```bash
npm install
npm run dev          # http://localhost:5173
```

By default the app calls a relative `/api`, and the Vite dev server proxies
that to a backend on `http://localhost:8080` (see `vite.config.ts`). The browser
only ever talks to one origin, so there is no CORS to configure in development.

To point it at a deployed API instead, create `.env` in the project root:

```
VITE_API_BASE_URL=https://your-api-host/api
```

Two things about that variable: the `VITE_` prefix is required or Vite strips
it out of the client bundle, and the value must include the scheme — without
`https://` the browser treats it as a relative path and resolves it against the
dev server.

Restart the dev server after changing it; `.env` is read once at startup.

**A `.env` that points at a deployed API means `npm run dev` reads and writes
that API's real data.** To work against a local backend, delete the variable or
override it for one run (`VITE_API_BASE_URL=/api npm run dev`; a variable set in
the shell beats `.env`).

When the API is on another origin, that API's `FRONTEND_ORIGIN` has to name this
origin exactly (comma-separate several), or the browser blocks every request on CORS.

## Scripts

```bash
npm run dev      # dev server
npm run lint     # eslint — must be clean; CI fails on it
npm run build    # typecheck (tsc -b) + production build
```

## Structure

```
src/
  api/          one axios instance (http.ts) + one typed module per resource
  auth/         session.ts — token/user storage and expiry check
  context/      AuthProvider, useAuth — who is signed in, isAdmin
  hooks/        useFetch — abortable data loading with derived `loading`
  components/   pages and forms (each route is its own lazily-loaded chunk)
  models/       TypeScript shapes mirroring the API's JSON; status.ts holds the status list
  constants.ts  route paths, ADMIN_GROUP
```

**One HTTP client.** Everything under `api/` goes through `api/http.ts`, which
attaches `Authorization: Bearer <token>` to each request and, on a `401` from
anywhere except `/auth/*`, clears the session and fires an event that
`AuthProvider` turns into a sign-out. The router then redirects to `/login`
without a page reload, and the login page sends the user back to where they
were headed. Components never import axios directly.

**Errors.** `api/errors.ts` turns a failed request into a sentence: the API's
`{"error": "..."}` message when there is one, "cannot reach the server" when
there isn't a response, the caller's fallback otherwise. Screens add their own
wording for the cases a user can act on (duplicate asset code, category still in
use).

**Sessions.** The token is kept in `localStorage`, which any script on the page
can read — acceptable here because the app renders no user-supplied HTML, but if
that changes, move to an httpOnly cookie with CSRF protection. A stored token
whose `exp` has passed is discarded at startup, and signing in or out in another
tab is followed.

**Authorization is the API's job.** `ProtectedRoute` (and its `adminOnly`
variant) and the hidden "Manage Categories" button are conveniences, not
security controls. The API's `AuthMiddleware` and `RoleMiddleware` reject every
request regardless of what the UI shows. The IT group is not offered on the
registration form because the API refuses to create administrators through
registration.

**Dates.** `purchaseDate` is a calendar date that arrives as a midnight-UTC
timestamp. Only its first ten characters are used, so nobody west of UTC sees
the day before.

**Status values** are listed in `models/status.ts` and must match the API's
allowed set. Older rows may hold lowercase values; `canonicalStatus` maps any
casing onto the dropdown's spelling.
