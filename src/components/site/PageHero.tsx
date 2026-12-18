import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function PageHero({ title, subtitle, crumb, image }: { title: string; subtitle?: string; crumb: string; image?: string }) {
  return (
    <section className="relative overflow-hidden bg-ink-900">
      {image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/85 to-brand-900/60" />
      <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-500/25 blur-3xl" />
      <div className="container-x relative py-16 md:py-24">
        <nav className="mb-4 flex items-center gap-1.5 text-xs font-medium text-ink-300" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-white">Home</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-brand-300">{crumb}</span>
        </nav>
        <h1 className="animate-fade-up text-4xl font-bold text-white md:text-5xl">{title}</h1>
        {subtitle && <p className="mt-4 max-w-2xl text-base text-ink-200 md:text-lg">{subtitle}</p>}
      </div>
    </section>
  );
}

export function SectionHeading({ eyebrow, title, intro, center = false, light = false }: { eyebrow: string; title: string; intro?: string; center?: boolean; light?: boolean }) {
  return (
    <div className={center ? "mx-auto mb-12 max-w-2xl text-center" : "mb-10 max-w-2xl"}>
      <span className={`eyebrow ${light ? "!text-brand-300" : ""}`}>{eyebrow}</span>
      <h2 className={`mt-3 text-3xl font-bold leading-tight md:text-4xl ${light ? "text-white" : "text-ink-900"}`}>{title}</h2>
      {intro && <p className={`mt-4 text-base leading-relaxed ${light ? "text-ink-300" : "text-ink-500"}`}>{intro}</p>}
    </div>
  );
}

export function Paragraphs({ text, className }: { text: string; className?: string }) {
  return (
    <div className={`prose-school ${className ?? ""}`}>
      {text.split(/\n\s*\n/).map((p, i) => (
        <p key={i} className="whitespace-pre-line">{p}</p>
      ))}
    </div>
  );
}
