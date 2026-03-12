import { cn } from "@/lib/utils";
import type { TeamRecord } from "@/lib/game/types";

interface ScoreCardProps {
  team: TeamRecord;
  strikes: number;
  active?: boolean;
  champion?: boolean;
  onSelect?: () => void;
}

export function ScoreCard({ team, strikes, active, champion, onSelect }: ScoreCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "rounded-3xl border p-5 text-left transition",
        champion
          ? "border-gold/80 bg-gold/10 shadow-[0_0_35px_rgba(255,200,87,0.28)]"
          : active
            ? "border-cyan/70 bg-cyan/10 shadow-tile"
            : "border-white/10 bg-white/5",
        onSelect ? "cursor-pointer" : "cursor-default",
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-white/60">Team {team.seed}</p>
          <h3 className="text-2xl font-bold text-white">{team.name}</h3>
        </div>
        <div className="text-right">
          <p className="text-xs uppercase tracking-[0.24em] text-white/60">Score</p>
          <p className="text-4xl font-black text-cyan">{team.score}</p>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-2">
        {[1, 2, 3].map((index) => (
          <span
            key={index}
            className={cn(
              "inline-flex h-10 w-10 items-center justify-center rounded-full border text-xl font-black",
              index <= strikes ? "border-red-400 bg-red-500/20 text-red-300" : "border-white/10 text-white/20",
            )}
          >
            X
          </span>
        ))}
      </div>
    </button>
  );
}
