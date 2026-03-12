import { NextResponse } from "next/server";

import { getRoomSnapshot } from "@/lib/game/repository";

export async function GET(_: Request, { params }: { params: Promise<{ roomId: string }> }) {
  try {
    const { roomId } = await params;
    const snapshot = await getRoomSnapshot(roomId);
    return NextResponse.json(snapshot);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load room" },
      { status: 500 },
    );
  }
}
