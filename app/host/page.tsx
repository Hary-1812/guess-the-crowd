import { HostDashboard } from "@/components/host-dashboard";
import { HostLobby } from "@/components/host-lobby";
import { getRoomSnapshot } from "@/lib/game/repository";

export default async function HostPage({
  searchParams,
}: {
  searchParams: Promise<{ room?: string }>;
}) {
  const { room } = await searchParams;

  if (!room) {
    return <HostLobby />;
  }

  const snapshot = await getRoomSnapshot(room);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-neon backdrop-blur-xl">
        <p className="text-sm uppercase tracking-[0.34em] text-cyan">Host Room</p>
        <h1 className="mt-3 text-4xl font-black text-white">Control Panel {room}</h1>
      </header>
      <HostDashboard roomId={room} initialSnapshot={snapshot} />
    </div>
  );
}
