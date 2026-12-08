# Teamployee

A shift manager for teams, built with [Next.js](https://nextjs.org) (App Router).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the dev server

   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command         | What it does                          |
| --------------- | ------------------------------------- |
| `npm run dev`   | Start the dev server                  |
| `npm run build` | Build for production                  |
| `npm start`     | Run the production build              |
| `npm run lint`  | Lint the project                      |

## Project layout

- `src/app/` — routes. Each folder with a `page.tsx` is a page (`/`, `/home`, `/manager`); `layout.tsx` wraps every page.
- `src/data/` — data and types (currently placeholder shift data).
