"use client";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function Logo({ logoUrl, name, place, light = false }: { logoUrl: string; name: string; place?: string; light?: boolean }) {
  const [failed, setFailed] = useState(!logoUrl);
  return (
    <span className="flex items-center gap-3">
      {failed ? (
        <span className="flex h-12 w-[4.5rem] flex-col items-center justify-center rounded-lg bg-ink-100 leading-none ring-1 ring-ink-200">
          <span className="font-sans text-xl font-extrabold tracking-tight text-brand-500">D.A.V.</span>
          <span className="mt-0.5 font-sans text-[6px] font-semibold uppercase tracking-wider text-brand-600">Group of Schools</span>
        </span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logoUrl} alt={`${name} logo`} className="h-12 w-auto rounded-lg" onError={() => setFailed(true)} />
      )}
      {place !== undefined && <span className="hidden leading-tight sm:block">
        <span className={cn("block font-display text-lg font-bold", light ? "text-white" : "text-ink-900")}>{name}</span>
        <span className={cn("block text-xs font-medium uppercase tracking-[0.18em]", light ? "text-brand-200" : "text-brand-600")}>{place}</span>
      </span>}
    </span>
  );
}
