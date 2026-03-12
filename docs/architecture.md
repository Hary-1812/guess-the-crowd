# Guess The Crowd Architecture

## Runtime

- `Next.js App Router` renders the host panel, projector display, and API routes.
- `Supabase Postgres` stores room-scoped game state, seeded questions, scores, answer reveal state, and strike history.
- `Supabase Realtime` pushes table changes to both active screens.
- `Web Audio API` synthesizes short cue sounds in the browser from the latest `game_state.last_sound` event.

## Views

- `/host`
  - creates a room
  - controls match state through `POST /api/rooms/[roomId]/control`
  - subscribes to the same room snapshot as the projector
- `/game/[roomId]`
  - renders a projector-safe audience board
  - updates live through table subscriptions without reloads

## Data flow

1. Host creates a room from `/host`.
2. `POST /api/rooms` inserts one row in `rooms`, four rows in `teams`, six room-specific `questions`, related `answers`, and one `game_state`.
3. Host actions call the control route.
4. Control logic updates `answers`, `teams`, `strikes`, and `game_state`.
5. Realtime subscriptions detect row changes and both clients refetch `/api/rooms/[roomId]`.
6. The refreshed snapshot drives UI, scoreboards, strike indicators, current turn, and sound playback.

## Match engine

- Tournament order: `Semi Final 1 -> Semi Final 2 -> Final`
- Tie breakers swap `current_question_id` to the stage-specific tiebreaker prompt.
- Steal success transfers `round_points` from the original holder to the stealing team.
- Final progression resets finalist scores to `0` before the final question starts.

## Operational notes

- Writes are performed server-side using the Supabase service role key.
- Reads and Realtime subscriptions use the public anon key with read-only RLS policies.
- For stricter event security, add a host PIN or signed session before production deployment.
