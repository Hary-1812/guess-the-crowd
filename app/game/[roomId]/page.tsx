import { notFound } from "next/navigation";

import { AudienceBoard } from "@/components/audience-board";
import { getRoomSnapshot } from "@/lib/game/repository";

export default async function AudiencePage({
  params,
}: {
  params: Promise<{ roomId: string }>;
}) {
  const { roomId } = await params;

  try {
    const snapshot = await getRoomSnapshot(roomId);

    return (
      <div className="mx-auto max-w-7xl space-y-6 pb-10">
        <AudienceBoard roomId={roomId} initialSnapshot={snapshot} />
      </div>
    );
  } catch {
    notFound();
  }
}
