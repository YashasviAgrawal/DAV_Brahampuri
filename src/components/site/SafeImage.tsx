"use client";
import { useState } from "react";
import { cn } from "@/lib/utils";

/** Plain <img> that falls back to a branded tile if the picture can't load. */
export function SafeImage({ src, alt, className, loading = "lazy" }: { src: string; alt: string; className?: string; loading?: "lazy" | "eager" }) {
  const [failed, setFailed] = useState(!src);
  if (failed) {
    return (
      <div className={cn("flex items-center justify-center bg-gradient-to-br from-brand-400 via-brand-500 to-brand-700 text-white", className)} role="img" aria-label={alt}>
        <span className="font-sans text-2xl font-extrabold tracking-tight opacity-90">D.A.V.</span>
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className} loading={loading} onError={() => setFailed(true)} />;
}
