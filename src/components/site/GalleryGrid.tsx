"use client";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { SafeImage } from "./SafeImage";
import { cn } from "@/lib/utils";

type Photo = { id: number; url: string; thumbUrl: string; caption: string; album: string };

export function GalleryGrid({ photos, showFilters = true }: { photos: Photo[]; showFilters?: boolean }) {
  const albums = useMemo(() => ["All", ...Array.from(new Set(photos.map((p) => p.album)))], [photos]);
  const [album, setAlbum] = useState("All");
  const [open, setOpen] = useState<number | null>(null);
  const shown = album === "All" ? photos : photos.filter((p) => p.album === album);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((o) => (o === null ? o : (o + 1) % shown.length));
      if (e.key === "ArrowLeft") setOpen((o) => (o === null ? o : (o - 1 + shown.length) % shown.length));
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, shown.length]);

  if (!photos.length) return <p className="text-center text-ink-500">Photos will appear here soon.</p>;
  const current = open !== null ? shown[open] : null;

  return (
    <>
      {showFilters && albums.length > 2 && (
        <div className="no-scrollbar mb-8 flex gap-2 overflow-x-auto pb-1 md:justify-center">
          {albums.map((a) => (
            <button key={a} onClick={() => setAlbum(a)} className={cn("whitespace-nowrap rounded-full px-5 py-2 text-sm font-semibold transition", a === album ? "bg-brand-500 text-white shadow" : "bg-white text-ink-600 ring-1 ring-ink-200 hover:text-brand-600")}>
              {a}
            </button>
          ))}
        </div>
      )}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
        {shown.map((p, k) => (
          <button key={p.id} onClick={() => setOpen(k)} className="group relative aspect-square overflow-hidden rounded-2xl bg-ink-100 text-left">
            <SafeImage src={p.thumbUrl || p.url} alt={p.caption || p.album} className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
            <span className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
            <span className="absolute inset-x-0 bottom-0 translate-y-2 p-4 text-sm font-semibold text-white opacity-0 transition group-hover:translate-y-0 group-hover:opacity-100">
              {p.caption || p.album}
            </span>
          </button>
        ))}
      </div>

      {current && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/95 p-4" role="dialog" aria-modal="true" onClick={() => setOpen(null)}>
          <button className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20" aria-label="Close"><X className="h-6 w-6" /></button>
          <button className="absolute left-3 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 md:left-8" aria-label="Previous" onClick={(e) => { e.stopPropagation(); setOpen((open! - 1 + shown.length) % shown.length); }}>
            <ChevronLeft className="h-7 w-7" />
          </button>
          <figure className="max-h-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <SafeImage src={current.url} alt={current.caption} loading="eager" className="max-h-[80vh] w-auto rounded-xl object-contain" />
            <figcaption className="mt-3 text-center text-sm text-ink-300">{current.caption} <span className="text-ink-500">· {current.album}</span></figcaption>
          </figure>
          <button className="absolute right-3 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 md:right-8" aria-label="Next" onClick={(e) => { e.stopPropagation(); setOpen((open! + 1) % shown.length); }}>
            <ChevronRight className="h-7 w-7" />
          </button>
        </div>
      )}
    </>
  );
}
