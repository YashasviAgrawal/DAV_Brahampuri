import type { Metadata } from "next";
import { CheckCircle2, GraduationCap } from "lucide-react";
import { getSettings } from "@/lib/settings";
import { PageHero, Paragraphs, SectionHeading } from "@/components/site/PageHero";

export const metadata: Metadata = { title: "Academics" };

const HOUSE_COLORS: Record<string, string> = {
  red: "from-red-500 to-red-700", blue: "from-blue-500 to-blue-700", green: "from-emerald-500 to-emerald-700",
  yellow: "from-amber-400 to-amber-600", orange: "from-brand-400 to-brand-600", purple: "from-violet-500 to-violet-700",
};

export default async function AcademicsPage() {
  const st = await getSettings();
  return (
    <>
      <PageHero crumb="Academics" title="Academics" subtitle={`${st.s("medium")} medium · ${st.s("classesOffered")}`} image={st.rows("heroSlides")[1]?.image} />
      <section className="bg-white py-20">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <SectionHeading eyebrow="Curriculum" title="How students learn" />
            <Paragraphs text={st.s("curriculumIntro")} />
          </div>
          <div className="space-y-4">
            {st.rows("stages").map((s, i) => (
              <div key={i} className="card flex gap-5 p-6">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 font-display text-xl font-bold text-brand-600">{i + 1}</span>
                <div>
                  <h3 className="font-sans text-lg font-bold text-ink-900">{s.title} <span className="ml-1 text-sm font-semibold text-brand-600">· {s.classes}</span></h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-500">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-ink-950 py-16 text-white">
        <div className="container-x flex flex-col gap-6 md:flex-row md:items-center">
          <GraduationCap className="h-14 w-14 shrink-0 text-brand-400" />
          <div>
            <h2 className="text-2xl font-bold">Senior Secondary (Classes XI–XII)</h2>
            <p className="mt-2 max-w-3xl text-ink-300">{st.s("streams")}</p>
          </div>
        </div>
      </section>

      <section className="bg-sand py-20">
        <div className={st.rows("houses").length ? "container-x grid gap-12 lg:grid-cols-2" : "container-x"}>
          <div>
            <SectionHeading eyebrow="Beyond the classroom" title="Co-curricular activities" />
            <ul className="grid gap-3 sm:grid-cols-2">
              {st.list("coCurricular").map((a) => (
                <li key={a} className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 font-medium text-ink-700 shadow-sm"><CheckCircle2 className="h-5 w-5 text-brand-500" /> {a}</li>
              ))}
            </ul>
          </div>
          {st.rows("houses").length > 0 && <div>
            <SectionHeading eyebrow="House system" title="Teamwork through houses" intro="Students from Class I to XII are divided into houses for activities, sports and competitions throughout the year." />
            <div className="grid grid-cols-2 gap-4">
              {st.rows("houses").map((h) => (
                <div key={h.name} className={`rounded-2xl bg-gradient-to-br ${HOUSE_COLORS[(h.color || "").toLowerCase()] ?? "from-ink-600 to-ink-800"} p-6 text-white shadow-lg`}>
                  <p className="font-display text-xl font-bold">{h.name}</p>
                </div>
              ))}
            </div>
          </div>}
        </div>
      </section>
    </>
  );
}
