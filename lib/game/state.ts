import { STAGE_TO_QUESTION_KEYS } from "@/lib/game/constants";
import type {
  AnswerRecord,
  GameSnapshot,
  GameStateRecord,
  MatchStage,
  QuestionRecord,
  StageKey,
  TeamRecord,
} from "@/lib/game/types";

export function getParticipantsForStage(
  stage: MatchStage,
  teams: TeamRecord[],
  state: GameStateRecord,
) {
  if (stage === "semi_final_1") {
    return teams.filter((team) => team.seed === "A" || team.seed === "B");
  }

  if (stage === "semi_final_2") {
    return teams.filter((team) => team.seed === "C" || team.seed === "D");
  }

  return teams.filter(
    (team) => team.id === state.sf1_winner_team_id || team.id === state.sf2_winner_team_id,
  );
}

export function getQuestionForStage(
  questions: QuestionRecord[],
  stage: MatchStage,
  useTieBreaker = false,
) {
  const keys = STAGE_TO_QUESTION_KEYS[stage];
  const targetKey: StageKey = useTieBreaker ? keys.tiebreaker : keys.primary;
  const question = questions.find((item) => item.stage_key === targetKey);

  if (!question) {
    throw new Error(`Missing question for stage ${targetKey}`);
  }

  return question;
}

export function getQuestionById(questions: QuestionRecord[], questionId: string) {
  const question = questions.find((item) => item.id === questionId);

  if (!question) {
    throw new Error(`Missing question ${questionId}`);
  }

  return question;
}

export function toStrikeCountMap(strikes: Array<{ team_id: string; count: number }>) {
  return strikes.reduce<Record<string, number>>((acc, strike) => {
    acc[strike.team_id] = strike.count;
    return acc;
  }, {});
}

export function sumRevealedPoints(answers: AnswerRecord[]) {
  return answers.reduce((total, answer) => total + (answer.revealed_at ? answer.points : 0), 0);
}

export function resolveLeadingTeam(teams: TeamRecord[]) {
  const [first, second] = [...teams].sort((a, b) => b.score - a.score);

  if (!first || !second) {
    return { winner: first ?? null, tied: false };
  }

  return { winner: first, tied: first.score === second.score };
}

export function buildAudienceSummary(snapshot: GameSnapshot) {
  return {
    roomId: snapshot.room.slug,
    stage: snapshot.state.current_stage,
    question: snapshot.question.prompt,
    scores: snapshot.currentTeams.map((team) => ({ name: team.name, score: team.score })),
  };
}
