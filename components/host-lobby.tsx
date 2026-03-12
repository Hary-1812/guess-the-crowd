"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { NeonPanel } from "@/components/neon-panel";

const DEFAULT_TEAMS = ["Team A", "Team B", "Team C", "Team D"];

export function HostLobby() {
  const router = useRouter();
  const [teamNames, setTeamNames] = useState(DEFAULT_TEAMS);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function updateTeam(index: number, value: string) {
    setTeamNames((current) => current.map((item, itemIndex) => (itemIndex === index ? value : item)));
  }

  function createGame() {
    startTransition(async () => {
      try {
        setError(null);
        const response = await fetch("/api/rooms", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ teamNames }),
        });

        const payload = (await response.json()) as { roomId?: string; error?: string };
        if (!response.ok || !payload.roomId) {
          throw new Error(payload.error ?? "Failed to create room");
        }

        router.push(`/host?room=${payload.roomId}`);
      } catch (createError) {
        setError(createError instanceof Error ? createError.message : "Failed to create room");
      }
    });
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <section className="rounded-[2rem] border border-white/10 bg-white/5 p-10 shadow-neon backdrop-blur-xl">
        <p className="text-sm uppercase tracking-[0.4em] text-cyan">Live Event Ready</p>
        <h1 className="mt-4 max-w-3xl text-5xl font-black leading-tight text-white">
          Guess The Crowd
        </h1>
        <p className="mt-4 max-w-3xl text-lg text-white/70">
          Build the room, open the projector display, and control every reveal, strike, steal, and winner announcement in realtime.
        </p>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <NeonPanel title="Game Setup">
          <div className="grid gap-4 md:grid-cols-2">
            {teamNames.map((name, index) => (
              <label key={index} className="space-y-2">
                <span className="text-xs uppercase tracking-[0.25em] text-white/60">Team {String.fromCharCode(65 + index)}</span>
                <input
                  value={name}
                  onChange={(event) => updateTeam(index, event.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-4 text-lg font-semibold text-white outline-none transition focus:border-cyan/60 focus:bg-cyan/5"
                />
              </label>
            ))}
          </div>

          <button
            type="button"
            onClick={createGame}
            disabled={isPending}
            className="mt-6 rounded-2xl border border-cyan/40 bg-cyan/15 px-6 py-4 text-sm font-bold uppercase tracking-[0.28em] text-cyan transition hover:bg-cyan/25 disabled:opacity-50"
          >
            Let&apos;s Play
          </button>
          {error ? <p className="mt-4 text-sm text-red-300">{error}</p> : null}
        </NeonPanel>

        <NeonPanel title="Host Workflow">
          <div className="space-y-4 text-white/75">
            <p>1. Start the room and open the audience link on the projector.</p>
            <p>2. Set the active team, reveal answers, and issue strikes as teams play.</p>
            <p>3. Trigger steal attempts, resolve the round, advance matches, and declare the champion.</p>
          </div>
          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/70">
            The projector link appears after room creation at <code>/game/[roomId]</code>.
          </div>
          <Link href="/" className="mt-6 inline-flex text-sm font-semibold uppercase tracking-[0.24em] text-cyan">
            Back to Landing
          </Link>
        </NeonPanel>
      </div>
    </div>
  );
}
