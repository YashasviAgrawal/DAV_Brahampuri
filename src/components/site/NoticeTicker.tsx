import Link from "next/link";
import { Megaphone } from "lucide-react";

export function NoticeTicker({ notices }: { notices: { id: number; title: string; link: string }[] }) {
  if (!notices.length) return null;
  const loop = [...notices, ...notices];
  return (
    <div className="border-y border-brand-100 bg-brand-50">
      <div className="container-x flex items-center gap-4">
        <span className="flex shrink-0 items-center gap-2 bg-brand-500 px-4 py-3 text-xs font-bold uppercase tracking-widest text-white">
          <Megaphone className="h-4 w-4" /> Notices
        </span>
        <div className="relative flex-1 overflow-hidden">
          <div className="flex w-max animate-marquee gap-12 hover:[animation-play-state:paused]">
            {loop.map((n, i) => (
              <Link key={`${n.id}-${i}`} href={n.link || "/news"} className="flex items-center gap-3 whitespace-nowrap text-sm font-medium text-ink-800 hover:text-brand-700">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-500" /> {n.title}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
