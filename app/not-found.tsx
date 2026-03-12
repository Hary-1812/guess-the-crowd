import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-3xl items-center justify-center">
      <div className="rounded-[2rem] border border-white/10 bg-white/5 p-10 text-center shadow-neon backdrop-blur-xl">
        <p className="text-sm uppercase tracking-[0.34em] text-cyan">Room Not Found</p>
        <h1 className="mt-4 text-4xl font-black text-white">This game room is unavailable.</h1>
        <Link
          href="/host"
          className="mt-8 inline-flex rounded-full border border-cyan/40 bg-cyan/15 px-6 py-3 text-sm font-bold uppercase tracking-[0.24em] text-cyan"
        >
          Go To Host
        </Link>
      </div>
    </div>
  );
}
