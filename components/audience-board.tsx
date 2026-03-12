"use client";

import { Crown } from "lucide-react";

import { AnswerTile } from "@/components/answer-tile";
import { NeonPanel } from "@/components/neon-panel";
import { ScoreCard } from "@/components/score-card";
import { useRoomGame } from "@/hooks/use-room-game";
import { useSoundEffects } from "@/hooks/use-sound-effects";
import { formatStageLabel } from "@/lib/utils";
import type { GameSnapshot } from "@/lib/game/types";

interface AudienceBoardProps {
  roomId: string;
  initialSnapshot: GameSnapshot;
}

export function AudienceBoard({ roomId, initialSnapshot }: AudienceBoardProps) {
  const { snapshot } = useRoomGame(roomId, initialSnapshot);
  useSoundEffects(snapshot.state.last_sound, snapshot.state.sound_nonce);

  return (
    <div className="space-y-8">
      <section className="rounded-[2rem] border border-cyan/20 bg-white/5 p-8 text-center shadow-neon backdrop-blur-xl">
        <p className="text-sm uppercase tracking-[0.38em] text-cyan">{formatStageLabel(snapshot.question.stage_key)}</p>
        <h1 className="mx-auto mt-4 max-w-5xl text-4xl font-black leading-tight text-white md:text-6xl">
          {snapshot.question.prompt}
        </h1>
        {snapshot.winner ? (
          <div className="mt-6 inline-flex items-center gap-3 rounded-full border border-gold/50 bg-gold/10 px-6 py-3 text-gold">
            <Crown size={20} />
            <span className="text-lg font-bold uppercase tracking-[0.26em]">
              Champion {snapshot.winner.name}
            </span>
          </div>
        ) : null}
      </section>

      <div className="grid gap-5">
        {snapshot.answers.map((answer) => (
          <AnswerTile key={answer.id} answer={answer} />
        ))}
      </div>

      <NeonPanel title="Live Scoreboard">
        <div className="grid gap-4 lg:grid-cols-2">
          {snapshot.currentTeams.map((team) => (
            <ScoreCard
              key={team.id}
              team={team}
              strikes={snapshot.strikeCounts[team.id] ?? 0}
              active={team.id === snapshot.state.current_team_id}
              champion={team.id === snapshot.state.winner_team_id}
            />
          ))}
        </div>
      </NeonPanel>
    </div>
  );
}
