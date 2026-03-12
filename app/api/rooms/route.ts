import { NextResponse } from "next/server";

import { createRoom } from "@/lib/game/repository";

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as { teamNames?: string[] };
    const teamNames = payload.teamNames?.map((name) => name.trim()).filter(Boolean) ?? [];

    if (teamNames.length !== 4) {
      return NextResponse.json({ error: "Exactly 4 team names are required." }, { status: 400 });
    }

    const roomId = await createRoom(teamNames);
    return NextResponse.json({ roomId });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create room" },
      { status: 500 },
    );
  }
}
