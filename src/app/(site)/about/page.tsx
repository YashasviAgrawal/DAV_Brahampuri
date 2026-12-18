import type { Metadata } from "next";
import { Eye, Quote, Target } from "lucide-react";
import { getSettings } from "@/lib/settings";
import { PageHero, Paragraphs, SectionHeading } from "@/components/site/PageHero";
import { SafeImage } from "@/components/site/SafeImage";

export const metadata: Metadata = { title: "About Us" };

export default async function AboutPage() {
  const st = await getSettings();
  const img = st.rows("heroSlides")[0]?.image;
  return (
    <>
      <PageHero crumb="About Us" title="About Our School" subtitle={st.s("tagline")} image={img} />
      <section className="bg-white py-20">
        <div className="container-x grid items-start gap-14 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <SectionHeading eyebrow="Our story" title={`${st.s("schoolName")}, ${st.s("campusName")}`} />
            <Paragraphs text={st.s("aboutHistory")} />
          </div>
          <div className="card grid grid-cols-2 gap-px overflow-hidden bg-ink-100">
            {[["Established", st.s("established")], ["Board", st.s("board")], ["Classes", st.s("classesOffered")], ["Medium", st.s("medium")], ["Type", st.s("schoolType")], ["Principal", st.s("principalName")]].filter(([, v]) => v).map(([k, v]) => (
              <div key={k} className="bg-white p-5">
                <p className="text-xs font-semibold uppercase tracking-widest text-ink-400">{k}</p>
                <p className="mt-1 font-semibold text-ink-900">{v || "—"}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-sand py-20">
        <div className="container-x grid gap-6 md:grid-cols-2">
          {[{ icon: Eye, t: "Our Vision", d: st.s("vision") }, { icon: Target, t: "Our Mission", d: st.s("mission") }].map(({ icon: Icon, t, d }) => (
            <div key={t} className="card p-8 md:p-10">
              <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500 text-white"><Icon className="h-7 w-7" /></span>
              <h2 className="text-2xl font-bold text-ink-900">{t}</h2>
              <p className="mt-3 leading-relaxed text-ink-600">{d}</p>
            </div>
          ))}
        </div>
        <div className="container-x mt-16">
          <SectionHeading center eyebrow="What we stand for" title="Our core values" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {st.rows("coreValues").map((v, i) => (
              <div key={i} className="rounded-2xl border border-brand-100 bg-white p-6 text-center">
                <p className="font-display text-3xl font-bold text-brand-500">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-2 font-sans font-bold text-ink-900">{v.title}</h3>
                <p className="mt-1 text-sm text-ink-500">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="principal" className="scroll-mt-24 bg-white py-20">
        <div className="container-x grid items-start gap-12 lg:grid-cols-[1fr_1.8fr]">
          <div className="lg:sticky lg:top-28">
            <SafeImage src={st.s("principalPhoto")} alt={st.s("principalName")} className="aspect-[4/5] w-full max-w-sm rounded-3xl object-cover object-[43%_center] shadow-xl" />
            <p className="mt-5 font-display text-2xl font-bold text-ink-900">{st.s("principalName")}</p>
            <p className="text-sm font-semibold text-brand-600">Principal</p>
          </div>
          <div>
            <SectionHeading eyebrow="Principal's message" title="Partners in your child's growth" />
            <Quote className="mb-4 h-10 w-10 text-brand-400" />
            <Paragraphs text={st.s("principalMessage")} className="text-lg" />
          </div>
        </div>
      </section>
    </>
  );
}
