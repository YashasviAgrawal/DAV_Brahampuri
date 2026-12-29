import { Avatar } from "@/components/site/Avatar";
import { formatCount, publicVisitorCount } from "@/lib/visitor-count";
import { Stars } from "@/components/site/Stars";
import Link from "next/link";
import { ArrowRight, Award, BookOpenCheck, CalendarDays, HeartHandshake, MapPin, Quote, ShieldCheck, Sparkles } from "lucide-react";
import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { formatDate } from "@/lib/utils";
import { HeroSlider } from "@/components/site/HeroSlider";
import { NoticeTicker } from "@/components/site/NoticeTicker";
import { Paragraphs, SectionHeading } from "@/components/site/PageHero";
import { SafeImage } from "@/components/site/SafeImage";
import { FacilityIcon } from "@/components/site/icons";
import { GalleryGrid } from "@/components/site/GalleryGrid";

const HIGHLIGHT_ICONS = [HeartHandshake, BookOpenCheck, Sparkles, ShieldCheck];

export default async function HomePage() {
  const st = await getSettings();
  const [notices, events, facilities, photos, achievements, testimonials] = await Promise.all([
    prisma.notice.findMany({ where: { published: true }, orderBy: [{ pinned: "desc" }, { date: "desc" }], take: 8 }),
    prisma.event.findMany({ where: { published: true }, orderBy: { date: "desc" }, take: 3 }),
    prisma.facility.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" }, take: 6 }),
    prisma.galleryImage.findMany({ where: { published: true }, orderBy: [{ sortOrder: "asc" }, { id: "desc" }], take: 8 }),
    prisma.achievement.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" }, take: 6 }),
    prisma.testimonial.findMany({ where: { published: true, status: "approved" }, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], take: 6 }),
  ]);
  const stats = st.rows("stats").filter((r) => r.value || r.label);
  if (st.b("showVisitorCounter")) stats.push({ value: formatCount(await publicVisitorCount(st.s("visitorCounterStart"))), label: st.s("visitorCounterLabel") || "Website visitors" });
  const slides = st.rows("heroSlides").map((r) => ({ image: r.image ?? "", title: r.title ?? "", subtitle: r.subtitle ?? "" }));
  const welcomeImg = slides[1]?.image || slides[0]?.image || "";
  const welcomeImg2 = slides[2]?.image || "";

  return (
    <>
      <HeroSlider slides={slides} admissionsOpen={st.b("admissionsOpen")} session={st.s("admissionSession")} schoolName={`${st.s("schoolName")} · ${st.s("campusName")}`} />
      <NoticeTicker notices={notices} />

      {/* Stats */}
      <section className="relative z-10 -mb-12 pt-10">
        <div className="container-x">
          {/* Two per row on phones; on wider screens every item stays in one row and they share the width. */}
          <div className="card flex flex-wrap overflow-hidden md:flex-nowrap md:divide-x md:divide-ink-100">
            {stats.map((s, i) => (
              <div key={i} className="min-w-0 basis-1/2 p-5 text-center md:flex-1 md:basis-0 md:p-7">
                <p className="font-display text-2xl font-bold text-brand-600 md:text-3xl lg:text-4xl">{s.value}</p>
                <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-ink-500 md:text-xs">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Welcome */}
      <section className="bg-white pb-20 pt-28">
        <div className="container-x grid items-center gap-14 lg:grid-cols-2">
          <div className="relative">
            <div className="grid grid-cols-5 gap-4">
              <SafeImage src={welcomeImg} alt="Students at DAV" className="col-span-3 aspect-[3/4] w-full rounded-3xl object-cover shadow-xl" />
              <div className="col-span-2 flex flex-col gap-4 pt-12">
                <SafeImage src={welcomeImg2} alt="Early years at DAV" className="aspect-square w-full rounded-3xl object-cover shadow-xl" />
                <div className="rounded-3xl bg-brand-500 p-5 text-white">
                  <p className="font-display text-4xl font-bold">{st.s("established")}</p>
                  <p className="text-sm text-brand-100">Year of establishment</p>
                </div>
              </div>
            </div>
          </div>
          <div>
            <SectionHeading eyebrow="Welcome to DAV" title={st.s("welcomeTitle")} />
            <Paragraphs text={st.s("welcomeText")} />
            <p className="mt-6 border-l-4 border-brand-500 pl-4 font-display text-xl italic text-ink-800">“{st.s("tagline")}”</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/about" className="btn btn-dark">About the school <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/academics" className="btn text-brand-600 hover:bg-brand-50">Our academics</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="bg-sand py-20">
        <div className="container-x">
          <SectionHeading center eyebrow="Why DAV" title="A school that knows every child" intro="Thoughtful teaching, a caring environment and strong values — everything a child needs to grow with confidence." />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {st.rows("highlights").map((h, i) => {
              const Icon = HIGHLIGHT_ICONS[i % HIGHLIGHT_ICONS.length];
              return (
                <div key={i} className="card group p-7 transition hover:-translate-y-1">
                  <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-500 group-hover:text-white">
                    <Icon className="h-7 w-7" />
                  </span>
                  <h3 className="font-sans text-lg font-bold text-ink-900">{h.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-500">{h.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Programs */}
      <section className="bg-white py-20">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading eyebrow="Academics" title="Learning at every stage" intro={`${st.s("medium")} medium, ${st.s("classesOffered")}.`} />
            <Link href="/academics" className="btn mb-10 text-brand-600 hover:bg-brand-50">View curriculum <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {st.rows("stages").map((s, i) => (
              <div key={i} className="relative overflow-hidden rounded-3xl bg-ink-900 p-7 text-white">
                <span className="absolute -right-4 -top-6 font-display text-8xl font-bold text-white/5">{i + 1}</span>
                <p className="text-xs font-semibold uppercase tracking-widest text-brand-400">{s.classes}</p>
                <h3 className="mt-2 font-display text-2xl font-bold">{s.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-300">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Principal */}
      <section className="relative overflow-hidden bg-ink-950 py-20 text-white">
        <div className="absolute -right-20 top-0 h-80 w-80 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="container-x relative grid items-center gap-12 lg:grid-cols-[1fr_1.6fr]">
          <div className="mx-auto w-full max-w-sm">
            <div className="relative">
              <div className="absolute -inset-3 -rotate-3 rounded-[2rem] bg-brand-500" />
              <SafeImage src={st.s("principalPhoto")} alt={st.s("principalName")} className="relative aspect-[4/5] w-full rounded-[1.75rem] object-cover object-[43%_center]" />
            </div>
          </div>
          <div>
            <SectionHeading light eyebrow="From the Principal's desk" title="A message to parents and students" />
            <Quote className="mb-4 h-10 w-10 text-brand-500" />
            <p className="whitespace-pre-line text-lg leading-relaxed text-ink-200">{st.s("principalMessage").split(/\n\s*\n/).slice(0, 2).join("\n\n")}</p>
            <p className="mt-6 font-display text-xl font-bold">{st.s("principalName")}</p>
            <p className="text-sm text-brand-300">Principal</p>
            <Link href="/about#principal" className="btn btn-outline mt-8 text-white">Read full message</Link>
          </div>
        </div>
      </section>

      {/* Facilities */}
      {facilities.length > 0 && (
        <section className="bg-cream py-20">
          <div className="container-x">
            <SectionHeading center eyebrow="Campus & Facilities" title="Everything a child needs to learn well" />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {facilities.map((f) => (
                <div key={f.id} className="card flex gap-5 p-6">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-white"><FacilityIcon name={f.icon} className="h-6 w-6" /></span>
                  <div>
                    <h3 className="font-sans font-bold text-ink-900">{f.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink-500">{f.description}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-10 text-center"><Link href="/facilities" className="btn btn-dark">All facilities <ArrowRight className="h-4 w-4" /></Link></div>
          </div>
        </section>
      )}

      {/* Achievements (shown once the school adds some) */}
      {achievements.length > 0 && (
        <section className="bg-white py-20">
          <div className="container-x">
            <SectionHeading center eyebrow="Achievements" title="Proud moments" />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {achievements.map((a) => (
                <div key={a.id} className="card overflow-hidden">
                  {a.image && <SafeImage src={a.image} alt={a.title} className="aspect-video w-full object-cover" />}
                  <div className="p-6">
                    <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-600"><Award className="h-4 w-4" /> {a.year}</p>
                    <h3 className="mt-2 font-sans text-lg font-bold text-ink-900">{a.title}</h3>
                    <p className="mt-2 text-sm text-ink-500">{a.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Gallery */}
      {photos.length > 0 && (
        <section className="bg-white py-20">
          <div className="container-x">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHeading eyebrow="Life at DAV" title="Moments from our campus" />
              <Link href="/gallery" className="btn mb-10 text-brand-600 hover:bg-brand-50">Full gallery <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <GalleryGrid photos={photos} showFilters={false} />
          </div>
        </section>
      )}

      {/* Events & notices */}
      {(events.length > 0 || notices.length > 0) && (
        <section className="bg-sand py-20">
          <div className="container-x grid gap-12 lg:grid-cols-[1.6fr_1fr]">
            <div>
              <SectionHeading eyebrow="Events" title="What's happening" />
              <div className="grid gap-5 md:grid-cols-3">
                {events.map((e) => (
                  <article key={e.id} className="card overflow-hidden">
                    <SafeImage src={e.image} alt={e.title} className="aspect-[4/3] w-full object-cover" />
                    <div className="p-5">
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-brand-600"><CalendarDays className="h-3.5 w-3.5" /> {formatDate(e.date)}</p>
                      <h3 className="mt-2 font-sans font-bold leading-snug text-ink-900">{e.title}</h3>
                      <p className="mt-1 flex items-center gap-1 text-xs text-ink-400"><MapPin className="h-3 w-3" /> {e.location}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
            <div>
              <SectionHeading eyebrow="Notice Board" title="Latest updates" />
              <div className="card divide-y divide-ink-100">
                {notices.slice(0, 5).map((n) => (
                  <Link key={n.id} href={n.link || "/news"} className="flex gap-4 p-5 transition hover:bg-brand-50/50">
                    <span className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                      <span className="text-lg font-bold leading-none">{new Date(n.date).getDate()}</span>
                      <span className="text-[10px] font-semibold uppercase">{formatDate(n.date, { month: "short" })}</span>
                    </span>
                    <span className="text-sm font-semibold leading-snug text-ink-800">{n.title}</span>
                  </Link>
                ))}
              </div>
              <Link href="/news" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600">All news & events <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </div>
        </section>
      )}

      {/* Testimonials: approved parent reviews, with a link to leave one */}
      <section className="bg-white py-20">
        <div className="container-x">
          <SectionHeading center eyebrow="Voices" title="What our parents say" />
          {testimonials.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-3">
              {testimonials.map((t) => (
                <figure key={t.id} className="card p-7">
                  <div className="flex items-center justify-between"><Quote className="h-8 w-8 text-brand-400" /><Stars value={t.rating} /></div>
                  <blockquote className="mt-4 line-clamp-6 text-ink-600">{t.quote}</blockquote>
                  <figcaption className="mt-5 flex items-center gap-3">
                    <Avatar src={t.photo} name={t.name} />
                    <span className="font-semibold text-ink-900">{t.name} <span className="block text-xs font-medium text-brand-600">{t.role}</span></span>
                  </figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <p className="text-center text-ink-500">Parent reviews will appear here.</p>
          )}
          <div className="mt-10 text-center">
            <Link href="/feedback" className="btn btn-primary">Share your feedback</Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-white pb-20">
        <div className="container-x">
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-500 via-brand-600 to-brand-800 px-8 py-14 text-white md:px-16">
            <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10" />
            <div className="absolute -bottom-24 right-32 h-48 w-48 rounded-full bg-white/10" />
            <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
              <div>
                <h2 className="text-3xl font-bold md:text-4xl">Give your child the DAV advantage</h2>
                <p className="mt-3 max-w-xl text-brand-100">{st.b("admissionsOpen") ? `Admissions are open for ${st.s("admissionSession")}. ` : ""}Talk to our team, visit the campus and find the right class for your child.</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href="/admissions#enquire" className="btn bg-white text-brand-700 hover:bg-brand-50">Enquire now</Link>
                <Link href="/contact" className="btn btn-outline text-white">Visit us</Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
