# Teamployee

A shift manager for teams, built with [Next.js](https://nextjs.org) (App Router) and [Supabase](https://supabase.com) (database and login).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Add the Supabase keys. Copy `.env.example` to `.env.local` and fill in the values from the Supabase dashboard (Project Settings → API):

   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
   ```

3. Start the dev server

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command         | What it does                          |
| --------------- | ------------------------------------- |
| `npm run dev`   | Start the dev server                  |
| `npm run build` | Build for production                  |
| `npm start`     | Run the production build              |
| `npm run lint`  | Lint the project                      |

## Test accounts

Use these to try the app without setting up Supabase:

| Role     | Email                      | Password      |
| -------- | -------------------------- | ------------- |
| Manager  | `admin@jobmanager.com`     | `password123` |
| Employee | `admin@employeeportal.com` | `password123` |

These are demo accounts for marking. Don't reuse this password anywhere else.

## Roles

There are three levels:

| Who        | What they get                                                        |
| ---------- | -------------------------------------------------------------------- |
| Logged out | Nothing. Pages send them to `/login`.                                |
| Employee   | Anyone logged in who isn't a manager. Sees `/employee`: their own shifts, matched by the full name they signed up with. |
| Manager    | Anyone whose email is in the `managers` table. Sees `/manager`.       |

**To make someone a manager**, add their email (lowercase, no spaces) to the `managers` table in the Supabase Table Editor. They also need an account: they can sign up in the app, or you can create one under Authentication → Users. If they're already logged in, they need to refresh.

## Database

Two tables in Supabase, both with row level security on:

- `shifts` — `id`, `employeeName`, `date`, `startTime`, `endTime`, `task`. Anyone logged in can view shifts; only managers can add, edit and delete them.
- `managers` — `email`. Each user can only look up their own email, to find out if they're a manager. Managers are added from the dashboard, not the app.

`startTime` and `endTime` are `time` columns, so they come back as 24-hour `17:00:00`. The manager page shows them as `5:00 PM`.

## API

All routes need the user's login token in an `Authorization: Bearer <token>` header.

| Route                     | What it does                          |
| ------------------------- | ------------------------------------- |
| `GET /api/shifts`         | List all shifts                       |
| `POST /api/shifts`        | Add a shift (managers only)           |
| `PATCH /api/shifts/[id]`  | Edit a shift (managers only)          |
| `DELETE /api/shifts/[id]` | Delete a shift (managers only)        |

Request bodies are checked against `shiftSchema` in `src/schemas/shifts.ts` before they reach the database.

## How login works

1. **Logging in** (`src/components/login.tsx`) — Supabase checks the email and password and gives the browser a signed login token, which it saves so you stay logged in.
2. **`AuthProvider`** (`src/lib/AuthProvider.tsx`) wraps every page. It keeps track of the session and looks up the user's email in `managers` to set `manager`. Any component can read `session`, `loading` and `manager` with `useContext(AuthContext)`.
3. **The Manager tag and page redirects** read `manager`. They only change what you see.
4. **API calls** send the token. The routes use `supabaseAs(token)` so the database runs the query as that user, and the database's security rules decide what's allowed. This is the part that actually keeps employees from changing shifts.

## Project layout

- `src/app/` — pages (`/`, `/home`, `/login`, `/manager`, `/employee`); `layout.tsx` wraps every page.
- `src/app/api/` — the shift API routes.
- `src/components/` — the NavBar and login form.
- `src/lib/` — the Supabase client (`supabase.ts`) and `AuthProvider`.
- `src/schemas/` — Zod schemas for forms and API requests.
