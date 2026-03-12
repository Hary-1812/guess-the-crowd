import type { PropsWithChildren, ReactNode } from "react";

import { cn } from "@/lib/utils";

interface NeonPanelProps extends PropsWithChildren {
  title?: string;
  actions?: ReactNode;
  className?: string;
}

export function NeonPanel({ title, actions, className, children }: NeonPanelProps) {
  return (
    <section
      className={cn(
        "rounded-3xl border border-white/10 bg-white/5 p-5 shadow-neon backdrop-blur-xl",
        className,
      )}
    >
      {(title || actions) && (
        <div className="mb-4 flex items-center justify-between gap-4">
          {title ? <h2 className="text-lg font-semibold uppercase tracking-[0.28em] text-cyan">{title}</h2> : <span />}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}
