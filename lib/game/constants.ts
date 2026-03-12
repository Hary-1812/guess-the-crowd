import type { MatchStage, StageKey } from "@/lib/game/types";

export const MATCH_STAGE_ORDER: MatchStage[] = ["semi_final_1", "semi_final_2", "final"];

export const MATCH_PARTICIPANTS: Record<MatchStage, Array<"A" | "B" | "C" | "D">> = {
  semi_final_1: ["A", "B"],
  semi_final_2: ["C", "D"],
  final: ["A", "C"],
};

export const STAGE_TO_QUESTION_KEYS: Record<MatchStage, { primary: StageKey; tiebreaker: StageKey }> = {
  semi_final_1: { primary: "semi_final_1", tiebreaker: "semi_final_1_tiebreaker" },
  semi_final_2: { primary: "semi_final_2", tiebreaker: "semi_final_2_tiebreaker" },
  final: { primary: "final", tiebreaker: "final_tiebreaker" },
};
