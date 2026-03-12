import Link from "next/link";
import { MonitorPlay, RadioTower, Zap } from "lucide-react";

import { NeonPanel } from "@/components/neon-panel";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <section className="rounded-[2rem] border border-white/10 bg-white/5 px-8 py-14 shadow-neon backdrop-blur-xl md:px-12">
        <p className="text-sm uppercase tracking-[0.42em] text-cyan">Realtime Symposium Game</p>
        <h1 className="mt-5 max-w-4xl text-5xl font-black leading-tight text-white md:text-7xl">
          Futuristic survey-show gameplay for the projector and the host desk.
        </h1>
        <p className="mt-6 max-w-3xl text-lg text-white/72">
          Host-controlled, audience-facing, and synced live through Supabase Realtime. Built for quick operation during college events.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            href="/host"
            className="rounded-full border border-cyan/40 bg-cyan/15 px-6 py-4 text-sm font-bold uppercase tracking-[0.28em] text-cyan"
          >
            Launch Host Panel
          </Link>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <NeonPanel title="Host Controlled">
          <MonitorPlay className="text-cyan" />
          <p className="mt-4 text-white/75">
            Reveal answers, issue strikes, resolve steals, advance the bracket, and declare the champion with minimal clicks.
          </p>
        </NeonPanel>
        <NeonPanel title="Realtime Sync">
          <RadioTower className="text-magenta" />
          <p className="mt-4 text-white/75">
            Projector and host views subscribe to the same room state and update instantly with no manual refresh.
          </p>
        </NeonPanel>
        <NeonPanel title="Showtime UI">
          <Zap className="text-gold" />
          <p className="mt-4 text-white/75">
            Neon gradients, glowing tiles, animated reveals, and synth effects designed to read clearly on a large screen.
          </p>
        </NeonPanel>
      </div>
    </div>
  );
}
