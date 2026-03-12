export type StageKey =
  | "semi_final_1"
  | "semi_final_1_tiebreaker"
  | "semi_final_2"
  | "semi_final_2_tiebreaker"
  | "final"
  | "final_tiebreaker";

export type MatchStage = "semi_final_1" | "semi_final_2" | "final";

export type StageStatus =
  | "setup"
  | "live"
  | "steal_pending"
  | "steal_active"
  | "match_complete"
  | "finished";

export type SoundCue = "start" | "correct" | "strike" | "steal" | "victory" | "none";

export type ControlAction =
  | { type: "start_game" }
  | { type: "set_turn"; teamId: string }
  | { type: "reveal_answer"; answerId: string }
  | { type: "add_strike" }
  | { type: "start_steal_attempt" }
  | { type: "steal_success" }
  | { type: "steal_failed" }
  | { type: "complete_match" }
  | { type: "go_to_tiebreaker" }
  | { type: "advance_match" }
  | { type: "declare_winner" };

export interface TeamRecord {
  id: string;
  room_id: string;
  name: string;
  seed: "A" | "B" | "C" | "D";
  score: number;
  created_at: string;
}

export interface QuestionRecord {
  id: string;
  room_id: string;
  stage_key: StageKey;
  prompt: string;
  sort_order: number;
  created_at: string;
}

export interface AnswerRecord {
  id: string;
  room_id: string;
  question_id: string;
  label: string;
  points: number;
  sort_order: number;
  revealed_at: string | null;
  created_at: string;
}

export interface GameStateRecord {
  id: string;
  room_id: string;
  status: StageStatus;
  current_stage: MatchStage;
  current_question_id: string;
  current_team_id: string | null;
  round_owner_team_id: string | null;
  steal_team_id: string | null;
  round_points: number;
  sf1_winner_team_id: string | null;
  sf2_winner_team_id: string | null;
  winner_team_id: string | null;
  last_sound: SoundCue;
  sound_nonce: number;
  created_at: string;
  updated_at: string;
}

export interface StrikeRecord {
  id: string;
  room_id: string;
  team_id: string;
  stage_key: StageKey;
  count: number;
  created_at: string;
}

export interface RoomRecord {
  id: string;
  slug: string;
  status: "setup" | "live" | "finished";
  created_at: string;
}

export interface GameSnapshot {
  room: RoomRecord;
  state: GameStateRecord;
  teams: TeamRecord[];
  currentTeams: TeamRecord[];
  question: QuestionRecord;
  answers: AnswerRecord[];
  strikeCounts: Record<string, number>;
  winner: TeamRecord | null;
}
