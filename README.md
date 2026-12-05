# Operations Copilot — Frontend

A simple, Apple-style web interface for the **Banque Misr Internal Banking Operations Copilot** backend
(ITI capstone). Educational simulation with synthetic data.

- **Angular 22** (standalone components, signals, zoneless, `httpResource`, new control flow)
- **Tailwind CSS 4**
- **Jest 30** with `jest-preset-angular` for unit tests

## What it does

| Screen    | Who                  | What                                                                                                               |
| --------- | -------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Sign in   | everyone             | JWT login, demo account buttons                                                                                    |
| Ask       | employee, supervisor | Ask Copilot; see the answer, its sources, refusals and clarifying questions; turn a suggested draft into a request |
| Requests  | employee, supervisor | Own requests, new request (save as draft or send for approval), details with full history                          |
| Approvals | supervisor           | Queue of pending requests; approve, reject with a reason, edit and approve, run the simulated execution            |

The backend enforces every rule (roles, ownership, state machine). The UI only hides actions the user cannot take
and shows the backend's error messages.

## Run it

1. Start the backend first (from the backend repo, in `copilot/`):

   ```bash
   docker compose up -d
   ```

   Ingest the documents once (see the backend README) so Copilot has something to answer from.

2. Install and start the frontend:

   ```bash
   npm install
   npm start
   ```

3. Open http://localhost:4200 and sign in with a demo account (`employee1` / `supervisor1`).

The dev server proxies `/api` to `http://127.0.0.1:8080` (`proxy.conf.json`), so the browser sees one origin and the
backend needs no CORS setting.

> If every call fails, make sure no other copy of the backend (for example an IDE run) is using port 8080.

## Scripts

| Command                 | What it does                                |
| ----------------------- | ------------------------------------------- |
| `npm start`             | Dev server on port 4200 with the API proxy  |
| `npm test`              | Jest unit tests                             |
| `npm run test:watch`    | Jest in watch mode                          |
| `npm run test:coverage` | Tests with a coverage report in `coverage/` |
| `npm run build`         | Production build in `dist/`                 |

## Structure

```text
src/
├── styles.css                   Tailwind + design tokens (colors, font) + small component classes
└── app/
    ├── app.config.ts            Router, HttpClient and the auth interceptor
    ├── app.routes.ts            Lazy-loaded routes with guards
    ├── core/                    App-wide, no UI
    │   ├── api/                 Backend contracts (models.ts) and API services
    │   ├── auth/                AuthService (session), interceptor, route guards
    │   └── http/                errorMessage(): ApiError -> one readable sentence
    ├── shared/                  Reused by several features
    │   ├── ui/                  StatusBadge, RequestSummary (fields + history)
    │   └── util/                Labels, citation formatting, DraftHandoff
    ├── layout/shell/            Top bar and page frame for signed-in pages
    └── features/                One folder per screen
        ├── auth/login/
        ├── copilot/ask/
        ├── requests/{request-list,request-form,request-detail}/
        └── approvals/{approval-queue,approval-review}/
```

Rules of thumb: `features` may use `core` and `shared`; `shared` may use `core`; `core` uses neither.

## Security notes

- The token is kept in `sessionStorage` (gone when the tab closes), sent only to `/api/**`, and never logged.
- A `401` from the API signs the user out; an expired token counts as signed out.
- Demo credentials are synthetic and public on purpose; the backend's `prod` profile disables them.
# ITI-frontend-copilot
