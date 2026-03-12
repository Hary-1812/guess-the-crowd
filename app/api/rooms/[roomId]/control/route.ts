import { NextResponse } from "next/server";

import { handleControlAction } from "@/lib/game/repository";
import type { ControlAction } from "@/lib/game/types";

export async function POST(request: Request, { params }: { params: Promise<{ roomId: string }> }) {
  try {
    const { roomId } = await params;
    const action = (await request.json()) as ControlAction;
    await handleControlAction(roomId, action);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update room" },
      { status: 500 },
    );
  }
}
