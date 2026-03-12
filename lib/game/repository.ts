import { randomUUID } from "crypto";

import { QUESTION_BANK } from "@/lib/game/question-bank";
import { getParticipantsForStage, getQuestionById, getQuestionForStage, toStrikeCountMap } from "@/lib/game/state";
import { createServerSupabase } from "@/lib/supabase/server";
import type {
  AnswerRecord,
  ControlAction,
  GameSnapshot,
  GameStateRecord,
  MatchStage,
  QuestionRecord,
  RoomRecord,
  StageKey,
  TeamRecord,
} from "@/lib/game/types";

function createRoomSlug() {
  return randomUUID().slice(0, 8).toUpperCase();
}

function getCurrentStageKey(state: GameStateRecord, question: QuestionRecord): StageKey {
  return question.stage_key;
}

async function fetchRoomBundle(roomId: string) {
  const supabase = createServerSupabase();

  const [{ data: room }, { data: teams }, { data: questions }, { data: answers }, { data: state }, { data: strikes }] =
    await Promise.all([
      supabase.from("rooms").select("*").eq("slug", roomId).returns<RoomRecord[]>().single(),
      supabase.from("teams").select("*").eq("room_id", roomId).order("created_at", { ascending: true }).returns<TeamRecord[]>(),
      supabase.from("questions").select("*").eq("room_id", roomId).order("sort_order", { ascending: true }).returns<QuestionRecord[]>(),
      supabase.from("answers").select("*").eq("room_id", roomId).order("sort_order", { ascending: true }).returns<AnswerRecord[]>(),
      supabase.from("game_state").select("*").eq("room_id", roomId).returns<GameStateRecord[]>().single(),
      supabase.from("strikes").select("team_id, count, stage_key").eq("room_id", roomId),
    ]);

  if (!room || !teams || !questions || !answers || !state) {
    throw new Error("Room not found or incomplete");
  }

  const currentQuestion = getQuestionById(questions, state.current_question_id);
  const strikeCounts = toStrikeCountMap(
    (strikes ?? []).filter((strike) => strike.stage_key === currentQuestion.stage_key),
  );
  const currentTeams = getParticipantsForStage(state.current_stage, teams, state);
  const winner = teams.find((team) => team.id === state.winner_team_id) ?? null;

  return {
    supabase,
    room,
    teams,
    questions,
    answers,
    state,
    currentQuestion,
    strikeCounts,
    currentTeams,
    winner,
  };
}

export async function getRoomSnapshot(roomId: string): Promise<GameSnapshot> {
  const bundle = await fetchRoomBundle(roomId);

  return {
    room: bundle.room,
    state: bundle.state,
    teams: bundle.teams,
    currentTeams: bundle.currentTeams,
    question: bundle.currentQuestion,
    answers: bundle.answers.filter((answer) => answer.question_id === bundle.currentQuestion.id),
    strikeCounts: bundle.strikeCounts,
    winner: bundle.winner,
  };
}

export async function createRoom(teamNames: string[]) {
  const supabase = createServerSupabase();
  const roomId = createRoomSlug();

  const roomInsert = await supabase
    .from("rooms")
    .insert({ slug: roomId, status: "setup" })
    .select("*")
    .returns<RoomRecord[]>()
    .single();

  if (!roomInsert.data) {
    throw new Error(roomInsert.error?.message ?? "Failed to create room");
  }

  const teamsPayload = teamNames.map((name, index) => ({
    room_id: roomId,
    name,
    seed: ["A", "B", "C", "D"][index],
    score: 0,
  }));

  const teamsInsert = await supabase.from("teams").insert(teamsPayload).select("*").returns<TeamRecord[]>();

  if (!teamsInsert.data) {
    throw new Error(teamsInsert.error?.message ?? "Failed to create teams");
  }

  const questionPayload = QUESTION_BANK.map((question, index) => ({
    room_id: roomId,
    stage_key: question.stageKey,
    prompt: question.prompt,
    sort_order: index,
  }));

  const questionsInsert = await supabase
    .from("questions")
    .insert(questionPayload)
    .select("*")
    .returns<QuestionRecord[]>();

  if (!questionsInsert.data) {
    throw new Error(questionsInsert.error?.message ?? "Failed to create questions");
  }

  const questionByStage = new Map(questionsInsert.data.map((question) => [question.stage_key, question]));
  const answersPayload = QUESTION_BANK.flatMap((question) =>
    question.answers.map((answer, index) => ({
      room_id: roomId,
      question_id: questionByStage.get(question.stageKey)?.id,
      label: answer.label,
      points: answer.points,
      sort_order: index,
    })),
  );

  const answersInsert = await supabase.from("answers").insert(answersPayload);

  if (answersInsert.error) {
    throw new Error(answersInsert.error.message);
  }

  const openingQuestion = questionByStage.get("semi_final_1");
  const openingTeam = teamsInsert.data.find((team) => team.seed === "A");

  if (!openingQuestion || !openingTeam) {
    throw new Error("Initial stage bootstrap failed");
  }

  const stateInsert = await supabase.from("game_state").insert({
    room_id: roomId,
    status: "setup",
    current_stage: "semi_final_1",
    current_question_id: openingQuestion.id,
    current_team_id: openingTeam.id,
    round_owner_team_id: null,
    steal_team_id: null,
    round_points: 0,
    last_sound: "none",
    sound_nonce: Date.now(),
  });

  if (stateInsert.error) {
    throw new Error(stateInsert.error.message);
  }

  return roomId;
}

