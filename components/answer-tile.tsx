import { cn } from "@/lib/utils";
import type { AnswerRecord } from "@/lib/game/types";

interface AnswerTileProps {
  answer: AnswerRecord;
  onClick?: () => void;
  interactive?: boolean;
}

export function AnswerTile({ answer, onClick, interactive = false }: AnswerTileProps) {
  const revealed = Boolean(answer.revealed_at);

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!interactive || revealed}
      className={cn(
        "group relative flex min-h-20 w-full items-center justify-between overflow-hidden rounded-2xl border px-5 py-4 text-left transition duration-300",
        revealed
          ? "animate-flipIn border-cyan/60 bg-cyan/10 shadow-tile"
          : "border-white/10 bg-white/5 hover:border-electric/60 hover:bg-electric/10",
        interactive ? "cursor-pointer" : "cursor-default",
      )}
    >
      <div className="absolute inset-0 bg-[linear-gradient(110deg,transparent,rgba(255,255,255,0.12),transparent)] bg-[length:200%_100%] opacity-60 animate-sweep" />
      <span className="relative text-xl font-semibold uppercase tracking-[0.18em] text-white">
        {revealed ? answer.label : `${answer.sort_order + 1}. Hidden Answer`}
      </span>
      <span className="relative text-2xl font-black text-cyan">{revealed ? answer.points : "??"}</span>
    </button>
  );
}
