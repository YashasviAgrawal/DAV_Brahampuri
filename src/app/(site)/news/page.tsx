import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, MapPin, Pin } from "lucide-react";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { PageHero, SectionHeading } from "@/components/site/PageHero";
import { SafeImage } from "@/components/site/SafeImage";

export const metadata: Metadata = { title: "News & Events" };

export default async function NewsPage() {
  const [notices, events] = await Promise.all([
    prisma.notice.findMany({ where: { published: true }, orderBy: [{ pinned: "desc" }, { date: "desc" }] }),
    prisma.event.findMany({ where: { published: true }, orderBy: { date: "desc" } }),
  ]);
  const today = new Date(new Date().toDateString());
  const upcoming = events.filter((e) => e.date >= today).reverse();
  const past = events.filter((e) => e.date < today);

  const EventCard = ({ e }: { e: (typeof events)[number] }) => (
    <article className="card overflow-hidden">
      <SafeImage src={e.image} alt={e.title} className="aspect-[4/3] w-full object-cover" />
      <div className="p-6">
        <div className="flex flex-wrap gap-3 text-xs font-semibold text-brand-600">
          <span className="flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" /> {formatDate(e.date, { weekday: "short", day: "numeric", month: "long", year: "numeric" })}</span>
          <span className="flex items-center gap-1 text-ink-400"><MapPin className="h-3.5 w-3.5" /> {e.location}</span>
        </div>
        <h3 className="mt-2 font-sans text-lg font-bold text-ink-900">{e.title}</h3>
        {e.description && <p className="mt-2 text-sm leading-relaxed text-ink-500">{e.description}</p>}
      </div>
    </article>
  );

  return (
    <>
      <PageHero crumb="News & Events" title="News & Events" subtitle="Notices, announcements and happenings at school." />
      <section className="bg-cream py-20">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.8fr]">
          <div>
            <SectionHeading eyebrow="Notice board" title="Notices" />
            <div className="card divide-y divide-ink-100">
              {notices.length === 0 && <p className="p-6 text-sm text-ink-500">No notices right now.</p>}
              {notices.map((n) => (
                <div key={n.id} className="p-5">
                  <p className="flex items-center gap-2 text-xs font-semibold text-brand-600">{n.pinned && <Pin className="h-3.5 w-3.5" />} {formatDate(n.date)}</p>
                  <h3 className="mt-1 font-sans font-bold text-ink-900">{n.link ? <Link href={n.link} className="hover:text-brand-600">{n.title}</Link> : n.title}</h3>
                  {n.body && <p className="mt-1 whitespace-pre-line text-sm text-ink-500">{n.body}</p>}
                </div>
              ))}
            </div>
          </div>
          <div>
            {upcoming.length > 0 && (
              <>
                <SectionHeading eyebrow="Coming up" title="Upcoming events" />
                <div className="mb-14 grid gap-6 md:grid-cols-2">{upcoming.map((e) => <EventCard key={e.id} e={e} />)}</div>
              </>
            )}
            <SectionHeading eyebrow="Highlights" title="Recent events" />
            <div className="grid gap-6 md:grid-cols-2">
              {past.length === 0 && <p className="text-sm text-ink-500">Event highlights will appear here.</p>}
              {past.map((e) => <EventCard key={e.id} e={e} />)}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
