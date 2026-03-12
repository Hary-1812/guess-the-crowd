"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useState, useTransition } from "react";
import { ArrowRight, Crown, Siren, Sparkles, Swords, Trophy } from "lucide-react";

import { AnswerTile } from "@/components/answer-tile";
import { NeonPanel } from "@/components/neon-panel";
import { ScoreCard } from "@/components/score-card";
import { useRoomGame } from "@/hooks/use-room-game";
import { useSoundEffects } from "@/hooks/use-sound-effects";
import { formatStageLabel, roomUrl } from "@/lib/utils";
import type { ControlAction, GameSnapshot, TeamRecord } from "@/lib/game/types";

interface HostDashboardProps {
  roomId: string;
  initialSnapshot: GameSnapshot;
}

async function sendControl(roomId: string, action: ControlAction) {
  const response = await fetch(`/api/rooms/${roomId}/control`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(action),
  });

  if (!response.ok) {
    const payload = (await response.json()) as { error?: string };
    throw new Error(payload.error ?? "Control update failed");
  }
}

function ControlButton({
  label,
  tint,
  onClick,
  disabled,
  icon,
}: {
  label: string;
  tint: string;
  onClick: () => void;
  disabled?: boolean;
  icon?: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex min-h-14 items-center justify-center gap-2 rounded-2xl border px-4 text-sm font-semibold uppercase tracking-[0.2em] text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${tint}`}
    >
      {icon}
      {label}
    </button>
  );
}

export function HostDashboard({ roomId, initialSnapshot }: HostDashboardProps) {
  const { snapshot, refresh } = useRoomGame(roomId, initialSnapshot);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  useSoundEffects(snapshot.state.last_sound, snapshot.state.sound_nonce);

  const activeTeamId = snapshot.state.current_team_id;
  const strikeLimitReached = snapshot.currentTeams.some((team) => (snapshot.strikeCounts[team.id] ?? 0) >= 3);
  const tie = snapshot.currentTeams.length === 2 && snapshot.currentTeams[0].score === snapshot.currentTeams[1].score;

  function runAction(action: ControlAction) {
    startTransition(async () => {
      try {
        setError(null);
        await sendControl(roomId, action);
        await refresh();
      } catch (actionError) {
        setError(actionError instanceof Error ? actionError.message : "Action failed");
      }
    });
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.35fr_0.95fr]">
      <div className="space-y-6">
        <NeonPanel
          title="Game Controls"
          actions={
            <Link
              href={roomUrl(roomId)}
              target="_blank"
              className="rounded-full border border-cyan/40 bg-cyan/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-cyan"
            >
              Open Projector
            </Link>
          }
        >
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            <ControlButton
              label="Start Game"
              icon={<Sparkles size={16} />}
              tint="border-cyan/40 bg-cyan/10 hover:bg-cyan/20"
              onClick={() => runAction({ type: "start_game" })}
              disabled={isPending || snapshot.room.status !== "setup"}
            />
            <ControlButton
              label="Add Strike"
              icon={<Siren size={16} />}
              tint="border-red-400/40 bg-red-500/10 hover:bg-red-500/20"
              onClick={() => runAction({ type: "add_strike" })}
              disabled={isPending || !activeTeamId}
            />
            <ControlButton
              label="Steal Attempt"
              icon={<Swords size={16} />}
              tint="border-magenta/50 bg-magenta/10 hover:bg-magenta/20"
              onClick={() => runAction({ type: "start_steal_attempt" })}
              disabled={isPending || !strikeLimitReached || snapshot.state.status === "steal_active"}
            />
            <ControlButton
              label="Steal Success"
              tint="border-violet/50 bg-violet/20 hover:bg-violet/30"
              onClick={() => runAction({ type: "steal_success" })}
              disabled={isPending || snapshot.state.status !== "steal_active"}
            />
            <ControlButton
              label="Steal Failed"
              tint="border-red-400/40 bg-red-500/10 hover:bg-red-500/20"
              onClick={() => runAction({ type: "steal_failed" })}
              disabled={isPending || snapshot.state.status !== "steal_active"}
            />
            <ControlButton
              label="Go To Tie Breaker"
              icon={<ArrowRight size={16} />}
              tint="border-electric/50 bg-electric/10 hover:bg-electric/20"
              onClick={() => runAction({ type: "go_to_tiebreaker" })}
              disabled={isPending || !tie}
            />
            <ControlButton
              label="Complete Match"
              icon={<Trophy size={16} />}
              tint="border-cyan/40 bg-cyan/10 hover:bg-cyan/20"
              onClick={() => runAction({ type: "complete_match" })}
              disabled={isPending}
            />
            <ControlButton
              label="Advance Match"
              icon={<ArrowRight size={16} />}
              tint="border-electric/50 bg-electric/10 hover:bg-electric/20"
              onClick={() => runAction({ type: "advance_match" })}
              disabled={isPending || snapshot.state.status !== "match_complete" || snapshot.state.current_stage === "final"}
            />
            <ControlButton
              label="Declare Winner"
              icon={<Crown size={16} />}
              tint="border-gold/50 bg-gold/20 hover:bg-gold/30"
              onClick={() => runAction({ type: "declare_winner" })}
              disabled={isPending || snapshot.state.current_stage !== "final"}
            />
          </div>
          {error ? <p className="mt-4 text-sm text-red-300">{error}</p> : null}
        </NeonPanel>

        <NeonPanel title="Answer Reveal Buttons">
          <div className="grid gap-4">
            {snapshot.answers.map((answer) => (
              <AnswerTile
                key={answer.id}
                answer={answer}
                interactive
                onClick={() => runAction({ type: "reveal_answer", answerId: answer.id })}
              />
            ))}
          </div>
        </NeonPanel>
      </div>

      <div className="space-y-6">
        <NeonPanel title="Round Controls">
          <p className="text-xs uppercase tracking-[0.28em] text-white/60">{formatStageLabel(snapshot.question.stage_key)}</p>
          <h1 className="mt-3 text-3xl font-black text-white">{snapshot.question.prompt}</h1>
          <div className="mt-6 grid gap-4">
            {snapshot.currentTeams.map((team: TeamRecord) => (
              <ScoreCard
                key={team.id}
                team={team}
                strikes={snapshot.strikeCounts[team.id] ?? 0}
                active={team.id === activeTeamId}
                champion={team.id === snapshot.state.winner_team_id}
                onSelect={() => runAction({ type: "set_turn", teamId: team.id })}
              />
            ))}
          </div>
        </NeonPanel>

        <NeonPanel title="Scoreboard">
          <div className="space-y-3">
            {snapshot.teams.map((team) => (
              <div
                key={team.id}
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
              >
                <span className="text-lg font-semibold text-white">{team.name}</span>
                <span className="text-2xl font-black text-cyan">{team.score}</span>
              </div>
            ))}
          </div>
        </NeonPanel>
      </div>
    </div>
  );
}
