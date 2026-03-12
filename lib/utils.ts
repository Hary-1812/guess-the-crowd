import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatStageLabel(stage: string) {
  switch (stage) {
    case "semi_final_1":
      return "Semi Final 1";
    case "semi_final_1_tiebreaker":
      return "Semi Final 1 Tie Breaker";
    case "semi_final_2":
      return "Semi Final 2";
    case "semi_final_2_tiebreaker":
      return "Semi Final 2 Tie Breaker";
    case "final":
      return "Final";
    case "final_tiebreaker":
      return "Final Tie Breaker";
    default:
      return stage;
  }
}

export function roomUrl(roomId: string) {
  return `/game/${roomId}`;
}
