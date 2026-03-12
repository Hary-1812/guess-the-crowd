"use client";

import { useEffect, useMemo, useState } from "react";

import { createBrowserSupabase } from "@/lib/supabase/client";
import type { GameSnapshot } from "@/lib/game/types";

export function useRoomGame(roomId: string, initialSnapshot: GameSnapshot) {
  const [snapshot, setSnapshot] = useState(initialSnapshot);
  const [loading, setLoading] = useState(false);
  const supabase = useMemo(() => createBrowserSupabase(), []);

  async function refresh() {
    setLoading(true);
    try {
      const response = await fetch(`/api/rooms/${roomId}`, { cache: "no-store" });
      if (!response.ok) {
        return;
      }
      const data = (await response.json()) as GameSnapshot;
      setSnapshot(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setSnapshot(initialSnapshot);
  }, [initialSnapshot]);

  useEffect(() => {
    const channel = supabase
      .channel(`room:${roomId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "game_state", filter: `room_id=eq.${roomId}` },
        refresh,
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "teams", filter: `room_id=eq.${roomId}` },
        refresh,
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "answers", filter: `room_id=eq.${roomId}` },
        refresh,
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "strikes", filter: `room_id=eq.${roomId}` },
        refresh,
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [roomId, supabase]);

  return { snapshot, loading, refresh };
}
