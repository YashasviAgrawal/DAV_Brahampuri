import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { PageHero, SectionHeading } from "@/components/site/PageHero";
import { FacilityIcon } from "@/components/site/icons";
import { SafeImage } from "@/components/site/SafeImage";

export const metadata: Metadata = { title: "Facilities" };

export default async function FacilitiesPage() {
  const st = await getSettings();
  const facilities = await prisma.facility.findMany({ where: { published: true }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
  return (
    <>
      <PageHero crumb="Facilities" title="Campus & Facilities" subtitle="Comfortable classrooms, modern labs and a safe, caring environment for every child." image={st.rows("heroSlides")[0]?.image} />
      <section className="bg-cream py-20">
        <div className="container-x">
          <SectionHeading center eyebrow="Infrastructure" title="Designed for learning, safety and joy" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {facilities.map((f) => (
              <article key={f.id} className="card group overflow-hidden">
                {f.image ? (
                  <SafeImage src={f.image} alt={f.title} className="aspect-video w-full object-cover" />
                ) : (
                  <div className="flex aspect-[3/1] items-center justify-center bg-gradient-to-br from-brand-50 to-sand">
                    <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-lg transition group-hover:scale-110"><FacilityIcon name={f.icon} className="h-8 w-8" /></span>
                  </div>
                )}
                <div className="p-6">
                  <h3 className="font-sans text-lg font-bold text-ink-900">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-500">{f.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
