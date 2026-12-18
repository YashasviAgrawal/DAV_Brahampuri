"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { SafeImage } from "./SafeImage";
import { cn } from "@/lib/utils";

type Slide = { image: string; title: string; subtitle: string };

export function HeroSlider({ slides, admissionsOpen, session, schoolName }: { slides: Slide[]; admissionsOpen: boolean; session: string; schoolName: string }) {
  const [i, setI] = useState(0);
  const n = slides.length;
  const go = useCallback((d: number) => setI((x) => (x + d + n) % n), [n]);

  useEffect(() => {
    if (n < 2) return;
    const t = setInterval(() => go(1), 6000);
    return () => clearInterval(t);
  }, [go, n, i]);

  if (!n) return null;
  const s = slides[i];

  return (
    <section className="relative overflow-hidden bg-ink-950">
      {/* soft blurred background from the current slide */}
      <div className="absolute inset-0">
        {slides.map((sl, k) => (
          <div key={k} className={cn("absolute inset-0 transition-opacity duration-1000", k === i ? "opacity-100" : "opacity-0")}>
            <SafeImage src={sl.image} alt="" className="h-full w-full scale-110 object-cover opacity-30 blur-2xl" />
          </div>
        ))}
        <div className="absolute inset-0 bg-gradient-to-br from-ink-950 via-ink-950/90 to-brand-900/70" />
        <div className="absolute -left-32 bottom-0 h-96 w-96 rounded-full bg-brand-500/20 blur-3xl" />
      </div>

      <div className="container-x relative grid items-center gap-10 py-14 md:py-20 lg:grid-cols-[1.05fr_1fr] lg:py-24">
        <div key={i} className="animate-fade-up">
          {admissionsOpen && (
            <Link href="/admissions" className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-400/40 bg-brand-500/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-brand-200">
              <Sparkles className="h-3.5 w-3.5" /> Admissions open {session && `· ${session}`}
            </Link>
          )}
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-brand-400">{schoolName}</p>
          <h1 className="text-4xl font-bold leading-[1.1] text-white sm:text-5xl lg:text-6xl">{s.title}</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-300">{s.subtitle}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/admissions#enquire" className="btn btn-primary">
              Apply for Admission <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/about" className="btn btn-outline text-white">
              Discover DAV
            </Link>
          </div>
          {n > 1 && (
            <div className="mt-10 flex items-center gap-4">
              <button onClick={() => go(-1)} className="rounded-full border border-white/20 p-2.5 text-white transition hover:bg-white/10" aria-label="Previous slide">
                <ChevronLeft className="h-5 w-5" />
              </button>
              <div className="flex gap-2">
                {slides.map((_, k) => (
                  <button key={k} onClick={() => setI(k)} aria-label={`Slide ${k + 1}`} className={cn("h-1.5 rounded-full transition-all", k === i ? "w-10 bg-brand-500" : "w-4 bg-white/30 hover:bg-white/50")} />
                ))}
              </div>
              <button onClick={() => go(1)} className="rounded-full border border-white/20 p-2.5 text-white transition hover:bg-white/10" aria-label="Next slide">
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>

        <div className="relative mx-auto w-full max-w-lg">
          <div className="absolute -inset-4 rotate-3 rounded-[2.5rem] bg-gradient-to-br from-brand-500 to-brand-700 opacity-80" />
          <div className="relative aspect-square overflow-hidden rounded-[2rem] border-4 border-white/10 shadow-2xl">
            {slides.map((sl, k) => (
              <SafeImage key={k} src={sl.image} alt={sl.title} loading={k === 0 ? "eager" : "lazy"} className={cn("absolute inset-0 h-full w-full object-cover transition-all duration-1000", k === i ? "scale-100 opacity-100" : "scale-105 opacity-0")} />
            ))}
          </div>
          <div className="absolute -bottom-6 -left-4 hidden rounded-2xl bg-white px-5 py-4 shadow-xl sm:block">
            <p className="font-display text-2xl font-bold text-brand-600">Since 1993</p>
            <p className="text-xs font-medium text-ink-500">English medium · Co-ed</p>
          </div>
        </div>
      </div>
    </section>
  );
}