function pickWinnerForStage(stage: MatchStage, teams: TeamRecord[], state: GameStateRecord) {
  const participants = getParticipantsForStage(stage, teams, state).sort((a, b) => b.score - a.score);
  const [first, second] = participants;

  if (!first || !second) {
    throw new Error("Not enough teams in match");
  }

  if (first.score === second.score) {
    return null;
  }

  return first;
}

async function updateScores(roomId: string, updates: Array<{ id: string; score: number }>) {
  const supabase = createServerSupabase();
  await Promise.all(
    updates.map((update) =>
      supabase.from("teams").update({ score: update.score }).eq("id", update.id).eq("room_id", roomId),
    ),
  );
}

export async function handleControlAction(roomId: string, action: ControlAction) {
  const bundle = await fetchRoomBundle(roomId);
  const { supabase, teams, answers, state, currentQuestion, currentTeams, strikeCounts } = bundle;

  async function patchState(patch: Partial<GameStateRecord>) {
    const { error } = await supabase
      .from("game_state")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", state.id)
      .eq("room_id", roomId);

    if (error) {
      throw new Error(error.message);
    }
  }

  if (action.type === "start_game") {
    await Promise.all([
      supabase.from("rooms").update({ status: "live" }).eq("slug", roomId),
      patchState({
        status: "live",
        last_sound: "start",
        sound_nonce: Date.now(),
      }),
    ]);

    return;
  }

  if (action.type === "set_turn") {
    await patchState({ current_team_id: action.teamId });
    return;
  }

  if (action.type === "reveal_answer") {
    const answer = answers.find((item) => item.id === action.answerId);

    if (!answer || answer.question_id !== currentQuestion.id || answer.revealed_at) {
      return;
    }

    const holdingTeamId = state.round_owner_team_id ?? state.current_team_id;
    const holdingTeam = teams.find((team) => team.id === holdingTeamId);

    if (!holdingTeam) {
      throw new Error("No active team selected");
    }

    const { error } = await supabase
      .from("answers")
      .update({ revealed_at: new Date().toISOString() })
      .eq("id", answer.id)
      .eq("room_id", roomId);

    if (error) {
      throw new Error(error.message);
    }

    await updateScores(roomId, [{ id: holdingTeam.id, score: holdingTeam.score + answer.points }]);
    await patchState({
      round_owner_team_id: holdingTeam.id,
      round_points: state.round_points + answer.points,
      status: "live",
      last_sound: "correct",
      sound_nonce: Date.now(),
    });
    return;
  }

  if (action.type === "add_strike") {
    const currentTeamId = state.current_team_id;

    if (!currentTeamId) {
      throw new Error("No team turn is active");
    }

    const count = (strikeCounts[currentTeamId] ?? 0) + 1;
    const stageKey = getCurrentStageKey(state, currentQuestion);
    const { error } = await supabase.from("strikes").insert({
      room_id: roomId,
      team_id: currentTeamId,
      count,
      stage_key: stageKey,
    });

    if (error) {
      throw new Error(error.message);
    }

    const opposingTeam = currentTeams.find((team) => team.id !== currentTeamId);
    await patchState({
      status: count >= 3 ? "steal_pending" : "live",
      steal_team_id: count >= 3 ? opposingTeam?.id ?? null : null,
      last_sound: "strike",
      sound_nonce: Date.now(),
    });
    return;
  }

  if (action.type === "start_steal_attempt") {
    await patchState({
      status: "steal_active",
      current_team_id: state.steal_team_id,
      last_sound: "steal",
      sound_nonce: Date.now(),
    });
    return;
  }

  if (action.type === "steal_success") {
    const stealTeam = teams.find((team) => team.id === state.steal_team_id);
    const ownerTeam = teams.find((team) => team.id === state.round_owner_team_id);

    if (!stealTeam) {
      throw new Error("Missing steal team");
    }

    const scoreUpdates = [{ id: stealTeam.id, score: stealTeam.score + state.round_points }];

    if (ownerTeam) {
      scoreUpdates.push({ id: ownerTeam.id, score: ownerTeam.score - state.round_points });
    }

    await updateScores(roomId, scoreUpdates);
    await patchState({
      round_owner_team_id: stealTeam.id,
      current_team_id: stealTeam.id,
      status: "match_complete",
      last_sound: "correct",
      sound_nonce: Date.now(),
    });
    return;
  }

  if (action.type === "steal_failed") {
    await patchState({
      current_team_id: state.round_owner_team_id,
      status: "match_complete",
      steal_team_id: null,
      last_sound: "strike",
      sound_nonce: Date.now(),
    });
    return;
  }

  if (action.type === "complete_match") {
    const winner = pickWinnerForStage(state.current_stage, teams, state);

    if (!winner) {
      return;
    }

    const patch: Partial<GameStateRecord> = {
      status: "match_complete",
      last_sound: "none",
      sound_nonce: Date.now(),
    };

    if (state.current_stage === "semi_final_1") {
      patch.sf1_winner_team_id = winner.id;
    } else if (state.current_stage === "semi_final_2") {
      patch.sf2_winner_team_id = winner.id;
    } else {
      patch.winner_team_id = winner.id;
    }

    await patchState(patch);
    return;
  }

  if (action.type === "go_to_tiebreaker") {
    const tieBreakerQuestion = getQuestionForStage(bundle.questions, state.current_stage, true);
    const participants = getParticipantsForStage(state.current_stage, teams, state);
    await patchState({
      current_question_id: tieBreakerQuestion.id,
      current_team_id: participants[0]?.id ?? null,
      round_owner_team_id: null,
      steal_team_id: null,
      round_points: 0,
      status: "live",
      last_sound: "start",
      sound_nonce: Date.now(),
    });
    return;
  }

  if (action.type === "advance_match") {
    if (state.current_stage === "semi_final_1") {
      const nextQuestion = getQuestionForStage(bundle.questions, "semi_final_2");
      const nextTeams = teams.filter((team) => team.seed === "C" || team.seed === "D");

      await patchState({
        current_stage: "semi_final_2",
        current_question_id: nextQuestion.id,
        current_team_id: nextTeams[0]?.id ?? null,
        round_owner_team_id: null,
        steal_team_id: null,
        round_points: 0,
        status: "live",
        last_sound: "start",
        sound_nonce: Date.now(),
      });
      return;
    }

    if (state.current_stage === "semi_final_2") {
      const finalists = teams.filter(
        (team) => team.id === state.sf1_winner_team_id || team.id === state.sf2_winner_team_id,
      );
      const nextQuestion = getQuestionForStage(bundle.questions, "final");

      await updateScores(
        roomId,
        finalists.map((team) => ({ id: team.id, score: 0 })),
      );

      await patchState({
        current_stage: "final",
        current_question_id: nextQuestion.id,
        current_team_id: finalists[0]?.id ?? null,
        round_owner_team_id: null,
        steal_team_id: null,
        round_points: 0,
        status: "live",
        last_sound: "start",
        sound_nonce: Date.now(),
      });
      return;
    }

    return;
  }

  if (action.type === "declare_winner") {
    const winner = pickWinnerForStage("final", teams, state);

    if (!winner) {
      throw new Error("Final is tied; use the tie breaker first");
    }

    await Promise.all([
      supabase.from("rooms").update({ status: "finished" }).eq("slug", roomId),
      patchState({
        status: "finished",
        winner_team_id: winner.id,
        last_sound: "victory",
        sound_nonce: Date.now(),
      }),
    ]);
  }
}
