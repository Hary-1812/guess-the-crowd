import type { Metadata } from "next";

import "@/app/globals.css";

export const metadata: Metadata = {
  title: "Guess The Crowd",
  description: "Realtime live event survey game built with Next.js and Supabase.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <main className="min-h-screen px-4 py-8 md:px-8 lg:px-10">{children}</main>
      </body>
    </html>
  );
}
