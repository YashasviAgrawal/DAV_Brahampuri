"use client";
import { useState } from "react";
import { cn } from "@/lib/utils";

/** Round photo of a person, or their initials when there's no photo. */
export function Avatar({ src, name, className = "h-12 w-12" }: { src?: string; name: string; className?: string }) {
  const [failed, setFailed] = useState(!src);
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";
  if (failed)
    return (
      <span className={cn("inline-flex shrink-0 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700", className)} aria-hidden>
        {initials}
      </span>
    );
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={name} className={cn("shrink-0 rounded-full object-cover ring-2 ring-brand-100", className)} loading="lazy" onError={() => setFailed(true)} />;
}
