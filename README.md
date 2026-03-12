# Guess The Crowd

Realtime live-event survey game for symposium/projector use, built with Next.js App Router, TypeScript, Tailwind CSS, Supabase, and the Web Audio API.

## Features

- `/host` control panel for room creation, answer reveals, strikes, steals, bracket progression, and winner declaration
- `/game/[roomId]` audience/projector display with realtime updates
- neon game-show visual system optimized for dark projector environments
- tournament flow for two semi-finals and one final
- synthesized sound cues for start, correct answer, strike, steal, and victory

## Project structure

- `app/` pages and API routes
- `components/` host and audience UI
- `hooks/` realtime snapshot subscription and sound playback
- `lib/game/` question seeding, types, state helpers, and control logic
- `lib/supabase/` browser/server Supabase clients
- `supabase/schema.sql` database schema and Realtime setup
- `docs/architecture.md` system overview

## Environment

Create `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

## Local setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000/host`.

## Supabase setup

1. Create a new Supabase project.
2. Run the SQL in `supabase/schema.sql`.
3. In Supabase Database Replication, confirm all six tables are enabled for Realtime.
4. Add the environment variables to `.env.local` and your deployment platform.

## Host flow

1. Open `/host`.
2. Enter four team names.
3. Click `Let's Play` to create the room.
4. Open `/game/[roomId]` on the projector.
5. Use the host buttons to run the match.

## Deployment

Vercel is the simplest deployment target.

1. Push the repository.
2. Import it into Vercel.
3. Add the three Supabase environment variables.
4. Deploy.

The host and projector clients will connect directly to Supabase Realtime after the first page load.

## Live event recommendations

- Test audio output on the host and projector machine before the event.
- Use a modern Chromium-based browser for best Web Audio behavior.
- Pre-open the host panel and projector display in separate windows/tabs.
- Keep one backup browser tab open to the same room.
- If you need custom survey prompts, edit `lib/game/question-bank.ts` before deployment.
